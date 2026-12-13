import { FaChevronLeft } from '@meronex/icons/fa';
import Image from 'next/image';
import { useRouter } from 'next/router';

import { Button, Loader, errorToast } from '@/components';
import { Link } from '@/components/Link';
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

function ItemCard() {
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
        <Heading name={name} />
        <main className="mainBig">
          <h2 className="title">{removeDash(item?.name)}</h2>
          <h4 className="subtitle">{removeDash(item?.category.name)}</h4>
          <section className={styles.section}>
            <div>
              <div className={styles.effect}>
                <h3>Effect</h3>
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
              Back to Items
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
