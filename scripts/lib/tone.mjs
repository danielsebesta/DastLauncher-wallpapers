import sharp from 'sharp';

const SCALE = 4;
const CLOCK = [
  { left: 22, top: 88, width: 90, height: 34 },
  { left: 22, top: 132, width: 50, height: 14 },
];
const APP_NAMES = Array.from({ length: 6 }, (_, index) => ({ left: 70, top: 187 + 49 * index, width: 70, height: 17 }));
const BLACK_TEXT = 0.007;
const WHITE_TEXT = 1;

export const TONES = ['dark', 'light'];

export async function toneOf(picture) {
  const areas = await Promise.all([...CLOCK, ...APP_NAMES].map((area) => luminancesIn(picture, area)));
  const white = Math.min(...areas.map((values) => contrast(WHITE_TEXT, percentile(values, 0.92))));
  const black = Math.min(...areas.map((values) => contrast(percentile(values, 0.08), BLACK_TEXT)));
  return white >= black ? 'dark' : 'light';
}

async function luminancesIn(picture, area) {
  const region = Object.fromEntries(Object.entries(area).map(([side, value]) => [side, value * SCALE]));
  const { data, info } = await sharp(picture)
    .extract(region)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return Array.from({ length: info.width * info.height }, (_, index) => luminance(data, index * info.channels)).sort(
    (a, b) => a - b,
  );
}

const luminance = (data, at) =>
  0.2126 * linear(data[at]) + 0.7152 * linear(data[at + 1]) + 0.0722 * linear(data[at + 2]);

const linear = (sample) => {
  const value = sample / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const contrast = (lighter, darker) => (lighter + 0.05) / (darker + 0.05);

const percentile = (sorted, share) => sorted[Math.floor((sorted.length - 1) * share)];
