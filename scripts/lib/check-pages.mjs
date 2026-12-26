import { LOCALES } from '../../src/lib/locales.mjs';
import { decodeCharacters, parseElements } from './html.mjs';
import { addressOf } from './site.mjs';

const DEFAULT_LANGUAGE = 'x-default';
const NOT_FOUND = '404.html';
const HOME = 'index.html';

export function expectedPages(slugs) {
  const localized = LOCALES.flatMap(({ path, lang, dir }) => [
    { file: `${path}/index.html`, section: 'launcher', slug: '', lang, dir, social: true },
    { file: `wallpapers/${path}/index.html`, section: 'wallpapers', slug: '', lang, dir, social: true },
    ...slugs.map((slug) => ({
      file: `wallpapers/${path}/${slug}/index.html`,
      section: 'wallpapers',
      slug,
      lang,
      dir,
      social: true,
    })),
  ]);
  return [
    { file: HOME, section: 'launcher', slug: '', lang: 'en', dir: 'ltr', social: false },
    { file: 'wallpapers/index.html', section: 'wallpapers', slug: '', lang: 'en', dir: 'ltr', social: false },
    { file: NOT_FOUND, section: 'launcher', slug: '', lang: 'en', dir: 'ltr', social: false },
    ...localized,
  ];
}

export function readPage(expected, html) {
  const elements = parseElements(html);
  const all = (name) => elements.filter((element) => element.name === name).map((element) => element.attributes);
  const links = all('link');
  return {
    ...expected,
    elements,
    root: all('html')[0] ?? {},
    title: decodeCharacters(elements.find((element) => element.name === 'title')?.text ?? '').trim(),
    description: (all('meta').find((meta) => meta.name === 'description')?.content ?? '').trim(),
    images: all('img'),
    shared: all('meta').filter((meta) => meta.property === 'og:image').length,
    canonicals: links.filter((link) => link.rel === 'canonical').map((link) => link.href),
    alternates: links
      .filter((link) => link.rel === 'alternate' && link.hreflang)
      .map((link) => [link.hreflang, link.href]),
  };
}

export function checkPages(pages, report) {
  for (const page of pages) {
    const add = (sentence) => report.add(page.file, sentence);
    checkLanguage(page, add);
    checkImages(page, add);
    if (page.social && page.shared !== 1) add(`The page has ${page.shared} og:image tags instead of one.`);
    if (page.file !== NOT_FOUND) checkAddresses(page, pages, add);
  }
  checkUnique(pages, 'title', report);
  checkUnique(pages, 'description', report);
}

export function checkSitemap(text, pages, report) {
  const listed = new Set(Array.from(text.matchAll(/<loc>([^<]*)<\/loc>/g), ([, address]) => address));
  for (const { file } of pages.filter((page) => page.file !== NOT_FOUND)) {
    if (!listed.delete(addressOf(file))) report.add(file, 'The page is missing in the sitemap.');
  }
  for (const address of listed) report.add('sitemap', `The address "${address}" belongs to no page.`);
}

function checkLanguage({ root, lang, dir }, add) {
  if (root.lang !== lang) add(`The html element has lang="${root.lang ?? ''}" instead of "${lang}".`);
  if ((root.dir ?? 'ltr') !== dir) add(`The html element has dir="${root.dir ?? ''}" instead of "${dir}".`);
}

function checkImages({ images }, add) {
  for (const { src, alt, width, height } of images) {
    if (alt === undefined) add(`The image "${src}" has no alt attribute.`);
    if (!(Number(width) > 0 && Number(height) > 0)) add(`The image "${src}" has no width and height.`);
  }
}

function checkAddresses({ file, section, slug, canonicals, alternates }, pages, add) {
  const own = addressOf(file);
  if (canonicals.length !== 1 || canonicals[0] !== own) {
    add(`The canonical address is "${canonicals.join('", "')}" instead of "${own}".`);
  }
  const listed = Object.fromEntries(alternates);
  if (alternates.length !== Object.keys(listed).length) add('A language is listed twice in the hreflang links.');
  for (const { path, lang } of LOCALES) {
    const expected = addressOf(alternateFile(path, section, slug));
    if (listed[lang] === undefined) add(`The hreflang link for "${lang}" is missing.`);
    else if (listed[lang] !== expected) {
      add(`The hreflang link for "${lang}" is "${listed[lang]}" instead of "${expected}".`);
    }
  }
  for (const language of Object.keys(listed).filter((language) => !isKnownLanguage(language))) {
    add(`The hreflang link for "${language}" belongs to no language of the site.`);
  }
  const fallback = pages.find((page) => addressOf(page.file) === listed[DEFAULT_LANGUAGE]);
  if (!fallback) add(`The hreflang link for "${DEFAULT_LANGUAGE}" is missing or leads to no page.`);
  else if (describe(fallback.alternates) !== describe(alternates)) {
    add(`The hreflang link for "${DEFAULT_LANGUAGE}" leads to ${fallback.file}, which lists other versions.`);
  }
}

function alternateFile(path, section, slug) {
  const prefix = section === 'wallpapers' ? 'wallpapers/' : '';
  const detail = slug ? `${slug}/` : '';
  return `${prefix}${path}/${detail}index.html`;
}

function checkUnique(pages, field, report) {
  const seen = new Map();
  for (const page of pages) {
    const value = page[field];
    const key = `${page.lang} ${value}`;
    if (!value) report.add(page.file, `The page has no ${field}.`);
    else if (seen.has(key)) report.add(page.file, `The ${field} "${value}" is the same as in ${seen.get(key)}.`);
    else seen.set(key, page.file);
  }
}

const isKnownLanguage = (language) =>
  language === DEFAULT_LANGUAGE || LOCALES.some((locale) => locale.lang === language);
const describe = (alternates) => alternates.map((pair) => pair.join(' ')).toSorted().join('\n');
