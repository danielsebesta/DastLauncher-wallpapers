import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DARK } from './wallpaper-rules.mjs';

const FONT_LICENCE = 'allo-OFL.txt';
const FONT_LICENCE_TITLE = 'SIL OPEN FONT LICENSE';

export async function checkDownloads({ dist, files, originals, pictures }, report) {
  for (const picture of pictures) {
    const file = `wallpapers/download/dastlauncher-${picture.replace(DARK, '-dark')}.webp`;
    if (!files.has(file)) {
      report.add(file, 'The download is missing.');
      continue;
    }
    const [published, original] = await Promise.all([
      readFile(join(dist, file)),
      readFile(join(originals, `${picture}.webp`)),
    ]);
    if (!published.equals(original)) report.add(file, `The download differs from wallpapers/${picture}.webp.`);
  }
}

export async function checkFontLicence({ dist, files }, report) {
  const licence = [...files].find((file) => file.split('/').at(-1) === FONT_LICENCE);
  if (!licence) {
    report.add('dist', `The font licence ${FONT_LICENCE} is not published.`);
    return;
  }
  const text = await readFile(join(dist, licence), 'utf8');
  if (!text.includes(FONT_LICENCE_TITLE)) report.add(licence, 'The file does not contain the font licence.');
}
