export const COLLECTIONS = ['life', 'plants'] as const;

export type Collection = (typeof COLLECTIONS)[number];
