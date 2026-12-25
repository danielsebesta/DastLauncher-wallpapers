import sharp from 'sharp';

const SAMPLE = 32;
const KEPT = 8;

const COSINES = Array.from({ length: KEPT }, (_, frequency) =>
  Array.from({ length: SAMPLE }, (_, position) =>
    Math.cos(((2 * position + 1) * frequency * Math.PI) / (2 * SAMPLE)),
  ),
);

export async function pictureHash(picture) {
  const { data, info } = await sharp(picture)
    .greyscale()
    .resize(SAMPLE, SAMPLE, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const luminance = (x, y) => data[(y * SAMPLE + x) * info.channels];
  const rows = COSINES.map((wave) =>
    Array.from({ length: SAMPLE }, (_, y) => sum(wave, (cosine, x) => cosine * luminance(x, y))),
  );
  const frequencies = COSINES.flatMap((wave) => rows.map((row) => sum(wave, (cosine, y) => cosine * row[y])));
  const withoutBrightness = frequencies.slice(1);
  const median = withoutBrightness.toSorted((a, b) => a - b)[withoutBrightness.length >> 1];
  return withoutBrightness.map((frequency) => frequency > median);
}

export async function pictureColors(picture) {
  return sharp(picture).removeAlpha().resize(KEPT, KEPT, { fit: 'fill' }).raw().toBuffer();
}

export function colorDistance(first, second) {
  return sum(first, (value, index) => Math.abs(value - second[index])) / first.length;
}

export function hashDistance(first, second) {
  return first.filter((bit, index) => bit !== second[index]).length;
}

function sum(values, term) {
  return values.reduce((total, value, index) => total + term(value, index), 0);
}
