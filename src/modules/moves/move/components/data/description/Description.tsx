import Image from 'next/image';

import { Link } from '@/components/Link';
import { en, useNames, useTranslation, type MessageKey } from '@/i18n';

import styles from '../Data.module.scss';

import type { IMachine, IMove } from '@/types';

type Props = {
  move: IMove;
  version: string;
  machine?: IMachine[];
};

export function Description({ move, version, machine }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  // A translated text, or the name itself when there is no translation
  const translated = (key: string, name: string) =>
    key in en ? t(key as MessageKey) : name;
  // Calculate the max number of pp for a move
  const maxPp = move.pp * 1.6;

  return (
    <table className={styles.table}>
      <tbody>
        <tr>
          <th>{t(`move.type`)}</th>
          <td className={styles.type}>
            <div className="type" id={move?.type?.name}>
              <Link
                href={{
                  pathname: `/type/[name]`,
                  query: { name: move?.type?.name },
                }}
                key={move?.type?.name}
              >
                <Image
                  src={`/images/types/${move?.type?.name}.png`}
                  alt={move?.type?.name}
                  width={20}
                  height={20}
                />
                <span>{names(`type`, move.type.name)}</span>
              </Link>
            </div>
          </td>
        </tr>
        <tr>
          <th>{t(`move.category`)}</th>
          <td className={styles.category} id={move.damage_class.name}>
            <div>
              <Image
                src={`/images/status/move-${move.damage_class.name}.png`}
                alt={move.damage_class.name}
                width={35}
                height={35}
              />
              <span>
                {translated(
                  `damageClass.${move.damage_class.name}`,
                  move.damage_class.name,
                )}
              </span>
            </div>
          </td>
        </tr>
        {machine?.map(
          (ma) =>
            ma.version_group.name === version && (
              <tr key={ma.move.name}>
                <th>{t(`move.machine`)}</th>
                <td>
                  <span>{ma.item.name.toUpperCase()}</span>
                </td>
              </tr>
            ),
        )}
        <tr>
          <th>{t(`move.power`)}</th>
          <td>{move.power !== null ? move.power : `-`}</td>
        </tr>
        <tr>
          <th>{t(`move.pp`)}</th>
          <td>
            {move.pp} <small className="small">(max. {maxPp})</small>
          </td>
        </tr>
        <tr>
          <th>{t(`move.accuracy`)}</th>
          <td>{move.accuracy !== null ? move.accuracy : `-`}</td>
        </tr>
        <tr>
          <th>{t(`move.status`)}</th>
          <td>
            {move.meta.ailment.name === `none`
              ? `-`
              : translated(
                  `ailment.${move.meta.ailment.name}`,
                  move.meta.ailment.name,
                )}
          </td>
        </tr>
        <tr>
          <th>{t(`move.priority`)}</th>
          <td>{move.priority}</td>
        </tr>
      </tbody>
    </table>
  );
}
