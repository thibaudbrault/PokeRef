import { useMemo } from 'react';

import { type ColumnDef } from '@tanstack/react-table';

import { Link } from '@/components/Link';
import { useTableParams } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';
import styles from '@/modules/types/type/Type.module.scss';

import type { IMove, IType } from '@/types';

type Props = {
  type?: IType;
  moves?: IMove[];
};

export function Moves({ type, moves }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const data = useMemo(() => (moves ? moves : []), [moves]);

  const columns = useMemo<ColumnDef<IMove>[]>(
    () => [
      {
        accessorKey: `name`,
        id: `sort`,
        header: t(`table.name`),
        cell: (info) => (
          <td className={styles.name}>
            <Link
              href={{
                pathname: `/move/[name]`,
                query: { name: info.getValue<string>() },
              }}
            >
              {names(`move`, info.getValue<string>())}
            </Link>
          </td>
        ),
      },
      {
        accessorKey: `damage_class.name`,
        id: `category`,
        header: t(`table.category`),
        cell: (info) => (
          <td className={styles.data}>{info.getValue<string>()}</td>
        ),
      },
      {
        accessorKey: `power`,
        id: `power`,
        header: t(`table.power`),
        cell: (info) => (
          <td className={styles.data}>{info.getValue<string>() || `-`}</td>
        ),
      },
      {
        accessorKey: `pp`,
        id: `pp`,
        header: t(`table.pp`),
        cell: (info) => (
          <td className={styles.data}>{info.getValue<string>()}</td>
        ),
      },
      {
        accessorKey: `accuracy`,
        id: `accuracy`,
        header: t(`table.accuracy`),
        cell: (info) => (
          <td className={styles.data}>{info.getValue<string>() || `-`}</td>
        ),
      },
      {
        accessorKey: `meta.ailment.name`,
        id: `status`,
        header: t(`table.status`),
        cell: (info) => (
          <td className={styles.data}>
            {info.getValue<string>() !== `none` || !info.getValue<string>()
              ? info.getValue<string>()
              : `-`}
          </td>
        ),
      },
    ],
    [t, names],
  );

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
  );

  return (
    <section className="section">
      <h3 className="h3">{t(`table.moves`)}</h3>
      <div className={styles.container}>
        <h4 className={styles.subtitle}>
          {t(`type.moveCount`, {
            count: data.length,
            type: names(`type`, type?.name ?? ``),
          })}
        </h4>
      </div>
      <div
        className="tableContainer"
        ref={tableContainerRef}
        // The table can scroll sideways: it must be reachable with the keyboard
        tabIndex={0}
        role="region"
        aria-label={t(`table.moves`)}
      >
        {data.length > 0 && (
          <table className="fullWidthTable">
            {tableHeader()}
            {tableBody()}
          </table>
        )}
      </div>
      {type?.name !== `fairy` && (
        <p className={styles.comment}>
          {t(`type.beforeGen4`, {
            type: names(`type`, type?.name ?? ``),
            category: type?.move_damage_class?.name ?? ``,
          })}
        </p>
      )}
    </section>
  );
}
