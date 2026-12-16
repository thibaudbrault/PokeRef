import { useState } from 'react';

import { FiMenu } from '@meronex/icons/fi';
import { Drawer } from 'vaul';

import { Link } from '@/components/Link';
import { useTranslation } from '@/i18n';

import { navArray } from './helpers';
import styles from './Nav.module.scss';

export const MobileNav = () => {
  const [open, setOpen] = useState<boolean>(false);
  const { t } = useTranslation();

  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <Drawer.Trigger asChild>
        <button className={styles.burger} aria-label={t(`nav.openMenu`)}>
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
                    {t(nav.label)}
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
