import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { Avatar, Button, Dialog, Heading, Icon } from '../components/ui';
import { PlaylistFilter } from '../components/playlist-filter';
import { asset } from '../assets';
import { usePrototypeCopy } from '../prototype-typography';
import { MusicCard, MusicCover } from './card';
import { allMusicDirection, articleSection, byId, directions, episodePrograms, featuredIds, guestSection, items, pick, programs, releaseArtistPortraits, sections, tracks, type Item } from './data';
import { articleReferences, articles, searchMusic, type ArticleBlock, type ArticleLink } from './articles';
import { catalogLabels, guestCatalogHref, isGuestCatalog, isMusicOverview, musicParent, musicHref as href, stationDetailHref, type MusicRoute } from './navigation';
import { type Clip, type RecordingState } from './recordings';

const typeNames: Record<string, string> = Object.fromEntries([...sections, guestSection].map(({ id, label }) => [id, label]));
const editorialIds = ['studio-story', 'sade-story', 'words-story'];
const mobilePreviewLimit = 4;
const relatedGroups = [
  { type: 'episode', title: 'Записи эфиров' },
  { type: 'article', title: 'Читайте также' },
  { type: 'program', title: 'Программы' },
  { type: 'artist', title: 'Артисты' },
  { type: 'guest', title: 'Гости' },
  { type: 'release', title: 'Релизы' },
];
const formatOptions = [
  { id: '', label: 'Аудио и видео' },
  { id: 'audio', label: 'Аудио' },
  { id: 'video', label: 'Видео' },
];
const guestProfiles = items.filter((item) => item.type === 'guest');
const guestSpecialties = [...new Set(guestProfiles.map((item) => item.subtitle))];
const guestSpecialtyLabels: Record<string, string> = {
  'Музыкальный журналист': 'Журналисты',
  'Художница': 'Художники',
  'Певец': 'Певцы',
  'Поэтесса': 'Поэты',
  'Звукорежиссёр': 'Звукорежиссёры',
};

const broadcastDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Moscow' });
const formatBroadcastDate = (date: string) => broadcastDate.format(new Date(date)).replace(/\s+г\.(?=\s|$)/u, '');
const photos = [
  { image: 'video-poster.png', alt: 'Кадр разговора у микрофонов', caption: 'Разговор в студии. Кадр из макета эфира.', position: 'center' },
  { image: 'studio.jpg', alt: 'Микрофон и виниловая пластинка в радиостудии', caption: 'У микрофона. Иллюстрация к фотоистории.', position: 'center' },
  { image: 'studio.jpg', alt: 'Проигрыватель и виниловая пластинка', caption: 'Крупный план проигрывателя перед эфиром.', position: 'left bottom', detail: true },
];

function cardMeta(item: Item) {
  if (item.type === 'episode') return item.format === 'video' ? 'Видео' : 'Аудио';
  if (item.type === 'article') return item.id.endsWith('-news') ? 'Новости' : item.id === 'studio-story' ? 'Фотоистория' : 'Статья';
  return item.direction ?? '';
}

function getEpisodeProgram(episodeId: string) {
  const programId = episodePrograms[episodeId];
  return programId ? byId(programId) : undefined;
}

function EpisodeCard({ item, direction = '', variant = 'full' }: {
  item: Item; direction?: string; variant?: 'full' | 'overview' | 'dated';
}) {
  const video = item.format === 'video';
  const subtitle = variant === 'overview' ? getEpisodeProgram(item.id)?.title : item.subtitle;
  return <a className="music-card episode-card" href={href('detail', item.id, direction)}>
    <div className="episode-card__cover">
      <MusicCover item={item} loading="lazy"/>
      <span className="episode-card__icon"><Icon name={video ? 'video' : 'play'}/></span>
    </div>
    <div className="episode-card__copy">
      {variant !== 'overview' && <div className="episode-card__meta">
        <span>{video ? 'Видео' : 'Аудио'}</span>
        {variant === 'full' && item.duration && <span>{item.duration}</span>}
      </div>}
      <h3>{item.title}</h3>
      {variant !== 'dated' && subtitle && <p>{subtitle}</p>}
      {variant === 'dated' && item.airedAt && <time dateTime={item.airedAt}>{formatBroadcastDate(item.airedAt)}</time>}
    </div>
  </a>;
}

