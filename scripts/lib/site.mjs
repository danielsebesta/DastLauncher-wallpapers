export const ORIGIN = 'https://dastlauncher.sebesta.dev';
export const BASE = '/';

export const addressOf = (file) => `${ORIGIN}${BASE}${file.replace(/(^|\/)index\.html$/, '$1')}`;
