import { file } from './links';

interface Face {
  family: string;
  name: string;
  weight: string;
  display: 'optional' | 'swap';
  range: string;
}

const LATIN =
  'U+20-7E,U+A0-17F,U+218-21B,U+2000-200A,U+2010-2027,U+202F-203A,U+20AC,U+2122,U+2190-2193,U+2212';
const CYRILLIC = 'U+400-45F,U+490-491';
const CLOCK = 'U+20,U+30-3A,U+41,U+4D,U+50,U+A0,U+202F';

const TEXT_FONTS: Record<string, string> = { Latn: 'allo-text-latin', Cyrl: 'allo-text-cyrillic' };

const FACES: Face[] = [
  { family: 'Allo', name: 'allo-text-latin', weight: '400 500', display: 'optional', range: LATIN },
  { family: 'Allo', name: 'allo-text-cyrillic', weight: '400 500', display: 'optional', range: CYRILLIC },
  { family: 'Allo Display', name: 'allo-display-latin', weight: '600', display: 'swap', range: LATIN },
  { family: 'Allo Clock', name: 'allo-clock', weight: '800', display: 'swap', range: CLOCK },
];

const urlOf = (name: string) => file(`fonts/${name}.woff2`);

export const fontCss = FACES.map(
  ({ family, name, weight, display, range }) =>
    `@font-face{font-family:'${family}';src:url(${urlOf(name)}) format('woff2');` +
    `font-weight:${weight};font-display:${display};unicode-range:${range}}`,
).join('');

export function textFontUrl(lang: string) {
  const name = TEXT_FONTS[new Intl.Locale(lang).maximize().script ?? ''];
  return name && urlOf(name);
}