function MediaCard({ item, direction = '', showMeta = true, fromCatalog, guestSpecialty }: {
  item: Item; direction?: string; showMeta?: boolean; fromCatalog?: MusicRoute['fromCatalog']; guestSpecialty?: string;
}) {
  if (item.type === 'episode') return <EpisodeCard item={item} direction={direction}/>;
  const catalog = item.type === 'guest' ? 'guests' : fromCatalog;
  return <MusicCard item={item}
    href={catalog ? stationDetailHref(item.id, catalog, guestSpecialty) : href('detail', item.id, direction)}
    meta={showMeta && (item.type === 'article' || item.type === 'release') ? cardMeta(item) : undefined}
    subtitle={item.type === 'article' ? item.description : item.subtitle}/>;
}

type ShelfAction = { label: string } & ({ href: string } | { onClick: () => void });

function ShelfSection({ title, script, more, children }: {
  title: string; script?: string; more?: ShelfAction; children: ReactNode;
}) {
  const heading = [title, script].filter(Boolean).join(' ');
  return <section className="music-section" aria-label={heading}>
    <div className="shelf-heading section__header">
      {script ? <Heading first={title} script={script}/> : <h2>{title}</h2>}
      {more && ('href' in more ? <a className="button button--tertiary button--m section__link" href={more.href}>
        {more.label}<Icon name="chevron-right"/>
      </a> : <Button type="button" variant="tertiary" className="section__link" iconRight="chevron-right" onClick={more.onClick}>
        {more.label}
      </Button>)}
    </div>
    {children}
    {more && ('href' in more ? <a className="button button--secondary button--m section__mobile-action" href={more.href}>
      {more.label}<Icon name="chevron-right"/>
    </a> : <Button type="button" variant="secondary" className="section__mobile-action" iconRight="chevron-right" onClick={more.onClick}>
      {more.label}
    </Button>)}
  </section>;
}

function shelfDesktopColumns(type: Item['type']) {
  return type === 'guest' ? guestSection.desktopColumns : sections.find(section => section.id === type)?.desktopColumns ?? 4;
}

export function Shelf({ title, script, list, more, previewLimit, direction = '', trimPreview = false, fromCatalog, episodeOverview = false }: {
  title: string; script?: string; list: Item[]; more?: ShelfAction;
  previewLimit?: number; direction?: string; trimPreview?: boolean; fromCatalog?: MusicRoute['fromCatalog'];
  episodeOverview?: boolean;
}) {
  if (!list.length) return null;
  const type = list[0].type;
  const desktopColumns = shelfDesktopColumns(type);
  const gridClass = type === 'episode' ? 'episode-grid' : 'music-shelf';
  const preview = more ? list.slice(0, previewLimit ?? desktopColumns) : list;
  return <ShelfSection title={title} script={script} more={preview.length < list.length ? more : undefined}>
    <div key={direction} className={type === 'article' ? `${gridClass} music-shelf--articles` : gridClass}
      data-desktop-columns={desktopColumns}
      data-trim-preview={trimPreview || undefined}>
      {preview.map((item) => item.type === 'episode' && episodeOverview
        ? <EpisodeCard key={item.id} item={item} direction={direction} variant="overview"/>
        : <MediaCard key={item.id} item={item} direction={direction} fromCatalog={fromCatalog}/>)}
    </div>
  </ShelfSection>;
}

export function CatalogGrid({ type, list, direction, fromCatalog, guestSpecialty }: {
  type: Item['type']; list: Item[]; direction?: string; fromCatalog?: MusicRoute['fromCatalog']; guestSpecialty?: string;
}) {
  return <div className={type === 'episode' ? 'catalog-grid episode-grid' : 'catalog-grid music-shelf'}
    data-catalog-type={type} data-desktop-columns={shelfDesktopColumns(type)}>
    {list.map((entry) => <MediaCard key={entry.id} item={entry} direction={direction} fromCatalog={fromCatalog} guestSpecialty={guestSpecialty}/>)}
  </div>;
}

