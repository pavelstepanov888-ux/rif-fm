import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { asset } from './assets';
import { Header } from './components/header';
import { Footer, Seabed, Socials } from './components/footer';
import { BottomSheet, Button, Dialog, Heading, Hosts, Icon, LiveLabel } from './components/ui';
import { DesktopPlayer, NowPlaying, PlayControl, RadioProvider, useRadio, VideoOverlay } from './components/player';
import { PlaylistOverlay } from './components/playlist';
import { MobileBar } from './components/mobile-bar';
import { WriteToAir } from './components/write-to-air';
import { StationPage } from './components/station-pages';
import { MusicCard, TextlessProgramCovers, type CardArtwork } from './music/card';
import { byId, programs, programSection, updatedProgramCovers } from './music/data';
import { Music } from './music/music';
import { SearchDialog } from './music/search-dialog';
import { guestsHref, isGuestCatalog, isMusicOverview, journalHref, musicBackHref, musicHref, programsHref, readMusicRoute, readStationPage, stationPageLinks, stationSection } from './music/navigation';
import { RecordingPlayer, useRecordingPlayer } from './music/recordings';
import { PrototypeScriptFont, prototypeTypography, uppercaseFm, usePrototypeCopy } from './prototype-typography';

const upcomingTime = '16:00 – 17:30';
const upcomingPrograms: { title: string; cover: string; catalogId?: string; tildaCover?: string; version2Only?: boolean }[] = [
  { title: 'История одной песни', cover: 'story', catalogId: 'song-story' },
  // Edited cover artwork from the Tilda home page, block 6012089801.
  { title: 'Новости', cover: 'news', tildaCover: updatedProgramCovers.news },
  { title: 'Гороскоп', cover: 'horoscope', tildaCover: updatedProgramCovers.horoscope },
  { title: 'Стихи на каждый день', cover: 'poetry', catalogId: 'author-hour' },
  { title: 'Лист календаря', cover: 'calendar', catalogId: 'calendar-sheet', version2Only: true },
];
const upcoming = upcomingPrograms.map(({ title, cover, catalogId, tildaCover, version2Only }) => {
  const catalog = catalogId ? byId(catalogId) : undefined;
  const programme = catalogId ? programs[catalogId] : undefined;
  const time = version2Only ? programme?.schedule ?? upcomingTime : upcomingTime;
  const legacyImage = `cover-${cover}.png`;
  const artwork: CardArtwork = catalog ?? { type: 'program', title, image: legacyImage, textlessImage: tildaCover };
  return {
    title, cover, legacyImage, artwork, time, version2Only,
    subtitle: programme?.host ? `${programme.host} · ${time}` : time,
  };
});
const about = [
  'Как морской риф становится домом для множества обитателей, так Риф Fm становится местом встречи музыки, слова и людей. Местом, куда хочется возвращаться. Каждый приходит сюда со своей историей и находит что-то своё.',
  'В нашем эфире – эстрада, авторская песня, знакомые и новые голоса. На волне Риф Fm можно услышать любимую песню, познакомиться с автором, узнать о книге или картине.',
  'Нам важно, что остаётся с человеком после встречи с произведением.',
];
const editorialEmail = 'info@rif-fm.ru';
const advertisingEmail = 'ads@rif-fm.ru';
const socialLinks = {
  vk: import.meta.env.VITE_SOCIAL_VK,
  rutube: import.meta.env.VITE_SOCIAL_RUTUBE,
  max: import.meta.env.VITE_SOCIAL_MAX,
  dzen: import.meta.env.VITE_SOCIAL_DZEN,
};
const contactCards = [
  {
    title: 'Письмо редакции',
    description: 'Задать вопрос нашей редакции - о программе, произведении или его авторе. Также будем рады вашим комментариям и предложениям.',
    email: editorialEmail,
  },
  {
    title: 'Коллаборации и партнерство',
    description: 'Ролики, спонсорство программ и интеграции в эфир. Медиакит пришлём по запросу.',
    email: advertisingEmail,
  },
  {
    title: 'Наши социальные сети',
    description: 'трансляция эфира, записи концертов и закулисье радио Риф Fm.',
  },
];
type Details = { title: string; content: ReactNode } | null;

