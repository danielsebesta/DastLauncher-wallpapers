export const COLLECTIONS = [
  'space',
  'koson',
  'life',
  'still-life',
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
