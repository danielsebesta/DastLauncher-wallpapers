import sharp from 'sharp';
import { HEIGHT, WIDTH } from './wallpaper-rules.mjs';

export class Refusal extends Error {}

export async function runCommand(command) {
  try {
    await command(process.argv.slice(2));
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}

export async function refuseUnsuitable(picture) {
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
