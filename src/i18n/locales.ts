// The languages of the site. English is the default one (no URL prefix).
export const LOCALES = [`en`, `fr`] as const;
export type Locale = (typeof LOCALES)[number];

export const isLocale = (language: string): language is Locale =>
  (LOCALES as readonly string[]).includes(language);

type Localized = { language: { name: string } };

// The entry in the given language, or else the English one
export const pickLocalized = <T extends Localized>(
  entries: T[] | undefined,
  locale: string,
  filter: (entry: T) => boolean = () => true,
): T | undefined =>
  entries?.find((e) => e.language.name === locale && filter(e)) ??
  entries?.find((e) => e.language.name === `en` && filter(e));

// The entries in the given language, or else the English ones
export const localizedEntries = <T extends Localized>(
  entries: T[] | undefined,
  locale: string,
): T[] => {
  const inLocale = entries?.filter((e) => e.language.name === locale) ?? [];
  return inLocale.length > 0
    ? inLocale
    : (entries?.filter((e) => e.language.name === `en`) ?? []);
};
