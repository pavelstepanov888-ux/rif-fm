import { byId, directions, items, sections } from './data';

type MusicPage = 'home' | 'direction' | 'catalog' | 'detail';
type StationCatalog = 'programs' | 'guests' | 'journal';
export type MusicRoute = { page: MusicPage; id: string; direction: string; fromCatalog?: StationCatalog; guestSpecialty?: string };
export const stationPageLinks = [
  { id: 'schedule', title: 'Расписание', href: '#schedule' },
  { id: 'contacts', title: 'Контакты', href: '#contacts' },
  { id: 'about', title: 'О радиостанции', href: '#about' },
] as const;
export type StationPageId = typeof stationPageLinks[number]['id'];
export type StationSection = 'air' | 'music' | StationCatalog | StationPageId;
export const programsHref = '#programs';
export const guestsHref = '#guests';
export const journalHref = '#journal';

export function readStationPage(hash: string) {
  return stationPageLinks.find(page => page.href === hash)?.id;
}

export function isMusicOverview(route: MusicRoute | null) {
  return route?.page === 'home' || route?.page === 'direction';
}

export function isGuestCatalog(route: MusicRoute | null) {
  return route?.page === 'catalog' && route.id === 'guest';
}

export const catalogLabels = {
  article: 'Все статьи',
  release: 'Все релизы',
  program: 'Все программы',
  episode: 'Все записи',
  artist: 'Все артисты',
};

const directionAliases: Record<string, string> = { jazz: 'pop', rock: 'pop', variety: 'soviet' };

export function musicHref(page: MusicPage = 'home', id = '', direction = '') {
  if (page === 'home') return '#music';
  const params = new URLSearchParams({ page, id });
  if (direction) params.set('direction', direction);
  return '#' + params.toString();
}

export function guestCatalogHref(specialty: string) {
  return specialty ? '#' + new URLSearchParams({ page: 'catalog', id: 'guest', specialty }) : guestsHref;
}

export function musicParent(route: MusicRoute) {
  switch (route.fromCatalog) {
    case 'guests': {
      const specialty = route.guestSpecialty ?? '';
      const knownSpecialty = items.some(item => item.type === 'guest' && item.subtitle === specialty);
      return { href: guestCatalogHref(knownSpecialty ? specialty : ''), label: 'Гости' };
    }
    case 'programs': return { href: programsHref, label: 'Программы' };
    case 'journal': return { href: journalHref, label: 'Журнал' };
    default: return { href: musicHref(), label: 'Музыка' };
  }
}

export function musicBackHref(route: MusicRoute) {
  const direction = directions.find(entry => entry.id === route.direction);
  const directionHref = direction && musicHref('direction', direction.id);
  if (route.page === 'detail' && byId(route.id)) return directionHref || musicParent(route).href;
  if (route.page === 'catalog' && !route.fromCatalog && sections.some(section => section.id === route.id)) {
    return directionHref || musicHref();
  }
}

export function stationDetailHref(id: string, catalog: StationCatalog, specialty = '') {
  const filter = catalog === 'guests' && specialty ? '&' + new URLSearchParams({ specialty }) : '';
  return musicHref('detail', id) + '&section=' + catalog + filter;
}

export function stationSection(route: MusicRoute | null): StationSection {
  if (!route) return 'air';
  if (route.fromCatalog) return route.fromCatalog;
  if (route.page === 'catalog' && route.id === 'program') return 'programs';
  if (isGuestCatalog(route)) return 'guests';
  return 'music';
}

export function readMusicRoute(hash: string): MusicRoute | null {
  if (hash === '#music') return { page: 'home', id: '', direction: '' };
  if (hash === programsHref) return { page: 'catalog', id: 'program', direction: '', fromCatalog: 'programs' };
  if (hash === guestsHref) return { page: 'catalog', id: 'guest', direction: '' };
  if (hash === journalHref) return { page: 'catalog', id: 'article', direction: '', fromCatalog: 'journal' };
  const params = new URLSearchParams(hash.slice(1));
  const page = params.get('page');
  if (page !== 'direction' && page !== 'catalog' && page !== 'detail') return null;
  const id = params.get('id') || '';
  const guestSpecialty = params.get('specialty') || undefined;
  if (page === 'catalog' && id === 'guest') return { page, id, direction: '', guestSpecialty };
  const direction = page === 'direction' ? id : params.get('direction') || '';
  const currentDirection = directionAliases[direction] ?? direction;
  if (page === 'detail') {
    const type = byId(id)?.type;
    if (type === 'guest') return { page, id, direction: '', fromCatalog: 'guests', guestSpecialty };
    if (type === 'program' && params.get('section') === 'programs') {
      return { page, id, direction: '', fromCatalog: 'programs' };
    }
    if (type === 'article' && params.get('section') === 'journal') {
      return { page, id, direction: '', fromCatalog: 'journal' };
    }
  }
  return { page, id: page === 'direction' ? currentDirection : id, direction: currentDirection };
}
