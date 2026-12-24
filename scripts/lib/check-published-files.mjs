import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const FONT_LICENCE = 'allo-OFL.txt';
const FONT_LICENCE_TITLE = 'SIL OPEN FONT LICENSE';

export async function checkDownloads({ dist, files, originals, slugs }, report) {
  for (const slug of slugs) {
    const file = `download/dastlauncher-${slug}.webp`;
    if (!files.has(file)) {
      report.add(file, 'The download is missing.');
      continue;
    }
    const [published, original] = await Promise.all([
      readFile(join(dist, file)),
      readFile(join(originals, `${slug}.webp`)),
    ]);
    if (!published.equals(original)) report.add(file, `The download differs from wallpapers/${slug}.webp.`);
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
