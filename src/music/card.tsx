import { createContext, useContext } from 'react';
import { asset } from '../assets';
import { usePrototypeCopy } from '../prototype-typography';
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
  description?: string;
} & ({ href: string; onOpen?: never } | { href?: never; onOpen?: () => void });

export function MusicCard({ item, subtitle, meta, description, href, onOpen }: MusicCardProps) {
  const copy = usePrototypeCopy();
  const title = copy(item.title);
  const className = 'music-card music-card--' + item.type;
  const content = <>
    <div className="music-card__art"><MusicCover item={item} loading="lazy"/></div>
    <div className="card-copy">
      {meta && <span className="eyebrow">{meta}</span>}
      <h3>{title}</h3>
      <p>{copy(subtitle)}</p>
      {description && <p>{copy(description)}</p>}
    </div>
  </>;
  return href !== undefined
    ? <a className={className} href={href}>{content}</a>
    : <div className={className}>
      {content}
      {onOpen && <button type="button" className="music-card__trigger" aria-label={title} aria-haspopup="dialog" onClick={onOpen}/>}
    </div>;
}
