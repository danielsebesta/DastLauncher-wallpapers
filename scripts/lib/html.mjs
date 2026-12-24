const TAG = /<!--[\s\S]*?-->|<([a-z][^\s/>]*)((?:[^"'>]|"[^"]*"|'[^']*')*)>/gi;
const ATTRIBUTE = /([^\s=/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
const ELEMENTS_WITH_RAW_TEXT = ['script', 'style', 'title', 'textarea'];
const NAMED_CHARACTERS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };

export function parseElements(html) {
  const elements = [];
  const tags = new RegExp(TAG);
  for (let match = tags.exec(html); match; match = tags.exec(html)) {
    if (!match[1]) continue;
    const name = match[1].toLowerCase();
    const element = { name, attributes: parseAttributes(match[2]), text: '' };
    if (ELEMENTS_WITH_RAW_TEXT.includes(name)) {
      const end = html.slice(tags.lastIndex).search(new RegExp(`</${name}`, 'i'));
      element.text = html.slice(tags.lastIndex, end < 0 ? undefined : tags.lastIndex + end);
      tags.lastIndex += element.text.length;
    }
    elements.push(element);
  }
  return elements;
}

function parseAttributes(source) {
  return Object.fromEntries(
    Array.from(source.matchAll(ATTRIBUTE), ([, name, double, single, bare]) => [
      name.toLowerCase(),
      decodeCharacters(double ?? single ?? bare ?? ''),
    ]),
  );
}

export function decodeCharacters(text) {
  return text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (whole, hex, decimal, name) => {
    if (hex) return String.fromCodePoint(Number.parseInt(hex, 16));
    if (decimal) return String.fromCodePoint(Number(decimal));
    return NAMED_CHARACTERS[name] ?? whole;
  });
}
