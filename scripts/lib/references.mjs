const CSS_ADDRESS = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"\s]*))\s*\)|@import\s+(?:"([^"]*)"|'([^']*)')/gi;
const CANDIDATE = /([^\s,]\S*[^\s,])(?:\s+[\d.]+[wxh])*\s*(?:,|$)/g;
const LOADING_ATTRIBUTES = ['src', 'poster', 'data', 'action', 'formaction', 'background', 'ping'];
const CANDIDATE_LISTS = ['srcset', 'imagesrcset'];
const ADDRESS_METADATA = /^(og:(url|image|video|audio)(:url|:secure_url)?|twitter:(image|player))$/;
const ADDRESS_RELATIONS = ['canonical', 'alternate'];

export function referencesOf(element) {
  const { name, attributes, text } = element;
  const loads = LOADING_ATTRIBUTES.map((attribute) => attributes[attribute]).filter((address) => address !== undefined);
  const listed = CANDIDATE_LISTS.flatMap((attribute) => candidatesOf(attributes[attribute] ?? ''));
  const styled = addressesInCss(name === 'style' ? text : (attributes.style ?? ''));
  return [
    ...[...loads, ...listed, ...styled].map((address) => ({ kind: 'load', address })),
    ...targetsOf(name, attributes),
    ...metadataOf(name, attributes),
  ];
}

export function addressesInCss(css) {
  return Array.from(css.matchAll(CSS_ADDRESS), (match) => match.slice(1).find((address) => address !== undefined));
}

function targetsOf(name, attributes) {
  const address = attributes.href ?? attributes['xlink:href'];
  if (address === undefined) return [];
  if (name === 'a' || name === 'area') return [{ kind: 'link', address }];
  const relations = (attributes.rel ?? '').toLowerCase().split(/\s+/);
  const isPageAddress = name === 'link' && ADDRESS_RELATIONS.some((relation) => relations.includes(relation));
  return [{ kind: isPageAddress ? 'address' : 'load', address }];
}

function metadataOf(name, attributes) {
  if (name !== 'meta') return [];
  if (ADDRESS_METADATA.test(attributes.property ?? attributes.name)) {
    return [{ kind: 'address', address: attributes.content ?? '' }];
  }
  const refresh = /url\s*=\s*['"]?([^'"]+)/i.exec(attributes['http-equiv'] ? attributes.content : '');
  return refresh ? [{ kind: 'load', address: refresh[1] }] : [];
}

function candidatesOf(list) {
  return Array.from(list.matchAll(CANDIDATE), ([, address]) => address);
}