function Hero({ onOpenPlaylist, playlistOpen, onSearch, searchOpen }: {
  onOpenPlaylist: () => void; playlistOpen: boolean;
  onSearch: (event: MouseEvent<HTMLButtonElement>) => void; searchOpen: boolean;
}) {
  const copy = usePrototypeCopy();
  const { openVideo } = useRadio();
  return <section className="hero" id="air" aria-label="Прямой эфир" data-figma-component="841:24276"><div className="container hero__inner">
    <div className="hero__visual">
      <img className="hero__art" src={asset('hero-art.svg')} width="661" height="580" alt={copy('Парусник на музыкальных волнах — Риф Fm')} fetchPriority="high" />
      <div className="slogan">
        <span>На волне</span>
        <span>моего сердца</span>
        <span>95,2 Fm</span>
      </div>
      <Button className="hero__search" type="button" variant="secondary" icon="search" iconOnly
        aria-label="Поиск" aria-haspopup="dialog" aria-expanded={searchOpen} onClick={onSearch} />
    </div>
    <div className="hero__body"><div className="hero__top"><div className="hero__info"><div className="hero__heading"><LiveLabel /><Heading first="История одной" script="песни" level={1} /></div><Hosts /></div><NowPlaying onOpenPlaylist={onOpenPlaylist} playlistOpen={playlistOpen} /></div>
      <div className="hero__actions"><PlayControl listen /><Button size="l" icon="video" iconOnly aria-label="Смотреть трансляцию" onClick={openVideo} /></div>
    </div>
  </div></section>;
}

