import type { Locale } from './locale';
import { LOCALES } from './locales.mjs';

export type Section = 'launcher' | 'wallpapers';

export const REPOSITORY = 'https://github.com/danielsebesta/DastLauncher-wallpapers';
export const LAUNCHER = 'https://github.com/danielsebesta/DastLauncher';

export const file = (path: string) => `${import.meta.env.BASE_URL}${path}`;
export const pageLink = (locale: Locale, slug = '', section: Section = 'wallpapers') => {
  const prefix = section === 'wallpapers' ? 'wallpapers/' : '';
  const detail = slug ? `${slug}/` : '';
  return file(`${prefix}${locale.path}/${detail}`);
};
export const absolutePage = (locale: Locale, slug = '', section: Section = 'wallpapers') =>
  new URL(pageLink(locale, slug, section), import.meta.env.SITE).href;
export const absoluteFile = (path: string) => new URL(path, import.meta.env.SITE).href;

export function alternates(slug = '', section: Section = 'wallpapers') {
  const languages = LOCALES.map((locale) => ({
    lang: locale.lang,
    href: absolutePage(locale, slug, section),
  }));
  const fallback = slug
    ? absolutePage(LOCALES[0]!, slug, section)
    : absoluteFile(section === 'wallpapers' ? file('wallpapers/') : import.meta.env.BASE_URL);
  return [...languages, { lang: 'x-default', href: fallback }];
}