function EpisodeList({ title, episodes, direction }: {
  title: string; episodes: Item[]; direction: string;
}) {
  if (!episodes.length) return null;
  return <ShelfSection title={title}>
    <ul className="episode-grid" role="list">
      {episodes.map((episode) => <li key={episode.id}>
        <EpisodeCard item={episode} direction={direction} variant="dated"/>
      </li>)}
    </ul>
  </ShelfSection>;
}

function episodePeople(episode: Item) {
  return [
    ...pick(episode.guestIds ?? []).filter((entry) => entry.type === 'guest'),
    ...pick(episode.related ?? []).filter((entry) => entry.type === 'artist'),
  ];
}

function EpisodeRelatedSections({ item, program, direction }: { item: Item; program?: Item; direction: string }) {
  const related = pick(item.related ?? []);

  return <>
    {program && <EpisodeList title="Другие выпуски" episodes={pick((programs[program.id]?.episodes ?? []).filter((id) => id !== item.id))} direction={direction}/>}
    <Shelf title="Читайте также" list={related.filter((entry) => entry.type === 'article')} direction={direction}/>
    <Shelf title="Артисты и гости" list={episodePeople(item)} direction={direction}/>
  </>;
}

function RelatedSections({ item, direction, fromJournal }: { item: Item; direction: string; fromJournal: boolean }) {
  const related = pick(item.related ?? []);
  if (!related.length) return null;
  return relatedGroups.map(({ type, title }) => (
    <Shelf key={type} title={title} list={related.filter((entry) => entry.type === type)} direction={direction}
      fromCatalog={fromJournal && type === 'article' ? 'journal' : undefined}/>
  ));
}

type FilterOption = {
  id: string;
  title: string;
  href: string;
  previews: { image: string; position?: string; scale?: number; translate?: string }[];
};

const musicDirectionOptions: FilterOption[] = [allMusicDirection, ...directions].map((option) => ({
  ...option, href: option.id ? href('direction', option.id) : href(),
}));
const guestOptions: FilterOption[] = ['', ...guestSpecialties].map((specialty) => ({
  id: specialty,
  title: specialty ? guestSpecialtyLabels[specialty] ?? specialty : 'Все гости',
  href: guestCatalogHref(specialty),
  previews: (specialty ? guestProfiles.filter((item) => item.subtitle === specialty).slice(0, 1) : guestProfiles.slice(0, 2))
    .map(({ image }) => ({ image })),
}));

function FilterChips({ options, selected, label, className = '' }: {
  options: FilterOption[]; selected: string; label: string; className?: string;
}) {
  const navigation = useRef<HTMLElement>(null);

  useEffect(() => {
    const rail = navigation.current;
    const activeChip = rail?.querySelector('[aria-current]');
    if (!rail || !activeChip || rail.scrollWidth <= rail.clientWidth) return;
    const railBounds = rail.getBoundingClientRect();
    const chipBounds = activeChip.getBoundingClientRect();
    const padding = parseFloat(getComputedStyle(rail).scrollPaddingInlineStart) || 0;
    const start = chipBounds.left - railBounds.left - padding;
    const end = chipBounds.right - railBounds.right + padding;
    if (start < 0 || end > 0) rail.scrollBy({ left: start, behavior: 'instant' });
  }, [selected]);

  return <nav ref={navigation} className={`directions--switcher ${className}`} aria-label={label}>
    {options.map(({ id, title, previews, href }) => <a key={id} className="direction-tile"
      href={href} aria-current={selected === id ? 'true' : undefined}>
      <span className="direction-portraits">
        {previews.map(({ image, position, scale, translate }) => <span className="direction-portraits__frame" key={image}>
          <img src={asset(image)} alt="" decoding="async" style={{ objectPosition: position, scale, translate }}/>
        </span>)}
      </span>
      <span className="direction-label"><strong>{title}</strong></span>
    </a>)}
  </nav>;
}

