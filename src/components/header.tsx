import { useEffect, useState, type MouseEvent } from 'react';
import { asset } from '../assets';
import { usePrototypeCopy } from '../prototype-typography';
import { journalHref, stationPageLinks, type StationSection } from '../music/navigation';
import { Button } from './ui';

const [scheduleLink, ...stationLinks] = stationPageLinks;

type HeaderProps = {
  searchOpen: boolean;
  onSearch: (event: MouseEvent<HTMLButtonElement>) => void;
  onBack?: () => void;
  writeToAirOpen: boolean;
  onWriteToAir: (event: MouseEvent<HTMLButtonElement>) => void;
  stationUrl?: string;
  musicHref?: string;
  programsHref?: string;
  guestsHref?: string;
  activeSection?: StationSection;
};

export function Header({ searchOpen, onSearch, onBack, writeToAirOpen, onWriteToAir, stationUrl = '', musicHref, programsHref, guestsHref, activeSection = 'air' }: HeaderProps) {
  const copy = usePrototypeCopy();
  const [scrolled, setScrolled] = useState(false);
  const homeHref = `${stationUrl}#air`;

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return <header className={`header${musicHref ? ' header--with-music' : ''}${scrolled ? ' header--scrolled' : ''}`} data-section={activeSection} data-figma-component="639:18784">
    <div className="container header__inner">
      {onBack && <Button className="header__back" type="button" variant="secondary" icon="chevron-right" iconOnly
        aria-label="Назад" onClick={onBack} />}
      <a className="brand" href={homeHref} aria-label={copy('Риф Fm — на главную')}><img src={asset('logo-header.svg')} width="135" height="64" alt={copy('Риф Fm')} /></a>
      <nav aria-label="Основная навигация">
        <a href={homeHref} aria-current={activeSection === 'air' ? 'page' : undefined}>Эфир</a>
        {musicHref && <a href={musicHref} aria-current={activeSection === 'music' ? 'page' : undefined}>Музыка</a>}
        {programsHref && <a href={programsHref} aria-current={activeSection === 'programs' ? 'page' : undefined}>Программы</a>}
        {guestsHref && <a href={guestsHref} aria-current={activeSection === 'guests' ? 'page' : undefined}>Гости</a>}
        <a href={`${stationUrl}${scheduleLink.href}`} aria-current={activeSection === scheduleLink.id ? 'page' : undefined}>{scheduleLink.title}</a>
        {musicHref && <a href={journalHref} aria-current={activeSection === 'journal' ? 'page' : undefined}>Журнал</a>}
        {stationLinks.map(({ id, href, title }) => <a key={id} href={`${stationUrl}${href}`}
          aria-current={activeSection === id ? 'page' : undefined}>{title}</a>)}
      </nav>
      <div className="header__slot">
        <Button className="header__search--desktop" type="button" variant="tertiary" icon="search" iconOnly aria-label="Поиск"
          aria-haspopup="dialog" aria-expanded={searchOpen} onClick={onSearch} />
        <Button className="header__search--mobile" type="button" variant="secondary" icon="search" iconOnly aria-label="Поиск"
          aria-haspopup="dialog" aria-expanded={searchOpen} onClick={onSearch} />
        <Button className="header__write-to-air" type="button" variant="secondary" size="m" icon="chat-bubble" aria-label="Написать в эфир" aria-haspopup="dialog" aria-expanded={writeToAirOpen} onClick={onWriteToAir}><span className="header__write-label">Написать в эфир</span></Button>
      </div>
    </div>
  </header>;
}
