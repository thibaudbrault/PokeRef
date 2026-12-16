import { Link } from '@/components/Link';

import { navArray } from './helpers';
import styles from './Nav.module.scss';

export function Nav() {
  return (
    <nav className={styles.nav}>
      <ul className={styles.list}>
        {navArray.map((nav) => (
          <li key={nav.href}>
            <Link href={nav.href}>{nav.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