function TrackList({ item }: { item: Item }) {
  const list = tracks[item.id] ?? [];
  return <section className="tracklist music-section">
    <div className="shelf-heading"><h2>Трек-лист</h2></div>
    <ol role="list">{list.map(({ title, duration }) => <li key={title} className="track">
      <span className="track-cover"><MusicCover item={item}/></span><span><strong>{title}</strong><small>{item.subtitle}</small></span>
      {duration && <span className="secondary">{duration}</span>}
    </li>)}</ol>
  </section>;
}

function Gallery() {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const photo = photos[index];
  const photoImg = <img className={photo.detail ? 'gallery-detail' : ''} src={asset(photo.image)} alt={photo.alt} style={{ objectPosition: photo.position }}/>;
  return <figure className="gallery">
    <button type="button" className="gallery-view" onClick={() => setZoom(true)} aria-label={'Увеличить фото. ' + photo.alt}>{photoImg}</button>
    <figcaption className="gallery-footer" aria-live="polite">{photo.caption}</figcaption>
    <div className="gallery-thumbnails" role="group" aria-label="Кадры галереи">
      {photos.map((frame, i) => <button key={frame.alt} type="button" aria-pressed={index === i} aria-label={`Фото ${i + 1}. ${frame.alt}`} onClick={() => setIndex(i)}>
        <img className={frame.detail ? 'gallery-detail' : ''} src={asset(frame.image)} alt=""/>
      </button>)}
    </div>
    {zoom && <Dialog label="Галерея" className="gallery-dialog" onClose={() => setZoom(false)}>
      <div className="gallery-modal-head"><span>{index + 1} / {photos.length}</span><Button variant="secondary" icon="close" iconOnly aria-label="Закрыть галерею" onClick={() => setZoom(false)}/></div>
      {photoImg}
      <p>{photo.caption}</p>
    </Dialog>}
  </figure>;
}

function VideoPreview({ poster = 'video-poster.png' }: { poster?: string }) {
  const [showNotice, setShowNotice] = useState(false);
  return <div className="video-preview">
    <div className="video-frame video-preview__frame">
      <img src={asset(poster)} alt="" loading="lazy"/>
      <Button type="button" className="video-frame__play" size="l" icon="play" iconOnly aria-label="Воспроизвести видео" onClick={() => setShowNotice(true)}/>
    </div>
    <p className="secondary video-preview__status" role="status">{showNotice && 'Видео пока не подключено'}</p>
  </div>;
}

function ClipButton({ clip, current, playing, play }: { clip: Clip; current: Clip | null; playing: boolean; play: (clip: Clip) => void }) {
  const active = current?.id === clip.id && playing;
  return <ArticleObjectCard {...clip} subtitle={`${clip.subtitle} · демо`} action={
    <Button className="object-action object-action--playback" variant="secondary" icon={active ? 'pause' : 'play'}
      aria-label={active ? 'Пауза' : 'Слушать аудиофрагмент'} onClick={() => play(clip)}>
      <span className="object-action-label">{active ? 'Пауза' : 'Слушать'}</span>
    </Button>
  }/>;
}

function ArticleObjectCard({ image, portrait, typeLabel, title, subtitle, action }: Pick<ArticleLink, 'image' | 'portrait' | 'title' | 'subtitle'> & { typeLabel?: string; action: ReactNode }) {
  return <div className="object-card">
    <img className={`object-cover${portrait ? ' object-cover--portrait' : ''}`} src={asset(image)} alt="" loading="lazy"/>
    <span className="object-copy">
      {typeLabel && <span className="eyebrow">{typeLabel}</span>}
      <strong>{title}</strong>
      <small>{subtitle}</small>
    </span>
    {action}
  </div>;
}

