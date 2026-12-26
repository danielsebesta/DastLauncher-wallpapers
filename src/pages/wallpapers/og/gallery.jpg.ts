import { fileURLToPath } from 'node:url';
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { DEFAULT_SEED, schemeFrom } from '../../../lib/scheme';
import { COLLECTIONS } from '../../../lib/collections';
import { originalFile, wallpapers } from '../../../lib/wallpapers';

const CANVAS = { width: 1200, height: 630 };
const TILE = { width: 224, height: 498, gap: 16, corner: 28 };
const SHOWN = 5;

const mask = Buffer.from(
  `<svg width="${TILE.width}" height="${TILE.height}"><rect width="100%" height="100%" rx="${TILE.corner}"/></svg>`,
);

const tile = (slug: string) =>
  sharp(fileURLToPath(originalFile(slug)))
    .resize(TILE.width, TILE.height)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();

export const GET: APIRoute = async () => {
  const slugs = COLLECTIONS.flatMap(
    (id) => wallpapers.find(({ collection }) => collection === id)?.slug ?? [],
  ).slice(0, SHOWN);
  const row = slugs.length * (TILE.width + TILE.gap) - TILE.gap;
  const tiles = await Promise.all(
    slugs.map(async (slug, index) => ({
      input: await tile(slug),
      left: Math.round((CANVAS.width - row) / 2) + index * (TILE.width + TILE.gap),
      top: Math.round((CANVAS.height - TILE.height) / 2),
    })),
  );
  const background = schemeFrom(DEFAULT_SEED, true).surface;
  const image = await sharp({ create: { ...CANVAS, channels: 3, background } })
    .composite(tiles)
    .jpeg({ quality: 82 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
};