function Page({ version2 }: { version2: boolean }) {
  const copy = usePrototypeCopy();
  const [hash, setHash] = useState(() => location.hash);
  const previousHash = useRef(hash);
  const musicPositions = useRef(new Map<string, { destination: string; top: number }>());
  const musicRoute = readMusicRoute(hash);
  const backHref = musicRoute && musicBackHref(musicRoute);
  const stationPage = readStationPage(hash);
  const musicOverview = isMusicOverview(musicRoute);
  const guestCatalog = isGuestCatalog(musicRoute);
  const activeSection = stationPage ?? stationSection(musicRoute);
  const contentId = musicRoute ? 'music-content' : stationPage ? 'station-content' : 'air-content';
  const { pause: pauseLive } = useRadio();
  const recordings = useRecordingPlayer(pauseLive);
  const { clear: clearRecording } = recordings;
  const recordPlayer = musicRoute && recordings.current ? <RecordingPlayer recordings={recordings} /> : undefined;
  const [moreOpen, setMoreOpen] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [writeToAirOpen, setWriteToAirOpen] = useState(false);
  const [details, setDetails] = useState<Details>(null);
  const upcomingCards = version2 ? upcoming : upcoming.filter(({ version2Only }) => !version2Only);

  useEffect(() => {
    const updateHash = () => setHash(location.hash);
    window.addEventListener('hashchange', updateHash);
    return () => window.removeEventListener('hashchange', updateHash);
  }, []);

  useLayoutEffect(() => {
    const from = previousHash.current;
    if (from === hash) return;
    previousHash.current = hash;
    const fromRoute = readMusicRoute(from);
    if (musicRoute) {
      const position = musicPositions.current.get(hash);
      const returning = position?.destination === from;
      const main = document.getElementById('music-content');
      const switchingChips = (musicOverview && isMusicOverview(fromRoute)) || (guestCatalog && isGuestCatalog(fromRoute));
      if (switchingChips && main?.querySelector('.directions--switcher')?.contains(document.activeElement)) return;
      const clicked = returning && [...(main?.querySelectorAll('a') ?? [])]
        .find((link) => link.hash === from && link.getClientRects().length > 0);
      window.scrollTo({ top: returning ? position.top : 0, behavior: 'instant' });
      (clicked || main)?.focus({ preventScroll: true });
    } else if (stationPage || fromRoute || readStationPage(from)) {
      if (fromRoute) clearRecording();
      const section = document.getElementById(hash.slice(1));
      if (section) section.scrollIntoView({ behavior: 'instant' });
      else window.scrollTo({ top: 0, behavior: 'instant' });
      document.getElementById(contentId)?.focus({ preventScroll: true });
    }
  }, [hash, clearRecording, contentId, guestCatalog, musicOverview, musicRoute, stationPage]);

  const handleMusicLink = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || link.target || link.hash === hash) return;
    const destination = readMusicRoute(link.hash);
    if (guestCatalog && isGuestCatalog(destination)) return;
    if (destination?.page === 'catalog' || destination?.page === 'detail') {
      musicPositions.current.set(hash, { destination: link.hash, top: window.scrollY });
    }
    if (destination?.page === 'detail') {
      event.preventDefault();
      history.pushState({ rifMusicDetail: true }, '', link.hash);
      setHash(link.hash);
    }
  };

  const pending = (title: string) => setDetails({ title, content: <p>Этот раздел не входит в прототип главной страницы.</p> });
  const missingSocial = (name: string) => setDetails({ title: `Риф Fm в ${name}`, content: <p>Ссылка на официальный канал пока не подключена.</p> });
  const footer = <Footer socialLinks={socialLinks} onPending={pending} onMissingSocial={missingSocial} />;
  const openUpcoming = ({ cover, title, time }: typeof upcoming[number]) => setDetails({
    title,
    content: <>
      <p className="detail-time">{time}</p>
      {cover === 'story' ? <><Hosts /><p>Как появилась песня, кто спел её первым и почему она до сих пор трогает.</p></>
        : <p>{copy('Слушайте программу в эфире Риф Fm.')}</p>}
      <Button icon="play" onClick={() => {
        setDetails(null);
        document.getElementById('air')?.scrollIntoView({ behavior: 'smooth' });
      }}>К эфиру</Button>
    </>,
  });
  const openWriteToAir = (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus({ preventScroll: true });
    setWriteToAirOpen(true);
  };
  const openSearch = (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus({ preventScroll: true });
    setSearchOpen(true);
  };
  return <><a className="skip-link" href={`#${contentId}`} onClick={event => {
    event.preventDefault();
    const content = document.getElementById(contentId);
    content?.focus({ preventScroll: true });
    content?.scrollIntoView();
  }}>К содержимому</a>
  <Header musicHref={musicHref()} programsHref={programsHref} guestsHref={guestsHref} activeSection={activeSection}
    onBack={backHref ? () => {
      if (musicRoute?.page === 'detail' && history.state?.rifMusicDetail === true) history.back();
      else location.hash = backHref;
    } : undefined}
    searchOpen={searchOpen} onSearch={openSearch} writeToAirOpen={writeToAirOpen} onWriteToAir={openWriteToAir} />
  {musicRoute ? <>
    <div className="music-page ocean-gradient" data-section={activeSection} onClick={handleMusicLink}>
      <Music key={musicOverview ? musicHref() : guestCatalog ? guestsHref : hash} route={musicRoute} recordings={recordings} />
      {footer}
    </div>
    <Seabed />
  </> : stationPage ? <>
    <StationPage key={stationPage} page={stationPage} footer={footer} socials={{ links: socialLinks, onMissing: missingSocial }} />
    <Seabed />
  </> : <main id="air-content" tabIndex={-1}><Hero onOpenPlaylist={() => setPlaylistOpen(true)} playlistOpen={playlistOpen}
    onSearch={openSearch} searchOpen={searchOpen} />
    <section className="section upcoming" data-figma-component="639:18786">
      <div className="container">
        <div className="section__header">
          <Heading first="Дальше в" script="эфире"/>
          <a className="button button--tertiary button--m section__link" href="#schedule">Всё расписание<Icon name="chevron-right" /></a>
        </div>
        {version2 ? <div className="music-shelf" data-desktop-columns={programSection.desktopColumns}>
          {upcomingCards.map((program) => <MusicCard key={program.cover} item={program.artwork}
            subtitle={program.subtitle} onOpen={() => openUpcoming(program)}/>)}
        </div> : <div className="program-grid">
          {upcomingCards.map((program) => <button type="button" className="program-card" key={program.cover} onClick={() => openUpcoming(program)}>
            <img src={asset(program.legacyImage)} alt="" width="324" height="324" loading="lazy"/>
            <span className="time-chip">{program.time}</span>
            <h3>{program.title}</h3>
          </button>)}
        </div>}
        <a className="button button--secondary button--m section__mobile-action" href="#schedule">Всё расписание<Icon name="chevron-right" /></a>
      </div>
    </section>
    <div className="ocean-gradient"><section className="section about" data-figma-component="639:18787"><div className="container about__grid"><div className="about__left"><Heading first="О радиостанции" script="Риф Fm" /><img className="about__art" src={asset('about-art.png')} width="920" height="520" alt="Музыкальный маяк среди морских волн" loading="lazy" /></div><div className="about__copy">{about.map(p => <p key={p}>{copy(p)}</p>)}<a className="button button--primary button--m" href="#about">Подробнее<Icon name="chevron-right" /></a></div><img className="about__birds" src={asset('seagulls.png')} alt="" loading="lazy" /></div></section>
    <section className="section contacts" data-figma-component="639:18788">
      <div className="container">
        <div className="section__header">
          <Heading first="Наши" script="контакты" />
          <a className="button button--tertiary button--m section__link" href="#contacts">Все контакты<Icon name="chevron-right" /></a>
        </div>
        <div className="contact-grid">
          {contactCards.map(({ title, description, email }) => <article className="contact-card" key={title}>
            <div className="contact-card__text">
              <h3>{title}</h3>
              <p>{copy(description)}</p>
            </div>
            {email
              ? <a href={`mailto:${email}`} className="button button--secondary button--l"><Icon name="mail" />{email}</a>
              : <Socials links={socialLinks} onMissing={missingSocial} />}
          </article>)}
        </div>
        <a className="button button--secondary button--m section__mobile-action" href="#contacts">Все контакты<Icon name="chevron-right" /></a>
      </div>
    </section>
    {footer}
    </div><Seabed />
  </main>}
  {recordings.audio}
  {recordPlayer ? <div className="music-player-wrap music-player-wrap--desktop">{recordPlayer}</div> : <DesktopPlayer onOpenPlaylist={() => setPlaylistOpen(true)} playlistOpen={playlistOpen} />}
  <MobileBar musicHref={musicHref()} activeSection={activeSection} miniPlayer={recordPlayer} moreOpen={moreOpen} onMore={event => {
    event.currentTarget.focus({ preventScroll: true });
    setMoreOpen(true);
  }} writeToAirOpen={writeToAirOpen} onWriteToAir={openWriteToAir} onOpenPlaylist={() => setPlaylistOpen(true)} playlistOpen={playlistOpen} />
  {moreOpen && <BottomSheet title="Ещё" onClose={() => setMoreOpen(false)} className="more-sheet">
    {close => <ul className="bottom-sheet__list" aria-label="Разделы сайта">
      {[
        { label: 'Программы', href: programsHref, active: activeSection === 'programs' },
        { label: 'Гости', href: guestsHref, active: activeSection === 'guests' },
        { label: 'Журнал', href: journalHref, active: activeSection === 'journal' },
        ...stationPageLinks.filter(page => page.id !== 'schedule').reverse()
          .map(page => ({ label: page.title, href: page.href, active: activeSection === page.id })),
      ].map(({ label, href, active }) => <li key={href}>
        <a className="button button--tertiary" href={href} aria-current={active ? 'page' : undefined} onClick={close}>
          {label}<Icon name="chevron-down" />
        </a>
      </li>)}
    </ul>}
  </BottomSheet>}
  {details && <Dialog label={copy(details.title)} onClose={() => setDetails(null)} className="details"><div className="details__header"><h2>{copy(details.title)}</h2><Button variant="secondary" icon="chevron-down" iconOnly aria-label="Закрыть" onClick={() => setDetails(null)} /></div><div className="details__body">{details.content}</div></Dialog>}
  {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
  {writeToAirOpen && <WriteToAir onClose={() => setWriteToAirOpen(false)} />}
  <VideoOverlay />{playlistOpen && <PlaylistOverlay onClose={() => setPlaylistOpen(false)} />}</>;
}

export function App() {
  const version = new URLSearchParams(location.search).get('version') ?? '1';
  const typography = prototypeTypography.get(version);
  const version2 = version === '2' || typography !== undefined;
  useLayoutEffect(() => {
    if (!version2) return;

    const root = document.documentElement;
    root.dataset.prototypeVersion = '2';
    if (!typography) return () => { delete root.dataset.prototypeVersion; };

    root.dataset.prototypeHeading = typography.heading;
    const originalTitle = document.title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const originalDescription = description?.content ?? '';
    document.title = uppercaseFm(originalTitle);
    if (description) description.content = uppercaseFm(originalDescription);

    return () => {
      delete root.dataset.prototypeVersion;
      delete root.dataset.prototypeHeading;
      document.title = originalTitle;
      if (description) description.content = originalDescription;
    };
  }, [version2, typography]);

  return <RadioProvider>
    <PrototypeScriptFont value={typography?.script}>
      <TextlessProgramCovers value={version2}><Page version2={version2}/></TextlessProgramCovers>
    </PrototypeScriptFont>
  </RadioProvider>;
}
