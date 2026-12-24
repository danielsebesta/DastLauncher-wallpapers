import { access, writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import sharp from 'sharp';
import { COLORS } from '../src/lib/colors.ts';
import { encodeWallpaper } from './lib/encode-wallpaper.mjs';
import { seedOf } from './lib/seed.mjs';
import { HEIGHT, MAX_BYTES, SLUG, SLUG_HINT, WIDTH } from './lib/wallpaper-rules.mjs';

const USAGE = `Usage: npm run add -- <picture> <slug> "<English name>" <${COLORS.join('|')}>`;
const ROOT = join(import.meta.dirname, '..');

class Refusal extends Error {}

try {
  await addWallpaper(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof Refusal)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}

async function addWallpaper([path, slug, name, color, ...rest]) {
  if (!color || rest.length > 0) throw new Refusal(USAGE);
  if (!SLUG.test(slug)) throw new Refusal(`"${slug}" is not a valid slug; ${SLUG_HINT}.`);
  if (name.trim() === '') throw new Refusal('The English name is empty.');
  if (!COLORS.includes(color)) throw new Refusal(`"${color}" is not one of ${COLORS.join(', ')}.`);

  const files = ['webp', 'json'].map((extension) => join(ROOT, 'wallpapers', `${slug}.${extension}`));
  for (const file of files) {
    if (await exists(file)) throw new Refusal(`${relative(ROOT, file)} already exists; choose another slug.`);
  }
  const picture = resolve(process.env.INIT_CWD ?? '.', path);
  await refuseUnsuitable(picture);

  const wallpaper = await encodeWallpaper(picture);
  if (wallpaper.length > MAX_BYTES) {
    throw new Refusal(`The finished WebP has ${wallpaper.length} bytes; the limit is ${MAX_BYTES}.`);
  }
  const seed = await seedOf(wallpaper);
  const details = { name: { en: name.trim() }, color, seed };

  await writeFile(files[0], wallpaper, { flag: 'wx' });
  await writeFile(files[1], `${JSON.stringify(details, null, 2)}\n`, { flag: 'wx' });
  console.log(`Added ${files.map((file) => relative(ROOT, file)).join(' and ')}, seed ${seed}.`);
  console.log('Add the name in other languages if you know it, then run npm test.');
}

async function refuseUnsuitable(picture) {
  const { width, height } = await sizeOf(picture);
  if (width < WIDTH || height < HEIGHT) {
    throw new Refusal(`The picture is ${width}x${height}; it must be at least ${WIDTH}x${HEIGHT}.`);
  }
  const isRightRatio = Math.abs(width - (height * WIDTH) / HEIGHT) <= 1;
  if (!isRightRatio) throw new Refusal(`The picture is ${width}x${height}; crop it to the ratio 9:20 first.`);
}

async function sizeOf(picture) {
  try {
    const { autoOrient } = await sharp(picture).metadata();
    return autoOrient;
  } catch (error) {
    throw new Refusal(`${picture} cannot be read as a picture: ${error.message.trim()}.`);
  }
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}
