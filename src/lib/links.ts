import { getAbsoluteLocaleUrl, getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from './locale';
import { LOCALES } from './locales.mjs';

export const REPOSITORY = 'https://github.com/danielsebesta/DastLauncher-wallpapers';
export const LAUNCHER = 'https://github.com/danielsebesta/DastLauncher';

export const file = (path: string) => `${import.meta.env.BASE_URL}${path}`;
export const pageLink = (locale: Locale, slug = '') => getRelativeLocaleUrl(locale.path, slug);
export const absolutePage = (locale: Locale, slug = '') => getAbsoluteLocaleUrl(locale.path, slug);
export const absoluteFile = (path: string) => new URL(path, import.meta.env.SITE).href;

export function alternates(slug = '') {
  const languages = LOCALES.map((locale) => ({ lang: locale.lang, href: absolutePage(locale, slug) }));
  const fallback = slug ? getAbsoluteLocaleUrl('en', slug) : absoluteFile(import.meta.env.BASE_URL);
  return [...languages, { lang: 'x-default', href: fallback }];
}
