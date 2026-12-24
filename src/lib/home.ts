import type { IconName } from './icons';
import type { Locale } from './locale';
import type { Translator } from './strings';

const SHOWN_AT = new Date(Date.UTC(2026, 4, 12, 10, 8));

const LETTERS: Record<string, string> = {
  Latn: 'ABCDFGKMNPSTVWY',
  Cyrl: 'АБВГДЗКМНПРСТФШ',
  Arab: 'ابتجحخدرسعفقكمن',
  Hebr: 'אבגדהוזחטימנספש',
};

const APPS = ['phone', 'messages', 'camera', 'calendar', 'music', 'maps'] as const satisfies IconName[];

const initialOf = (name: string, locale: Locale) =>
  [...name.toLocaleUpperCase(locale.lang)][0]?.normalize('NFC') ?? '';

export function homeScreen(locale: Locale, strings: Translator) {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale.lang, { ...options, timeZone: 'UTC' });
  const apps = APPS.map((icon) => ({ icon, name: strings.text(`mock.${icon}`) }));
  const script = new Intl.Locale(locale.lang).maximize().script ?? 'Latn';
  const letters = new Set([
    ...(LETTERS[script] ?? LETTERS['Latn']!),
    ...apps.map(({ name }) => initialOf(name, locale)),
  ]);

  return {
    apps,
    time: format({ hour: 'numeric', minute: '2-digit' }).formatToParts(SHOWN_AT),
    date: format({ weekday: 'short', day: 'numeric', month: 'short' }).format(SHOWN_AT),
    letters: [...letters].sort(new Intl.Collator(locale.lang).compare),
  };
}
