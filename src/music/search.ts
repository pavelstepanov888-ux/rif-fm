import { articles } from './articles';
import { byId, episodePrograms, items, programs, tracks } from './data';

export function normalizeSearch(text: string) {
  return text.normalize('NFKC').toLocaleLowerCase('ru').replaceAll('ё', 'е')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const catalogIndex = items.map(item => {
  const title = normalizeSearch(item.title);
  const metadata = normalizeSearch([
    item.subtitle, item.host, programs[item.id]?.host, byId(episodePrograms[item.id])?.title,
    item.direction, ...(item.extraDirections ?? []),
    ...(item.guestIds ?? []).map(id => byId(id)?.title),
    ...(tracks[item.id] ?? []).map(track => track.title),
  ].join(' '));
  const chapters = articles[item.id]?.chapters ?? [];
  const body = chapters.flatMap(chapter => [chapter.title, ...chapter.blocks.flatMap(block =>
    typeof block === 'string' ? block : 'quote' in block ? block.quote : [])]);
  const text = [title, metadata, normalizeSearch([item.description, ...body].join(' '))].join(' ');
  return { item, title, metadata, text };
});

export function searchCatalog(query: string) {
  if (!query) return [];
  const terms = query.split(' ');
  return catalogIndex.filter(entry => terms.every(term => entry.text.includes(term)))
    .map(({ item, title, metadata }) => ({
      item,
      score: title === query ? 4 : title.startsWith(query) ? 3
        : terms.every(term => title.includes(term)) ? 2 : terms.every(term => metadata.includes(term)) ? 1 : 0,
    }))
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}