function ArticleObjectLink({ entry, external = false }: { entry: ArticleLink; external?: boolean }) {
  return <ArticleObjectCard {...entry} action={
    <a className="button button--secondary button--m object-action object-action--link" href={entry.url}
      aria-label={`${entry.action}: ${entry.title}`} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
      <span className="object-action-label">{entry.action}</span>
      <Icon name="chevron-right" className="object-action-chevron"/>
    </a>
  }/>;
}

function ArticleView({ item, direction, breadcrumbs, fromJournal }: {
  item: Item; direction: string; breadcrumbs: ReactNode; fromJournal: boolean;
}) {
  const copy = usePrototypeCopy();
  const article = articles[item.id];
  const articleBody = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const chapters = Array.from(articleBody.current?.children ?? []);
    const firstChapter = chapters[0];
    if (!firstChapter) return;

    let activationLine = 0;
    function updateActiveChapter() {
      let index = 0;
      for (const [chapterIndex, chapter] of chapters.entries()) {
        if (chapter.getBoundingClientRect().top > activationLine) break;
        index = chapterIndex;
      }
      setActiveChapter(index);
    }

    function updateActivationLine() {
      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const scrollMargin = parseFloat(getComputedStyle(firstChapter).scrollMarginTop) || 0;
      activationLine = scrollPadding + scrollMargin + 2;
      updateActiveChapter();
    }

    updateActivationLine();
    window.addEventListener('scroll', updateActiveChapter, { passive: true });
    window.addEventListener('resize', updateActivationLine);
    return () => {
      window.removeEventListener('scroll', updateActiveChapter);
      window.removeEventListener('resize', updateActivationLine);
    };
  }, [article]);

  if (!article) return null;

  function renderBlock(block: ArticleBlock) {
    if (typeof block === 'string') return <p>{copy(block)}</p>;
    if ('quote' in block) return <blockquote><p>{block.quote}</p></blockquote>;
    if ('reference' in block) return <ArticleObjectLink entry={articleReferences[block.reference]} external/>;
    if ('media' in block) return block.media === 'gallery' ? <Gallery/> : <VideoPreview/>;

    const linked = byId(block.item);
    return linked && <ArticleObjectLink entry={{
      typeLabel: linked.type === 'release' ? 'Альбом' : typeNames[linked.type],
      title: linked.title,
      subtitle: linked.subtitle,
      image: linked.image,
      url: fromJournal && linked.type === 'article' ? stationDetailHref(linked.id, 'journal') : href('detail', linked.id, direction),
      action: 'Открыть',
    }}/>;
  }

  return <article className="article-page">
    <div className="article-masthead">
      {breadcrumbs}
      <header className="article-heading detail-heading">
        <h1>{copy(item.title)}</h1>
        <p className="detail-subtitle">{item.subtitle}</p>
      </header>
      <div className="article-cover"><MusicCover item={item}/></div>
    </div>
    {article.chapters.length > 0 && <nav className="article-toc" aria-labelledby="article-toc-heading">
      <strong id="article-toc-heading">Что внутри</strong>
      <ul role="list">{article.chapters.map((chapter, i) => <li key={chapter.title}><button type="button" aria-current={activeChapter === i ? 'location' : undefined} onClick={() => {
        const target = document.getElementById('chapter-' + i);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: 'start' });
      }}>{chapter.title}</button></li>)}</ul>
    </nav>}
    <div className="article-body" ref={articleBody}>
      {article.chapters.map((chapter, i) => <section key={chapter.title} className="article-chapter" id={'chapter-' + i} tabIndex={-1}>
        <h2>{chapter.title}</h2>
        {chapter.blocks.map((block, index) => <Fragment key={index}>{renderBlock(block)}</Fragment>)}
      </section>)}
    </div>
  </article>;
}

