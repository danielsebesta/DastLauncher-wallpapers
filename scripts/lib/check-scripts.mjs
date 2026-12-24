import { Script } from 'node:vm';

const MAX_BYTES = 3000;
const JAVASCRIPT_TYPE = /^$|^module$|javascript$/i;
const FOREIGN_ADDRESS = /["'`]((?:(?:https?|wss?):)?\/\/[^"'`\s$]+)/gi;

export function checkScripts(scriptFiles, pages, report) {
  const places = new Map(scriptFiles.map(({ file, text }) => [text, file]));
  for (const page of pages) {
    for (const script of inlineScriptsOf(page)) if (!places.has(script)) places.set(script, page.file);
  }
  for (const [script, file] of places) {
    const mistake = syntaxErrorIn(script);
    if (mistake) report.add(file, `A script cannot run: ${mistake}.`);
    for (const [, address] of script.matchAll(FOREIGN_ADDRESS)) {
      report.add(file, `A script contains the address "${address}" of another origin.`);
    }
  }
  const total = [...places.keys()].reduce((bytes, script) => bytes + Buffer.byteLength(script), 0);
  if (total >= MAX_BYTES) {
    report.add('dist', `All scripts together have ${total} bytes; they must stay under ${MAX_BYTES}.`);
  }
}

function syntaxErrorIn(script) {
  try {
    new Script(script);
    return undefined;
  } catch (error) {
    return error.message;
  }
}

function inlineScriptsOf({ elements }) {
  return elements.flatMap(({ name, attributes, text }) => {
    const isInlineScript = name === 'script' && text.trim() !== '' && JAVASCRIPT_TYPE.test(attributes.type ?? '');
    const handlers = Object.keys(attributes).filter((attribute) => attribute.startsWith('on'));
    return [...(isInlineScript ? [text] : []), ...handlers.map((handler) => attributes[handler])];
  });
}
