import { LOCALES } from './locales.mjs';

export type Locale = (typeof LOCALES)[number];

export const localePaths = () =>
  LOCALES.map((locale) => ({ params: { locale: locale.path }, props: { locale } }));
