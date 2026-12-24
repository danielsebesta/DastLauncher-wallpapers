import english from '../i18n/en.json';
import type { Locale } from './locale';

type Strings = typeof english;
export type StringKey = Exclude<keyof Strings, 'count'>;

const translations = import.meta.glob<Partial<Strings>>('/src/i18n/*.json', {
  eager: true,
  import: 'default',
});

export function stringsFor(locale: Locale) {
  const translated = translations[`/src/i18n/${locale.path}.json`];
  const strings: Strings = { ...english, ...translated };
  const plural = new Intl.PluralRules(translated?.count ? locale.lang : 'en');
  const number = new Intl.NumberFormat(locale.lang);

  return {
    text: (key: StringKey) => strings[key],
    named: (key: StringKey, name: string) => strings[key].replace('{name}', name),
    count(n: number) {
      const forms: Partial<Record<Intl.LDMLPluralRule, string>> = strings.count;
      const form = forms[plural.select(n)] ?? strings.count.other;
      return form.replace('{n}', number.format(n));
    },
  };
}

export type Translator = ReturnType<typeof stringsFor>;
