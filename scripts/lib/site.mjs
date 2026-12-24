export const ORIGIN = 'https://danielsebesta.github.io';
export const BASE = '/DastLauncher-wallpapers/';

export const addressOf = (file) => `${ORIGIN}${BASE}${file.replace(/(^|\/)index\.html$/, '$1')}`;
