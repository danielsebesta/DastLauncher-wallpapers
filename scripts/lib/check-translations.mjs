import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { LOCALES } from '../../src/lib/locales.mjs';
import { isObject, parseObject } from './json.mjs';

const FOLDER = 'src/i18n';
const REFERENCE = 'en.json';
const PLACEHOLDER = /\{\w+\}/g;
const SAMPLE_COUNTS = Array.from({ length: 201 }, (_, count) => count);

export async function checkTranslations(root, report) {
  const folder = join(root, FOLDER);
  const files = await readdir(folder);
  const expected = LOCALES.map((locale) => ({ ...locale, file: `${locale.path}.json` }));
  const add = (file, sentence) => report.add(`${FOLDER}/${file}`, sentence);

  for (const file of files.filter((name) => !expected.some((locale) => locale.file === name))) {
    add(file, 'No language in src/lib/locales.mjs uses this file.');
  }
  const strings = {};
  for (const { file } of expected) {
    if (!files.includes(file)) {
      add(file, 'The translation file is missing.');
      continue;
    }
    strings[file] = parseObject(await readFile(join(folder, file), 'utf8'));
    if (!strings[file]) add(file, 'The file is not a valid JSON object.');
  }
  const reference = strings[REFERENCE];
  if (!reference) return;
  for (const { file, lang } of expected.filter((locale) => strings[locale.file])) {
    compareWithReference(strings[file], reference, lang, (sentence) => add(file, sentence));
  }
}

function compareWithReference(strings, reference, language, add) {
  for (const key of Object.keys(strings).filter((key) => !(key in reference))) {
    add(`The key "${key}" does not exist in ${REFERENCE}.`);
  }
  for (const [key, original] of Object.entries(reference)) {
    if (!(key in strings)) add(`The key "${key}" is missing.`);
    else if (isObject(original)) checkPlural(key, strings[key], original.other, language, add);
    else checkText(`"${key}"`, strings[key], placeholdersOf(original), add);
  }
}

function checkPlural(key, forms, original, language, add) {
  if (!isObject(forms)) {
    add(`"${key}" must be an object with one text for each plural category.`);
    return;
  }
  const rules = new Intl.PluralRules(language);
  const categories = rules.resolvedOptions().pluralCategories;
  for (const category of Object.keys(forms).filter((name) => !categories.includes(name))) {
    add(`"${key}" has the plural category "${category}", which this language does not use.`);
  }
  for (const category of categories) {
    if (!(category in forms)) {
      add(`"${key}" lacks the plural category "${category}".`);
      continue;
    }
    const mayOmitNumber = SAMPLE_COUNTS.filter((count) => rules.select(count) === category).length === 1;
    const omitsNumber = mayOmitNumber && placeholdersOf(forms[category]).length === 0;
    checkText(`"${key}.${category}"`, forms[category], omitsNumber ? [] : placeholdersOf(original), add);
  }
}

function checkText(label, text, placeholders, add) {
  if (typeof text !== 'string' || text.trim() === '') {
    add(`${label} is empty or is not text.`);
    return;
  }
  const found = placeholdersOf(text);
  if (found.join() !== placeholders.join()) {
    add(`${label} has the placeholders [${found.join(', ')}] instead of [${placeholders.join(', ')}].`);
  }
}

function placeholdersOf(text) {
  return (String(text).match(PLACEHOLDER) ?? []).toSorted();
}
