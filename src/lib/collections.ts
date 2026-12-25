export const COLLECTIONS = [
  'space',
  'koson',
  'mushrooms',
  'mars',
  'life',
  'still-life',
  'meanders',
  'ocean',
  'minerals',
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
