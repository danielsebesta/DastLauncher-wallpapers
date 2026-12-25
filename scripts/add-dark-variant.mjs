import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Refusal, refuseUnsuitable, runCommand } from './lib/command.mjs';
import { encodeWallpaper } from './lib/encode-wallpaper.mjs';
import { toneOf } from './lib/tone.mjs';
import { DARK, MAX_BYTES } from './lib/wallpaper-rules.mjs';

const USAGE = 'Usage: npm run add-dark -- <picture> <slug of a light wallpaper>';
const FOLDER = join(import.meta.dirname, '..', 'wallpapers');

await runCommand(addDarkVariant);

async function addDarkVariant([path, slug, ...rest]) {
  if (!slug || rest.length > 0) throw new Refusal(USAGE);
  const details = await readFile(join(FOLDER, `${slug}.json`), 'utf8').catch(() => {
    throw new Refusal(`There is no wallpaper "${slug}".`);
  });
  if (JSON.parse(details).tone !== 'light') throw new Refusal(`"${slug}" is dark already.`);
  const picture = resolve(process.env.INIT_CWD ?? '.', path);
  await refuseUnsuitable(picture);
  const variant = await encodeWallpaper(picture);
  if (variant.length > MAX_BYTES) {
    throw new Refusal(`The finished WebP has ${variant.length} bytes; the limit is ${MAX_BYTES}.`);
  }
  if ((await toneOf(variant)) !== 'dark') throw new Refusal('White text is hard to read on this picture.');
  await writeFile(join(FOLDER, `${slug}${DARK}.webp`), variant);
  console.log(`Added wallpapers/${slug}${DARK}.webp. Run npm test.`);
}
