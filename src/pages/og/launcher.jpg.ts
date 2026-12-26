import { fileURLToPath } from 'node:url';
import type { APIRoute } from 'astro';
import { root } from 'astro:config/server';
import sharp from 'sharp';
import { DEFAULT_SEED, schemeFrom } from '../../lib/scheme';

const CANVAS = { width: 1200, height: 630 };
const TILE = { width: 284, height: 630, gap: 24, corner: 28 };
const SCREENS = ['home-portrait', 'home-list', 'search'];

const mask = Buffer.from(
  `<svg width="${TILE.width}" height="${TILE.height}"><rect width="100%" height="100%" rx="${TILE.corner}"/></svg>`,
);

const tile = (name: string) =>
  sharp(fileURLToPath(new URL(`src/assets/launcher/${name}.png`, root)))
    .resize(TILE.width, TILE.height, { fit: 'cover' })
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();

export const GET: APIRoute = async () => {
  const row = SCREENS.length * (TILE.width + TILE.gap) - TILE.gap;
  const tiles = await Promise.all(
    SCREENS.map(async (name, index) => ({
      input: await tile(name),
      left: Math.round((CANVAS.width - row) / 2) + index * (TILE.width + TILE.gap),
      top: 0,
    })),
  );
  const background = schemeFrom(DEFAULT_SEED, true).surface;
  const image = await sharp({ create: { ...CANVAS, channels: 3, background } })
    .composite(tiles)
    .jpeg({ quality: 82 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
};
