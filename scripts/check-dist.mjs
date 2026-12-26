import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { checkPages, checkSitemap, expectedPages, readPage } from './lib/check-pages.mjs';
import { checkDownloads, checkFontLicence } from './lib/check-published-files.mjs';
import { checkScripts } from './lib/check-scripts.mjs';
import { parseElements } from './lib/html.mjs';
import { listFiles } from './lib/list-files.mjs';
import { addressesInCss, referencesOf } from './lib/references.mjs';
import { createReport } from './lib/report.mjs';
import { problemWithReference } from './lib/resolve-reference.mjs';
import { addressOf } from './lib/site.mjs';
import { DARK } from './lib/wallpaper-rules.mjs';

const NOT_FOUND = '404.html';
const INDEPENDENT_OF_DEPTH = /^(\/|#|[a-z]+:)/i;

const root = resolve(process.argv[2] ?? join(import.meta.dirname, '..'));
const dist = join(root, 'dist');
const originals = join(root, 'wallpapers');
const report = createReport();
const files = await listFiles(dist);
const pictures = (await readdir(originals)).filter((file) => file.endsWith('.webp')).map((file) => file.slice(0, -5));
const slugs = pictures.filter((picture) => !picture.endsWith(DARK));
const sources = new Map(await Promise.all(slugs.map(async (slug) => [slug, await sourceOf(slug)])));
const sourceAddresses = new Set(Array.from(sources.values(), ({ url }) => url));

if (files.size === 0) report.add('dist', 'The folder is missing or empty; run npm run build first.');
else await checkSite();
report.finish(`The built site is valid: ${files.size} files, ${slugs.length} wallpapers.`);

async function checkSite() {
  const pages = await readExpectedPages();
  checkPages(pages, report);
  checkSources(pages);
  const sitemaps = (await readAll('.xml')).filter(({ file }) => /^sitemap-\d+\.xml$/.test(file));
  checkSitemap(sitemaps.map(({ text }) => text).join(''), pages, report);
  for (const page of pages) checkReferences(page.file, page.elements.flatMap(referencesOf));
  checkNotFoundPage(pages.find((page) => page.file === NOT_FOUND));
  for (const { file, text } of await readAll('.css')) {
    checkReferences(file, addressesInCss(text).map((address) => ({ kind: 'load', address })));
  }
  for (const { file, text } of await readAll('.svg')) checkReferences(file, parseElements(text).flatMap(referencesOf));
  checkScripts([...(await readAll('.js')), ...(await readAll('.mjs'))], pages, report);
  await checkDownloads({ dist, files, originals, pictures }, report);
  await checkFontLicence({ dist, files }, report);
}

async function readExpectedPages() {
  const published = await readAll('.html');
  const expected = expectedPages(slugs);
  for (const { file } of published.filter((page) => !expected.some(({ file }) => file === page.file))) {
    report.add(file, 'The page belongs to no expected page.');
  }
  return expected.flatMap((page) => {
    const text = published.find(({ file }) => file === page.file)?.text;
    if (text === undefined) report.add(page.file, 'The page is missing.');
    return text === undefined ? [] : [readPage(page, text)];
  });
}

async function sourceOf(slug) {
  return JSON.parse(await readFile(join(originals, `${slug}.json`), 'utf8')).source;
}

function checkSources(pages) {
  for (const { file, elements, section, slug } of pages) {
    if (section !== 'wallpapers' || !slug) continue;
    const linked = elements.flatMap(referencesOf).map(({ address }) => address).filter((address) => sourceAddresses.has(address));
    const expected = [sources.get(slug)?.url].filter(Boolean);
    if (linked.join() !== expected.join()) {
      report.add(file, `The page links to the sources [${linked.join(', ')}] instead of [${expected.join(', ')}].`);
    }
  }
}

function checkReferences(file, references) {
  const problems = references.map((reference) => problemWithReference(reference, addressOf(file), files, sourceAddresses));
  for (const problem of new Set(problems.filter(Boolean))) report.add(file, problem);
}

function checkNotFoundPage(page) {
  for (const { address } of page?.elements.flatMap(referencesOf) ?? []) {
    if (!INDEPENDENT_OF_DEPTH.test(address)) {
      report.add(NOT_FOUND, `The address "${address}" is relative, but this page is shown at any depth.`);
    }
  }
}

function readAll(extension) {
  const names = [...files].filter((file) => file.endsWith(extension));
  return Promise.all(names.map(async (file) => ({ file, text: await readFile(join(dist, file), 'utf8') })));
}
