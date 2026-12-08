import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { Button, Dialog, Icon } from '../components/ui';
import { editorialIds, items, pick, type Item } from './data';
import { CatalogGrid, Shelf, shelfPreviewLimit } from './music';
import type { MusicRoute } from './navigation';
import { normalizeSearch, searchCatalog } from './search';

const categories: { id: Item['type']; label: string; fromCatalog?: MusicRoute['fromCatalog'] }[] = [
  { id: 'article', label: 'Статьи', fromCatalog: 'journal' },
  { id: 'artist', label: 'Артисты' },
  { id: 'release', label: 'Релизы' },
  { id: 'program', label: 'Программы', fromCatalog: 'programs' },
  { id: 'guest', label: 'Гости', fromCatalog: 'guests' },
  { id: 'episode', label: 'Записи эфиров' },
];
const filters = [{ id: 'all', label: 'Все' } as const, ...categories];
const editorialArticles = [
  ...pick(editorialIds),
  ...items.filter(item => item.type === 'article' && !editorialIds.includes(item.id)),
];

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Item['type'] | 'all'>('all');
  const [width, setWidth] = useState(() => window.innerWidth);
  const layout = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const hasQuery = query.trim() !== '';
  const matches = searchCatalog(normalizeSearch(query));
  const category = categories.find(({ id }) => id === selected);
  const shown = category ? matches.filter(item => item.type === category.id) : matches;

  useLayoutEffect(() => {
    if (results.current) results.current.scrollTop = 0;
  }, [query, selected]);

  useEffect(() => {
    const dialog = layout.current?.closest('dialog');
    const viewport = window.visualViewport;
    const updateWidth = () => setWidth(window.innerWidth);
    const fitToViewport = () => {
      if (!dialog || !viewport) return;
      dialog.style.setProperty('--search-viewport-height', `${viewport.height}px`);
      dialog.style.setProperty('--search-viewport-top', `${viewport.offsetTop}px`);
    };
    fitToViewport();
    viewport?.addEventListener('resize', fitToViewport);
    viewport?.addEventListener('scroll', fitToViewport);
    window.addEventListener('resize', updateWidth);
    return () => {
      viewport?.removeEventListener('resize', fitToViewport);
      viewport?.removeEventListener('scroll', fitToViewport);
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const openResult = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest('a[href^="#"]')) onClose();
  };

  const openCategory = (id: Item['type']) => {
    const filter = results.current?.querySelector<HTMLButtonElement>(`[data-search-filter="${id}"]`);
    filter?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    filter?.focus({ preventScroll: true });
    setSelected(id);
  };

  return <Dialog label="Поиск по сайту" className="search-dialog" onClose={onClose}>
    {close => <div ref={layout} className="search-dialog__layout" onKeyDown={event => {
      if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
      event.preventDefault();
      close();
    }}>
      <div className="search-dialog__header" role="search">
        <Icon name="search" />
        <input className="search-dialog__input" type="search" aria-label="Что хотите найти?"
          placeholder="Что хотите найти?" value={query} onChange={event => setQuery(event.currentTarget.value)} autoFocus />
        <Button variant="secondary" icon="close" iconOnly type="button"
          aria-label="Закрыть поиск" onClick={close} />
      </div>
      <span className="visually-hidden" role="status">{hasQuery && (shown.length ? `Найдено ${shown.length}` : 'Ничего не найдено')}</span>
      {(hasQuery || width < 768) && <div className="search-dialog__content" ref={results}>
        {hasQuery && <div className="directions--switcher search-dialog__filters" role="group" aria-label="Тип результатов">
          {filters.map(({ id, label }) => <button key={id} className="direction-tile" type="button"
            data-search-filter={id} aria-pressed={selected === id} onClick={() => setSelected(id)}>
            <span className="direction-label"><strong>{label}</strong></span>
          </button>)}
        </div>}
        <div className="music-main search-dialog__results" onClick={openResult}>
          {!hasQuery ? <section className="search-dialog__editorial" aria-labelledby="search-editorial-title">
              <div className="shelf-heading section__header"><h2 id="search-editorial-title">Может быть интересно</h2></div>
              <CatalogGrid type="article" fromCatalog="journal" list={editorialArticles} />
            </section>
            : !shown.length ? <div className="empty"><h2>Ничего не найдено</h2></div>
            : category ? <CatalogGrid type={category.id} list={shown} fromCatalog={category.fromCatalog} />
              : categories.map(({ id, label, fromCatalog }) => <Shelf key={id} title={label} fromCatalog={fromCatalog}
                list={matches.filter(item => item.type === id)} previewLimit={shelfPreviewLimit(id, width)}
                more={{ label: 'Все результаты', onClick: () => openCategory(id) }} episodeOverview />)}
        </div>
      </div>}
    </div>}
  </Dialog>;
}
