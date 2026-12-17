import { useCallback } from 'react';

import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useRouter } from 'next/router';

import { en, type Messages } from './en';
import { fr } from './fr';
import { isLocale, type Locale } from './locales';

import type { NameResource, Names } from '@/server/names';

export {
  LOCALES,
  isLocale,
  localizedEntries,
  pickLocalized,
  type Locale,
} from './locales';

export { en };

const messages: Record<Locale, Messages> = { en, fr };

export type MessageKey = keyof Messages;

export const useLocale = (): Locale => {
  const { locale } = useRouter();
  return locale && isLocale(locale) ? locale : `en`;
};

// The texts of the interface in the current language.
// t(`pokedex.count`, { count: 3 }) replaces {count} in the message.
export const useTranslation = () => {
  const locale = useLocale();
  // Stable for a language, so it can be a hook dependency
  const t = useCallback(
    (key: MessageKey, values: Record<string, string | number> = {}) =>
      Object.entries(values).reduce(
        (message, [name, value]) =>
          message.replaceAll(`{${name}}`, String(value)),
        messages[locale][key] ?? messages.en[key],
      ),
    [locale],
  );
  return { t, locale };
};

// `mr-mime` -> `mr mime`. The English pages capitalize the names with CSS.
const fromSlug = (slug: string) => slug.replace(/-/g, ` `);

// The names of the Pokémon, moves, abilities... in the current language.
// English uses the slugs; the other languages load their names once (from
// /api/names/[lang]) and fall back to the slug while they load.
const useNameData = (locale: Locale) =>
  useQuery({
    queryKey: [`names`, locale],
    queryFn: async () => (await axios.get<Names>(`/api/names/${locale}`)).data,
    enabled: locale !== `en`,
  }).data;

export const useNames = () => {
  const locale = useLocale();
  const data = useNameData(locale);
  // Stable while the names do not change, so it can be a hook dependency
  return useCallback(
    (resource: NameResource, slug: string) => {
      const name = data?.[resource]?.[slug];
      if (name) {
        return name;
      }
      const text = fromSlug(slug);
      // Other languages do not capitalize the names with CSS
      return locale === `en`
        ? text
        : text.charAt(0).toUpperCase() + text.slice(1);
    },
    [data, locale],
  );
};

export type { Messages };

// The name of a game in the current language (`Red`, `Rouge`...)
export const useGameLabel = () => {
  const locale = useLocale();
  const data = useNameData(locale);
  return useCallback(
    (game: { name: string; label: string }) =>
      (locale !== `en` && data?.version?.[game.name]) || game.label,
    [data, locale],
  );
};
