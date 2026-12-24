import sharp from 'sharp';
import { HEIGHT, WIDTH } from './wallpaper-rules.mjs';

const GRAIN = 2.5;
const PRESET_WITHOUT_SMOOTHING = 'icon';
const WEBP = { quality: 98, effort: 6, smartSubsample: true, preset: PRESET_WITHOUT_SMOOTHING };

export async function encodeWallpaper(picture) {
  const { data, info } = await sharp(picture)
    .autoOrient()
    .resize(WIDTH, HEIGHT)
    .flatten()
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  return sharp(withGrain(data), { raw: { width, height, channels } }).webp(WEBP).toBuffer();
}

function withGrain(samples) {
  return Uint8ClampedArray.from(samples, (sample) => sample + (Math.random() - Math.random()) * GRAIN);
}
