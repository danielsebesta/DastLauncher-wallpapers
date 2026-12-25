import type { ImageMetadata } from 'astro';
import { root } from 'astro:config/server';
import type { Collection } from './collections';
import type { Color } from './colors';
import type { Locale } from './locale';
import type { Source } from './sources';

interface Details {
  name: { en: string } & Record<string, string>;
  collection: Collection;
  color: Color;
  seed: string;
  source: Source;
  tone: 'dark' | 'light';
}

export interface Wallpaper extends Details {
  slug: string;
  image: ImageMetadata;
}

const details = import.meta.glob<Details>('/wallpapers/*.json', { eager: true, import: 'default' });
const images = import.meta.glob<ImageMetadata>('/wallpapers/*.webp', { eager: true, import: 'default' });

export const wallpapers: Wallpaper[] = Object.entries(details)
  .flatMap(([path, detail]) => {
    const image = images[path.replace(/json$/, 'webp')];
    return image ? [{ ...detail, image, slug: path.slice('/wallpapers/'.length, -'.json'.length) }] : [];
  })
  .sort((a, b) => (a.slug < b.slug ? -1 : 1));

export const nameIn = (locale: Locale, wallpaper: Wallpaper) =>
  wallpaper.name[locale.lang] ?? wallpaper.name.en;

export const originalFile = (slug: string) => new URL(`wallpapers/${slug}.webp`, root);

export const downloadName = (slug: string) => `dastlauncher-${slug}.webp`;
