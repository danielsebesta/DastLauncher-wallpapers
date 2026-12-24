import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { LOCALES } from './src/lib/locales.mjs';

export default defineConfig({
  site: 'https://danielsebesta.github.io',
  base: '/DastLauncher-wallpapers',
  trailingSlash: 'always',
  compressHTML: true,
  i18n: {
    defaultLocale: 'en',
    locales: LOCALES.map((locale) => locale.path),
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  integrations: [sitemap()],
  vite: {
    build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'] },
    resolve: { noExternal: ['@material/material-color-utilities'] },
  },
});
