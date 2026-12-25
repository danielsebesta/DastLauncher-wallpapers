export const GENERATED = 'nano-banana-3';

export interface Archive {
  text: string;
  url: string;
  rights?: string;
}

export type Source = typeof GENERATED | Archive;
