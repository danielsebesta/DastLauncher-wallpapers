import { readFile } from 'node:fs/promises';
import type { APIRoute, GetStaticPaths } from 'astro';
import { originalFile, wallpapers } from '../../lib/wallpapers';

export const getStaticPaths = (() =>
  wallpapers.map(({ slug }) => ({ params: { slug } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const original = await readFile(originalFile(params['slug']!));
  return new Response(new Uint8Array(original), { headers: { 'Content-Type': 'image/webp' } });
};
