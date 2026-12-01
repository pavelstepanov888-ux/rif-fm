import { createContext, useContext } from 'react';
import { asset } from '../assets';
import type { Item } from './data';

export type CardArtwork = Pick<Item, 'type' | 'title' | 'image' | 'textlessImage' | 'coverScale' | 'coverPosition'>;
export const TextlessProgramCovers = createContext(false);

export function MusicCover({ item, loading }: { item: CardArtwork; loading?: 'lazy' }) {
  const textless = useContext(TextlessProgramCovers);
  return <>
    <img src={asset((textless && item.textlessImage) || item.image)} alt="" loading={loading}
      style={{ scale: item.coverScale, objectPosition: item.coverPosition }}/>
    {item.type === 'program' && !textless && <span className="program-cover-title" aria-hidden="true">{item.title}</span>}
  </>;
}

type MusicCardProps = {
  item: CardArtwork;
  subtitle: string;
  meta?: string;
} & ({ href: string } | { onOpen: () => void });

export function MusicCard({ item, subtitle, meta, ...action }: MusicCardProps) {
  const className = 'music-card music-card--' + item.type;
  const content = <>
    <div className="music-card__art"><MusicCover item={item} loading="lazy"/></div>
    <div className="card-copy">
      {meta && <span className="eyebrow">{meta}</span>}
      <h3>{item.title}</h3>
      <p>{subtitle}</p>
    </div>
  </>;
  return 'href' in action
    ? <a className={className} href={action.href}>{content}</a>
    : <div className={className}>
      {content}
      <button type="button" className="music-card__trigger" aria-label={item.title} aria-haspopup="dialog" onClick={action.onOpen}/>
    </div>;
}
