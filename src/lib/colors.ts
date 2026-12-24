export const COLORS = ['red', 'pink', 'orange', 'green', 'violet', 'white'] as const;

export type Color = (typeof COLORS)[number];
