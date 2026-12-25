import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { COLLECTIONS } from '../../src/lib/collections.ts';
import { COLORS } from '../../src/lib/colors.ts';
import { LOCALES } from '../../src/lib/locales.mjs';
import { GENERATED } from '../../src/lib/sources.ts';
import { parseObject } from './json.mjs';
import { colorDistance, hashDistance, pictureColors, pictureHash } from './picture-hash.mjs';
import { isSrgbProfile } from './srgb-profile.mjs';
import { TONES, toneOf } from './tone.mjs';
import { DARK, HEIGHT, MAX_BYTES, SEED, SLUG, SLUG_HINT, WIDTH } from './wallpaper-rules.mjs';

const FOLDER = 'wallpapers';
const WALLPAPER_FILE = /^(.+?)(?:\.dark\.webp|\.webp|\.json)$/;
const DETAIL_KEYS = ['name', 'collection', 'color', 'seed', 'tone', 'source'];
const LANGUAGES = LOCALES.map((locale) => locale.lang);
const NEAR_DUPLICATE_DISTANCE = 8;
const NEAR_COLOR_DISTANCE = 25;

export async function checkWallpapers(root, report) {
  const folder = join(root, FOLDER);
  const files = (await readdir(folder)).filter((file) => file !== 'LICENSE' && !file.startsWith('.'));
  const add = (file, sentence) => report.add(`${FOLDER}/${file}`, sentence);

  for (const file of files.filter((name) => !WALLPAPER_FILE.test(name))) {
    add(file, 'Only <slug>.webp, <slug>.dark.webp, <slug>.json and LICENSE belong in this folder.');
  }
  const slugs = [...new Set(files.map((file) => WALLPAPER_FILE.exec(file)?.[1]).filter(Boolean))];
  if (slugs.length === 0) report.add(FOLDER, 'There is no wallpaper in this folder.');

  const checked = await Promise.all(
    slugs.map(async (slug) => {
      const picture = `${slug}.webp`;
      const details = `${slug}.json`;
      if (!SLUG.test(slug)) {
        add(files.includes(picture) ? picture : details, `The name is not a valid slug; ${SLUG_HINT}.`);
      }
      if (files.includes(details)) checkDetails(await readFile(join(folder, details), 'utf8'), details, add);
      else add(picture, `The file ${details} is missing.`);
      if (files.includes(`${slug}${DARK}.webp`)) await checkDarkVariant(folder, slug, slugs, add);
      if (files.includes(picture)) return checkPicture(join(folder, picture), picture, add);
      add(details, `The picture ${picture} is missing.`);
    }),
  );
  reportNearDuplicates(checked.filter(Boolean), add);
  return slugs.length;
}

async function checkDarkVariant(folder, slug, slugs, add) {
  const file = `${slug}${DARK}.webp`;
  const isReadable = await checkPicture(join(folder, file), file, add);
  if (isReadable && (await toneOf(join(folder, file))) !== 'dark') add(file, 'White text is hard to read on this variant.');
  const details = await readFile(join(folder, `${slug}.json`), 'utf8').catch(() => '');
  if (parseObject(details)?.tone !== 'light') add(file, 'Only a light wallpaper can have a dark variant.');
  if (slugs.includes(`${slug}-dark`)) add(file, `Its download has the same name as that of ${slug}-dark.webp.`);
}

async function checkPicture(path, file, add) {
  try {
    const { format, width, height, icc } = await sharp(path).metadata();
    const { size } = await stat(path);
    if (format !== 'webp') add(file, `The picture is ${format}, not WebP.`);
    if (width !== WIDTH || height !== HEIGHT) add(file, `The picture is ${width}x${height}, not ${WIDTH}x${HEIGHT}.`);
    if (size > MAX_BYTES) add(file, `The file has ${size} bytes; the limit is ${MAX_BYTES}.`);
    if (icc && !isSrgbProfile(icc)) add(file, 'The embedded colour profile is not sRGB; convert the picture to sRGB.');
    return { file, hash: await pictureHash(path), colors: await pictureColors(path) };
  } catch (error) {
    add(file, `The picture cannot be read: ${error.message.trim()}.`);
  }
}

function checkDetails(text, file, add) {
  const details = parseObject(text);
  if (!details) {
    add(file, 'The file is not a valid JSON object.');
    return;
  }
  for (const key of Object.keys(details).filter((key) => !DETAIL_KEYS.includes(key))) {
    add(file, `The key "${key}" is not allowed; use only ${DETAIL_KEYS.join(', ')}.`);
  }
  if (!COLLECTIONS.includes(details.collection)) {
    add(file, `The collection ${JSON.stringify(details.collection)} is not one of ${COLLECTIONS.join(', ')}.`);
  }
  if (!COLORS.includes(details.color)) {
    add(file, `The color ${JSON.stringify(details.color)} is not one of ${COLORS.join(', ')}.`);
  }
  if (!SEED.test(details.seed)) {
    add(file, `The seed ${JSON.stringify(details.seed)} is not a six-digit color such as "#992422".`);
  }
  if (!TONES.includes(details.tone)) add(file, `The tone ${JSON.stringify(details.tone)} is neither ${TONES.join(' nor ')}.`);
  if (!isSource(details.source)) {
    add(file, `The source is neither "${GENERATED}" nor an object with a text, an https url and, if needed, an https address for the rights.`);
  }
  checkNames(details.name, file, add);
}

function isSource(source) {
  if (source === GENERATED) return true;
  const { text, url, rights = url, ...rest } = source ?? {};
  const hasText = typeof text === 'string' && text !== '' && text.trim() === text;
  const hasAddresses = [url, rights].every((address) => URL.parse(address)?.protocol === 'https:');
  return hasText && hasAddresses && Object.keys(rest).length === 0;
}

function checkNames(names, file, add) {
  if (!names?.en) add(file, 'The English name, name.en, is missing.');
  for (const [language, name] of Object.entries(names ?? {})) {
    if (!LANGUAGES.includes(language)) {
      add(file, `The language tag "${language}" is not one of ${LANGUAGES.join(', ')}.`);
    }
    if (typeof name !== 'string' || name.trim() !== name || name === '') {
      add(file, `The name for "${language}" is empty, is not text or has spaces around it.`);
    }
  }
}

function reportNearDuplicates(pictures, add) {
  pictures.forEach((picture, index) => {
    for (const earlier of pictures.slice(0, index)) {
      const isSameShape = hashDistance(picture.hash, earlier.hash) <= NEAR_DUPLICATE_DISTANCE;
      if (isSameShape && colorDistance(picture.colors, earlier.colors) <= NEAR_COLOR_DISTANCE) {
        add(picture.file, `The picture looks almost the same as ${earlier.file}.`);
      }
    }
  });
}
