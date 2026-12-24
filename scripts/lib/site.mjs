export const ORIGIN = 'https://dast.ovh';
export const BASE = '/DastLauncher-wallpapers/';

export const addressOf = (file) => `${ORIGIN}${BASE}${file.replace(/(^|\/)index\.html$/, '$1')}`;
