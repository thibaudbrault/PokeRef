import { FaChevronLeft } from '@meronex/icons/fa';
import Image from 'next/image';
import { useRouter } from 'next/router';

import { Button, Loader, errorToast } from '@/components';
import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import {
  Cost,
  Description,
  Fling,
  Heading,
  Held,
  useFilterItem,
} from '@/modules/items/item';
import styles from '@/modules/items/item/Item.module.scss';
import { removeDash } from '@/utils';

import type { PrefetchedProps } from '@/server/prefetch';

function ItemCard({ displayName }: PrefetchedProps) {
  const { t } = useTranslation();
  const names = useNames();
  const router = useRouter();
  const name = router.query.name as string;

  const { isPending, isError, error, item, filterEffect } = useFilterItem(name);

  if (isError && error instanceof Error) {
    errorToast(error.message, `item`);
  }

  if (isPending) {
    return <Loader />;
  }

  if (item) {
    return (
      <>
        <Heading name={name} displayName={displayName} />
        <main className="mainBig">
          <h2 className="title">
            {displayName ?? names(`item`, item?.name ?? ``)}
          </h2>
          <h4 className="subtitle">{removeDash(item?.category.name)}</h4>
          <section className={styles.section}>
            <div>
              <div className={styles.effect}>
                <h3>{t(`item.effect`)}</h3>
                <p>{filterEffect?.effect}</p>
              </div>
              <Cost item={item} />
              <Held item={item} />
              <Fling item={item} />
            </div>
            <div className={styles.image}>
              {item && (
                <Image
                  src={item?.sprites?.default}
                  alt={item?.name}
                  width={96}
                  height={96}
                />
              )}
            </div>
          </section>
          <Description item={item} />
          <Button intent="back" size="fit" asChild>
            <Link href="/items">
              <FaChevronLeft />
              {t(`common.back`, { page: t(`nav.items`) })}
            </Link>
          </Button>
        </main>
      </>
    );
  }
}

export default ItemCard;

export { getDetailStaticPaths as getStaticPaths } from '@/server/prefetch';
export { getItemStaticProps as getStaticProps } from '@/server/prefetch';
