import { useState } from 'react';

import { FiMenu } from '@meronex/icons/fi';
import { Drawer } from 'vaul';

import { Link } from '@/components/Link';

import { navArray } from './helpers';
import styles from './Nav.module.scss';

export const MobileNav = () => {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <Drawer.Trigger asChild>
        <button className={styles.burger} aria-label="Open menu">
          <FiMenu />
        </button>
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="DrawerOverlay" />
        <Drawer.Content className="DrawerContent">
          <div className="DrawerHandle" />
          <nav className={styles.mobileNav}>
            <ul className={styles.mobileList}>
              {navArray.map((nav) => (
                <li key={nav.href}>
                  <Link href={nav.href} onClick={() => setOpen(false)}>
                    {nav.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
