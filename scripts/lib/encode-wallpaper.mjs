import sharp from 'sharp';
import { HEIGHT, MAX_BYTES, WIDTH } from './wallpaper-rules.mjs';

const GRAIN = 2.5;
const PRESET_WITHOUT_SMOOTHING = 'icon';
const QUALITIES = [98, 95, 92, 88, 84, 80, 75, 70, 65, 60];
const WEBP = { effort: 6, smartSubsample: true, preset: PRESET_WITHOUT_SMOOTHING };

export async function encodeWallpaper(picture) {
  const { data, info } = await sharp(picture)
    .autoOrient()
    .resize(WIDTH, HEIGHT)
    .flatten()
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const pixels = withGrain(data);
  let wallpaper;
  for (const quality of QUALITIES) {
    wallpaper = await sharp(pixels, { raw: { width, height, channels } }).webp({ ...WEBP, quality }).toBuffer();
    if (wallpaper.length <= MAX_BYTES) break;
  }
  return wallpaper;
}

function withGrain(samples) {
  return Uint8ClampedArray.from(samples, (sample) => sample + (Math.random() - Math.random()) * GRAIN);
}
