import { readFile } from 'node:fs/promises';
import type { APIRoute, GetStaticPaths } from 'astro';
import { variantsOf, wallpapers } from '../../../lib/wallpapers';

export const getStaticPaths = (() =>
  wallpapers.flatMap(variantsOf).map(({ download, original }) => ({
    params: { file: download.slice(0, -'.webp'.length) },
    props: { original },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ original: URL }> = async ({ props }) => {
  const original = await readFile(props.original);
  return new Response(new Uint8Array(original), { headers: { 'Content-Type': 'image/webp' } });
};
