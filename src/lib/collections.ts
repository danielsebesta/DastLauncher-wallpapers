export const COLLECTIONS = [
  'space',
  'koson',
  'waves',
  'mushrooms',
  'mars',
  'life',
  'still-life',
  'meanders',
  'ocean',
  'minerals',
  'hammershoi',
  'cyanotypes',
  'plants',
  'ukiyo-e',
  'birds',
  'earth',
  'butterflies',
  'snowflakes',
  'star-maps',
  'patterns',
] as const;

export type Collection = (typeof COLLECTIONS)[number];
