import Head from 'next/head';

import { LOCALES, useLocale, useTranslation } from '@/i18n';

const SITE_URL = `https://pokeref.app`;

type Props = {
  // The title of the page, without the site name
  title?: string;
  description?: string;
  // The path of the page in the default language, e.g. `/pokemon/pikachu`
  path: string;
};

// The URL of a page in a language: English has no prefix (/types),
// the other languages do (/fr/types)
const urlOf = (locale: string, path: string) => {
  const prefix = locale === `en` ? `` : `/${locale}`;
  return `${SITE_URL}${prefix}${path === `/` && prefix ? `` : path}`;
};

// The <head> of a page: title, description, Open Graph, and the links between
// its versions in every language (hreflang)
export function PageHead({ title, description, path }: Props) {
  const locale = useLocale();
  const { t } = useTranslation();
  const fullTitle = title
    ? `${title} | PokéRef`
    : `PokéRef | ${t(`meta.tagline`)}`;
  const desc = description ?? t(`meta.description`);
  const url = urlOf(locale, path);

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta
        property="og:locale"
        content={locale === `fr` ? `fr_FR` : `en_US`}
      />
      <link rel="canonical" href={url} />
      {LOCALES.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={urlOf(l, path)} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={urlOf(`en`, path)} />
    </Head>
  );
}
