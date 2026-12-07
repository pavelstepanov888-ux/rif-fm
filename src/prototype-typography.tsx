import { createContext, useContext, type ReactNode } from 'react';
import { asset } from './assets';
import specimens from './prototype-script-specimens.json';

type ScriptFont = keyof typeof specimens;
type Typography = { heading: 'montserrat' | 'andika'; script: ScriptFont };

export const prototypeTypography: ReadonlyMap<string, Typography> = new Map([
  ['3', { heading: 'montserrat', script: 'illusion' }],
  ['4', { heading: 'andika', script: 'illusion' }],
  ['5', { heading: 'montserrat', script: 'sauber' }],
  ['6', { heading: 'andika', script: 'sauber' }],
]);

export const PrototypeScriptFont = createContext<ScriptFont | undefined>(undefined);

export const uppercaseFm = (text: string) => text.replace(/\bFm\b/g, 'FM');
const originalCopy = (text: string) => text;

export function usePrototypeCopy() {
  return useContext(PrototypeScriptFont) ? uppercaseFm : originalCopy;
}

export function PrototypeScript({ text, tint = false, fallback }: { text: string; tint?: boolean; fallback?: ReactNode }) {
  const font = useContext(PrototypeScriptFont);
  const copy = font ? uppercaseFm(text) : text;
  const specimen = font && specimens[font][copy as keyof typeof specimens.illusion];
  if (!specimen) return fallback ?? copy;

  // Foundry preview artwork is used for the fixed phrases in this local comparison.
  const src = asset(specimen.file);
  const dimensions = { width: `${specimen.em}em`, verticalAlign: `${-specimen.descent}em` };
  return <span className="prototype-script">
    <span className="visually-hidden">{copy}</span>
    {tint ? <span aria-hidden="true" className="prototype-script__mask"
      style={{ ...dimensions, aspectRatio: `${specimen.width} / ${specimen.height}`, maskImage: `url("${src}")` }} />
      : <img src={src} alt="" width={specimen.width} height={specimen.height} style={dimensions} />}
  </span>;
}
