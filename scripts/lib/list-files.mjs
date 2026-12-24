import { readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

export async function listFiles(folder) {
  try {
    const entries = await readdir(folder, { recursive: true, withFileTypes: true });
    const paths = entries.filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));
    return new Set(paths.map((path) => relative(folder, path).split(sep).join('/')));
  } catch {
    return new Set();
  }
}
