import { join, resolve } from 'node:path';
import { checkTranslations } from './lib/check-translations.mjs';
import { checkWallpapers } from './lib/check-wallpapers.mjs';
import { createReport } from './lib/report.mjs';

const root = resolve(process.argv[2] ?? join(import.meta.dirname, '..'));
const report = createReport();

const wallpaperCount = await checkWallpapers(root, report);
await checkTranslations(root, report);

report.finish(`Content is valid: ${wallpaperCount} wallpapers and all translations.`);