function CoverFeature({ list, allArticles, direction, mobile }: { list: Item[]; allArticles: Item[]; direction: string; mobile: boolean }) {
  if (!list.length) return null;
  const available = mobile && !direction ? [...list, ...allArticles.filter((item) => !list.includes(item))] : list;
  const preview = mobile ? available.slice(0, mobilePreviewLimit) : available;
  const hasMore = mobile
    ? available.length > preview.length
    : list.length >= articleSection.desktopColumns && allArticles.length > list.length;
  const more = hasMore
    ? { href: href('catalog', 'article', direction), label: catalogLabels.article }
    : undefined;
  return <ShelfSection title="Выбор" script="редакции" more={more}>
    <div key={direction} className="music-shelf music-shelf--articles" data-desktop-columns={articleSection.desktopColumns}>
      {preview.map((item) => <MediaCard key={item.id} item={item} direction={direction} showMeta={false}/>)}
    </div>
  </ShelfSection>;
}

// Match the column breakpoints of .episode-grid and .music-shelf in style.css.
function getDesktopEpisodeLimit(width = window.innerWidth) {
  if (width >= 1120) return 5;
  if (width >= 768) return 3;
  return null;
}

export function shelfPreviewLimit(type: Item['type'], width: number) {
  if (type === 'episode') return getDesktopEpisodeLimit(width) ?? 2;
  const columns = shelfDesktopColumns(type);
  return columns === 5 && width < 1280 ? 4 : columns;
}

