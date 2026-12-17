import { Link } from '@/components/Link';
import { useTranslation } from '@/i18n';

import { navArray } from './helpers';
import styles from './Nav.module.scss';

export function Nav() {
  const { t } = useTranslation();
  return (
    <nav className={styles.nav}>
      <ul className={styles.list}>
        {navArray.map((nav) => (
          <li key={nav.href}>
            <Link href={nav.href}>{t(nav.label)}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
