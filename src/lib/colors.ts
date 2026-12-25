export const COLORS = ['red', 'pink', 'orange', 'yellow', 'green', 'blue', 'violet', 'white'] as const;

export type Color = (typeof COLORS)[number];
