import Image from 'next/image';

import { Tooltip } from '@/components';
import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import moves from '@/modules/moves/move/components/data/Data.module.scss';
import styles from '@/modules/types/type/Type.module.scss';
import typesRelationData from '@/utils/types.json';

import type { IType } from '@/types';

type Props = {
  type?: IType;
};

type TypesRelation = {
  [key: string]: Record<string, number>;
};

export function Damage({ type }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const typesRelation: TypesRelation = typesRelationData;
  const name = type?.name || ``;
  const typeEffectiveness: Record<string, number> = typesRelation[name];

  const getTypeEffectiveness = (multiplier: number) => {
    return Object.entries(typeEffectiveness)
      .filter(([, value]) => value === multiplier)
      .map(([key]) => key);
  };

  const getTypeWeaknessess = (multiplier: number) => {
    const typeData: { key: string; value: number }[] = [];
    for (const [key, objValue] of Object.entries(typesRelation)) {
      const value = objValue[name];
      if (typeof value === `number`) {
        typeData.push({
          key,
          value,
        });
      }
    }
    return typeData
      .filter((type) => type.value === multiplier)
      .map((filteredType) => filteredType.key);
  };

  return (
    <>
      <section className={styles.section}>
        <table className={moves.table}>
          <tbody>
            <tr>
              <th>{t(`type.generation`)}</th>
              <td>
                {type &&
                  `${t(`common.generation`)} ${type.generation.name.split(`-`)[1].toUpperCase()}`}
              </td>
            </tr>
            <tr>
              <th>{t(`type.damageClass`)}</th>
              <td>
                <span className="capitalize">
                  {type?.move_damage_class?.name ?? `-`}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
        <table className={styles.table}>
          <tbody>
            <tr>
              <th>{t(`type.dealsTo`, { multiplier: `0×` })}</th>
              <td>
                <div>
                  {getTypeEffectiveness(0).map((type) => (
                    <Link
                      key={type}
                      data-tooltip-id="type-tooltip"
                      data-tooltip-content={names(`type`, type)}
                      href={{
                        pathname: `/type/[name]`,
                        query: { name: type },
                      }}
                    >
                      <Image
                        src={`/images/types/${type}.png`}
                        alt={names(`type`, type)}
                        width={32}
                        height={32}
                      />
                    </Link>
                  ))}
                </div>
              </td>
            </tr>
            <tr>
              <th>{t(`type.dealsTo`, { multiplier: `½×` })}</th>
              <td>
                <div>
                  {getTypeEffectiveness(0.5).map((type) => (
                    <Link
                      key={type}
                      data-tooltip-id="type-tooltip"
                      data-tooltip-content={names(`type`, type)}
                      href={{
                        pathname: `/type/[name]`,
                        query: { name: type },
                      }}
                    >
                      <Image
                        src={`/images/types/${type}.png`}
                        alt={names(`type`, type)}
                        width={32}
                        height={32}
                      />
                    </Link>
                  ))}
                </div>
              </td>
            </tr>
            <tr>
              <th>{t(`type.dealsTo`, { multiplier: `1×` })}</th>
              <td>
                <div>
                  {getTypeEffectiveness(1).map((type) => (
                    <Link
                      key={type}
                      data-tooltip-id="type-tooltip"
                      data-tooltip-content={names(`type`, type)}
                      href={{
                        pathname: `/type/[name]`,
                        query: { name: type },
                      }}
                    >
                      <Image
                        src={`/images/types/${type}.png`}
                        alt={names(`type`, type)}
                        width={32}
                        height={32}
                      />
                    </Link>
                  ))}
                </div>
              </td>
            </tr>
            <tr>
              <th>{t(`type.dealsTo`, { multiplier: `2×` })}</th>
              <td>
                <div>
                  {getTypeEffectiveness(2).map((type) => (
                    <Link
                      key={type}
                      data-tooltip-id="type-tooltip"
                      data-tooltip-content={names(`type`, type)}
                      href={{
                        pathname: `/type/[name]`,
                        query: { name: type },
                      }}
                    >
                      <Image
                        src={`/images/types/${type}.png`}
                        alt={names(`type`, type)}
                        width={32}
                        height={32}
                      />
                    </Link>
                  ))}
                </div>
              </td>
            </tr>
            <tr>
              <th>{t(`type.takesFrom`, { multiplier: `0×` })}</th>
              <td>
                <div>
                  {getTypeWeaknessess(0).map((type) => (
                    <Link
                      key={type}
                      data-tooltip-id="type-tooltip"
                      data-tooltip-content={names(`type`, type)}
                      href={{
                        pathname: `/type/[name]`,
                        query: { name: type },
                      }}
                    >
                      <Image
                        src={`/images/types/${type}.png`}
                        alt={names(`type`, type)}
                        width={32}
                        height={32}
                      />
                    </Link>
                  ))}
                </div>
              </td>
            </tr>
            <tr>
              <th>{t(`type.takesFrom`, { multiplier: `½×` })}</th>
              <td>
                <div>
                  {getTypeWeaknessess(0.5).map((type) => (
                    <Link
                      key={type}
                      data-tooltip-id="type-tooltip"
                      data-tooltip-content={names(`type`, type)}
                      href={{
                        pathname: `/type/[name]`,
                        query: { name: type },
                      }}
                    >
                      <Image
                        src={`/images/types/${type}.png`}
                        alt={names(`type`, type)}
                        width={32}
                        height={32}
                      />
                    </Link>
                  ))}
                </div>
              </td>
            </tr>
            <tr>
              <th>{t(`type.takesFrom`, { multiplier: `1×` })}</th>
              <td>
                <div>
                  {getTypeWeaknessess(1).map((type) => (
                    <Link
                      key={type}
                      data-tooltip-id="type-tooltip"
                      data-tooltip-content={names(`type`, type)}
                      href={{
                        pathname: `/type/[name]`,
                        query: { name: type },
                      }}
                    >
                      <Image
                        src={`/images/types/${type}.png`}
                        alt={names(`type`, type)}
                        width={32}
                        height={32}
                      />
                    </Link>
                  ))}
                </div>
              </td>
            </tr>
            <tr>
              <th>{t(`type.takesFrom`, { multiplier: `2×` })}</th>
              <td>
                <div>
                  {getTypeWeaknessess(2).map((type) => (
                    <Link
                      key={type}
                      data-tooltip-id="type-tooltip"
                      data-tooltip-content={names(`type`, type)}
                      href={{
                        pathname: `/type/[name]`,
                        query: { name: type },
                      }}
                    >
                      <Image
                        src={`/images/types/${type}.png`}
                        alt={names(`type`, type)}
                        width={32}
                        height={32}
                      />
                    </Link>
                  ))}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
      <Tooltip id="type-tooltip" />
    </>
  );
}
