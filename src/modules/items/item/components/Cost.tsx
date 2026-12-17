import { useTranslation } from '@/i18n';
import styles from '@/modules/items/item/Item.module.scss';

import type { IItem } from '@/types';

type Props = {
  item?: IItem;
};

export function Cost({ item }: Props) {
  const { t } = useTranslation();
  return (
    <>
      {item?.cost !== 0 && (
        <p className={styles.cost}>
          <span>{t(`item.cost`)}</span>
          {` `}
          {t(`item.price`, { cost: item?.cost ?? 0 })}
        </p>
      )}
    </>
  );
}
