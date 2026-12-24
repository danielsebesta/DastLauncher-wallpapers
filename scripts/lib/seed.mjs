import { registerHooks } from 'node:module';
import sharp from 'sharp';

const ANDROID_SAMPLE_AREA = 112 * 112;
const ANDROID_COLOR_COUNT = 128;

registerHooks({
  resolve(specifier, context, next) {
    const lacksExtension =
      context.parentURL?.includes('/material-color-utilities/') && /^\.(?!.*\.js$)/.test(specifier);
    return next(lacksExtension ? `${specifier}.js` : specifier, context);
  },
});

const { QuantizerCelebi, Score, argbFromRgb, hexFromArgb } = await import(
  '@material/material-color-utilities'
);

export async function seedOf(picture) {
  const pixels = await androidSample(picture);
  const populations = withRepeatableStart(() => QuantizerCelebi.quantize(pixels, ANDROID_COLOR_COUNT));
  return hexFromArgb(Score.score(populations)[0]);
}

async function androidSample(picture) {
  const { data, info } = await sharp(picture, { ignoreIcc: true })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const scale = Math.min(1, Math.sqrt(ANDROID_SAMPLE_AREA / (info.width * info.height)));
  const columns = Math.trunc(info.width * scale);
  const rows = Math.trunc(info.height * scale);
  const nearest = (index, count, size) => Math.floor(((index + 0.5) * size) / count);
  return Array.from({ length: rows * columns }, (_, index) => {
    const x = nearest(index % columns, columns, info.width);
    const y = nearest(Math.floor(index / columns), rows, info.height);
    const offset = (y * info.width + x) * info.channels;
    return argbFromRgb(data[offset], data[offset + 1], data[offset + 2]);
  });
}

function withRepeatableStart(quantize) {
  const random = Math.random;
  Math.random = () => 0;
  try {
    return quantize();
  } finally {
    Math.random = random;
  }
}
