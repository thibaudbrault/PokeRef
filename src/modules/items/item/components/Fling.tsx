import { useNames, useTranslation } from '@/i18n';

import type { IItem } from '@/types';

type Props = {
  item?: IItem;
};

export function Fling({ item }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  return (
    <>
      {item?.fling_effect && (
        <p className="fling">
          {t(`item.flingPower`, {
            item: names(`item`, item.name),
            move: names(`move`, `fling`),
            power: item.fling_power ?? 0,
          })}
          {item.fling_effect.name !== `berry-effect` &&
            item.fling_effect.name !== `herb-effect` &&
            ` ${t(`item.flingEffect`, {
              effect: item.fling_effect.name.replace(/-/g, ` `),
            })}`}
        </p>
      )}
    </>
  );
}