export function Music({ route, recordings }: {
  route: MusicRoute;
  recordings: RecordingState;
}) {
  const copy = usePrototypeCopy();
  const [format, setFormat] = useState('');
  const [guest, setGuest] = useState('');
  const [desktopEpisodeLimit, setDesktopEpisodeLimit] = useState(getDesktopEpisodeLimit);
  const mobileOverview = desktopEpisodeLimit === null;
  useEffect(() => {
    const update = () => setDesktopEpisodeLimit(getDesktopEpisodeLimit());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const direction = directions.find((entry) => entry.id === route.direction);
  const directionId = direction?.id ?? '';
  const item = byId(route.id);
  const section = route.id === 'guest' ? guestSection : sections.find((entry) => entry.id === route.id);
  const programsCatalog = route.page === 'catalog' && section?.id === 'program';
  const guestsCatalog = isGuestCatalog(route);
  const fromJournal = route.fromCatalog === 'journal';
  const journalCatalog = route.page === 'catalog' && fromJournal;
  const guestFilter = guestOptions.find((option) => option.id === route.guestSpecialty) ?? guestOptions[0];
  const guestSpecialty = guestFilter.id;
  const stationCatalog = programsCatalog ? 'programs' : guestsCatalog ? 'guests' : journalCatalog ? 'journal' : undefined;
  const all = direction ? items.filter((entry) => entry.direction === direction.title || entry.extraDirections?.includes(direction.title)) : items;
  const overview = direction ? all : all.filter((entry) => !featuredIds[entry.type] || featuredIds[entry.type].includes(entry.id));
  const showOverview = route.page === 'home' || (isMusicOverview(route) && direction !== undefined);
  const editorPicks = pick(editorialIds).filter((entry) => all.includes(entry));
  const allArticles = all.filter((entry) => entry.type === 'article');
  const otherArticles = direction ? allArticles.filter((entry) => !editorPicks.includes(entry)) : [];

  const audio = (clip: Clip) => <ClipButton clip={clip} current={recordings.current} playing={recordings.playing} play={recordings.play}/>;
  const filterRecords = all.filter((entry) => entry.type === 'episode');
  const guests = pick([...new Set(filterRecords.flatMap((entry) => entry.guestIds ?? []))]).filter((entry) => entry.type === 'guest');
  const catalog = guestsCatalog
    ? guestProfiles.filter((entry) => !guestSpecialty || entry.subtitle === guestSpecialty)
    : all.filter((entry) => entry.type === route.id && (!format || entry.format === format) && (!guest || entry.guestIds?.includes(guest)));
  const programme = item && programs[item.id];
  const programmeEpisodes = programme ? pick(programme.episodes) : [];
  const programmePeople = pick([...new Set(programmeEpisodes.flatMap(episodePeople).map((person) => person.id))]);
  const isRelease = item?.type === 'release';
  const isEpisode = item?.type === 'episode';
  const episodeProgram = isEpisode ? getEpisodeProgram(item.id) : undefined;
  const person = item?.type === 'release'
    ? { name: item.subtitle, portrait: releaseArtistPortraits[item.subtitle] }
    : programme?.host ? { name: programme.host, portrait: 'host.png' } : undefined;
  const detailSubtitle = programme?.schedule ?? episodeProgram?.title ?? (isRelease ? undefined : item?.subtitle);
  const episodeGuests = pick(item?.guestIds ?? []).filter((entry) => entry.type === 'guest');
  const guestEpisodes = item?.type === 'guest' ? items.filter((entry) => entry.guestIds?.includes(item.id)) : [];
  const profileRelated = pick([...new Set([
    ...(item?.related ?? []),
    ...guestEpisodes.flatMap((episode) => [episode.id, episodePrograms[episode.id]].filter(Boolean)),
  ])]);
  const articlePage = route.page === 'detail' && item?.type === 'article';
  const parent = musicParent(route);
  const breadcrumbs = !isMusicOverview(route) && !stationCatalog && <nav className="breadcrumbs" aria-label="Хлебные крошки">
    <a href={parent.href}>{parent.label}</a><span aria-hidden="true">/</span>
    {direction && <><a href={href('direction', directionId)}>{direction.title}</a><span aria-hidden="true">/</span></>}
    <span aria-current="page">{copy(route.page === 'catalog' ? [section?.title, section?.script].filter(Boolean).join(' ') : item ? (route.fromCatalog && !articlePage ? item.title : typeNames[item.type]) : '')}</span>
  </nav>;
  const musicChips = <FilterChips options={musicDirectionOptions} selected={directionId} label="Музыкальные направления"/>;
  const guestChips = guestsCatalog && <FilterChips options={guestOptions} selected={guestSpecialty}
    label="Фильтр гостей по типу деятельности" className="directions--guests"/>;

  return (
    <main className={`container music-main music-main--${route.page}${stationCatalog ? ' music-main--station-catalog' : ''}`} id="music-content" tabIndex={-1}>
      {!articlePage && breadcrumbs}

      {showOverview && <>
        <header className="music-title">
          <Heading first="Музыкальный мир" script="Риф Fm" level={1}/>
          <p>Здесь мы собрали альбомы, истории об исполнителях и записи наших передач. Можно начать с прослушивания любимой песни, а можно найти что-то, чего раньше не слышали.</p>
        </header>
        {musicChips}
        <CoverFeature list={editorPicks} allArticles={allArticles} direction={directionId} mobile={mobileOverview}/>
        {sections.map((group) => {
          const more = mobileOverview || group.id === 'episode'
            ? { href: href('catalog', group.id, directionId), label: catalogLabels[group.id] }
            : undefined;
          return <Shelf key={group.id} title={group.title} script={group.script}
            list={group.id === 'article' ? otherArticles : overview.filter((entry) => entry.type === group.id)}
            direction={directionId}
            more={more}
            previewLimit={mobileOverview ? mobilePreviewLimit : desktopEpisodeLimit}
            trimPreview={!mobileOverview && !direction}
            episodeOverview={group.id === 'episode'}/>;
        })}
      </>}

      {route.page === 'catalog' && section && <>
        <header className="music-title">
          <Heading first={journalCatalog ? 'Журнал' : programsCatalog ? 'Наши' : section.title}
            script={journalCatalog ? 'Риф Fm' : section.script} level={1} size={stationCatalog ? 1 : 2}/>
        </header>
        {guestChips}
        {section.id === 'episode' && <div className="playlist-filters catalog-filters" role="group" aria-label="Фильтры записей эфиров">
          <PlaylistFilter id="recordings-format" label="Формат" value={format} options={formatOptions} onChange={setFormat}/>
          <PlaylistFilter id="recordings-guest" label="Гость" value={guest}
            options={[{ id: '', label: 'Все гости' }, ...guests.map(({ id, title }) => ({ id, label: title }))]} onChange={setGuest}/>
        </div>}
        {catalog.length ? <CatalogGrid type={section.id} list={catalog} direction={directionId} fromCatalog={stationCatalog}
          guestSpecialty={guestSpecialty}/> : <div className="empty">
          <h2>Материалы не найдены</h2>
          {section.id === 'episode' && (format || guest) && <Button variant="secondary" onClick={() => { setFormat(''); setGuest(''); }}>Сбросить фильтры</Button>}
        </div>}
      </>}

      {route.page === 'detail' && item && <>
        {item.type === 'article' ? <ArticleView key={item.id} item={item} direction={directionId} breadcrumbs={breadcrumbs} fromJournal={fromJournal}/> : <>
          <header className={'detail-hero detail-hero--' + item.type}>
            <div className="detail-visual">
              <div className="detail-art">
                <MusicCover item={item}/>
              </div>
            </div>
            <div className="detail-copy">
              <div className="detail-heading">
                <h1>{copy(item.title)}</h1>
                {person && <p className="detail-subtitle detail-byline">
                  <span aria-hidden="true"><Avatar name={person.name} src={person.portrait ? asset(person.portrait) : undefined}/></span>
                  <span>{person.name}</span>
                </p>}
                {detailSubtitle && <p className="detail-subtitle">{detailSubtitle}</p>}
              </div>
              <div className="detail-description">
                {item.description.split('\n\n').map((paragraph, index) => <p key={index}>{copy(paragraph)}</p>)}
              </div>
              {isRelease && <a className="button button--primary button--m" href={searchMusic(item.subtitle + ' ' + item.title)} target="_blank" rel="noreferrer">Открыть в Яндекс Музыке</a>}
              {isEpisode && (item.host || episodeGuests.length > 0) && <div className="episode-credits">
                {item.host && <div className="credit"><Avatar src={asset('host.png')} name={item.host}/><span>Ведущий<strong>{item.host}</strong></span></div>}
                {episodeGuests.map((person) => <a className="credit" key={person.id} href={stationDetailHref(person.id, 'guests')}>
                  <Avatar src={asset(person.image)} name={person.title}/><span>Гость<strong>{person.title}</strong></span>
                </a>)}
              </div>}
            </div>
          </header>
          {isRelease && <TrackList item={item}/>}
          {isEpisode && <section className="episode-media music-section">
            <div className="shelf-heading"><h2>{item.format === 'video' ? 'Видео выпуска' : 'Аудиозапись'}</h2></div>
            {item.format === 'video' ? <VideoPreview poster={item.image}/> : audio({ id: item.id, title: item.title, subtitle: 'Фрагмент записи эфира', image: item.image })}
          </section>}
        </>}
        {programme ? <>
          <EpisodeList title="Последние выпуски" episodes={programmeEpisodes} direction={directionId}/>
          <Shelf title="Артисты и гости" list={programmePeople} direction={directionId}/>
          <Shelf title="Статьи, новости и подборки" list={pick(programme.reads)} direction={directionId}/>
        </> : isEpisode ? <EpisodeRelatedSections item={item} program={episodeProgram} direction={directionId}/> : (item.type === 'artist' || item.type === 'guest') ? <>
          <Shelf title="Новости и статьи" list={profileRelated.filter((entry) => entry.type === 'article')} direction={directionId}/>
          <Shelf title="Записи эфиров" list={profileRelated.filter((entry) => entry.type === 'episode')} direction={directionId}/>
          {item.type === 'artist' && <Shelf title="Музыка артиста" list={profileRelated.filter((entry) => entry.type === 'release')} direction={directionId}/>}
          <Shelf title="Программы" list={profileRelated.filter((entry) => entry.type === 'program')} direction={directionId}/>
        </> : <RelatedSections item={item} direction={directionId} fromJournal={fromJournal}/>}
      </>}

      {((route.page === 'detail' && !item) || (route.page === 'direction' && !direction) || (route.page === 'catalog' && !section)) && <div className="empty"><h1>Страница не найдена</h1><a href={href()}>Вернуться к музыке</a></div>}
    </main>
  );
}
