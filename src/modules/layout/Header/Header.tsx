import { use } from 'react';

import { RiMoonClearLine, RiSunLine } from '@meronex/icons/ri';
import NextLink from 'next/link';
import { useRouter } from 'next/router';

import { GlobalSearch } from '@/components/GlobalSearch';
import { Link } from '@/components/Link';
import { ThemeContext } from '@/contexts';
import { useTranslation } from '@/i18n';

import { MobileNav } from '../Nav';
import styles from './Header.module.scss';

export function Header() {
  const { theme, setTheme } = use(ThemeContext);
  const { t, locale } = useTranslation();
  const router = useRouter();

  const themeHandler = () => {
    if (theme === `light`) {
      setTheme(`dark`);
    } else {
      setTheme(`light`);
    }
  };

  return (
    <header className={styles.header} id="header">
      <h1 className="h1">
        <Link href={`/`}>PokéRef</Link>
      </h1>
      <div className={styles.buttons}>
        <GlobalSearch />
        <NextLink
          className={styles.language}
          href={{ pathname: router.pathname, query: router.query }}
          locale={locale === `fr` ? `en` : `fr`}
          lang={locale === `fr` ? `en` : `fr`}
          aria-label={`${locale === `fr` ? `EN` : `FR`} – ${t(`header.languageLabel`)}`}
          prefetch={false}
        >
          {locale === `fr` ? `EN` : `FR`}
        </NextLink>
        <button
          className={styles.theme}
          onClick={themeHandler}
          aria-label={t(`header.switchTheme`)}
          data-testid="themeBtn"
        >
          {theme === `dark` ? (
            <RiSunLine data-testid="sun" />
          ) : (
            <RiMoonClearLine data-testid="moon" />
          )}
        </button>
        <MobileNav />
      </div>
    </header>
  );
}
