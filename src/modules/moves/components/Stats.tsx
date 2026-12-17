import { useMemo } from 'react';

import { type ColumnDef } from '@tanstack/react-table';

import { Link } from '@/components/Link';
import { useTableParams } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';

import styles from '../Moves.module.scss';

import type { IMoveStatAffect, INature, IStat } from '@/types';

type Props = {
  stats?: IStat[];
};

export function Stats({ stats }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const data = useMemo(() => stats?.filter((s) => s.name !== `hp`), [stats]);

  const columns = useMemo<ColumnDef<IStat>[]>(
    () => [
      {
        header: t(`table.stats`),
        columns: [
          {
            accessorKey: `name`,
            id: `sort`,
            cell: (info) => (
              <td className="tBold">
                {names(`stat`, info.getValue<string>())}
              </td>
            ),
          },
        ],
      },
      {
        header: t(`table.moves`),
        columns: [
          {
            accessorKey: `affecting_moves.increase`,
            header: t(`table.increase`),
            cell: (info) => (
              <td className={styles.stats}>
                {info.getValue<IMoveStatAffect[]>().map((i) => (
                  <Link
                    key={i.move.name}
                    href={{
                      pathname: `/move/[name]`,
                      query: { name: i.move.name },
                    }}
                  >
                    <p>
                      {names(`move`, i.move.name)} +{i.change}
                    </p>
                  </Link>
                ))}
              </td>
            ),
          },
          {
            accessorKey: `affecting_moves.decrease`,
            header: t(`table.decrease`),
            cell: (info) => (
              <td className={styles.stats}>
                {info.getValue<IMoveStatAffect[]>().map((i) => (
                  <Link
                    key={i.move.name}
                    href={{
                      pathname: `/move/[name]`,
                      query: { name: i.move.name },
                    }}
                  >
                    <p>
                      {names(`move`, i.move.name)} {i.change}
                    </p>
                  </Link>
                ))}
              </td>
            ),
          },
        ],
      },
      {
        header: t(`table.natures`),
        columns: [
          {
            accessorKey: `affecting_natures.increase`,
            header: t(`table.increase`),
            cell: (info) => (
              <td className="tCapitalize">
                {info.getValue<INature[]>().map((i) => (
                  <p key={i.name}>{i.name}</p>
                ))}
              </td>
            ),
          },
          {
            accessorKey: `affecting_natures.decrease`,
            header: t(`table.decrease`),
            cell: (info) => (
              <td className="tCapitalize">
                {info.getValue<INature[]>().map((i) => (
                  <p key={i.name}>{i.name}</p>
                ))}
              </td>
            ),
          },
        ],
      },
    ],
    [t, names],
  );

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
  );

  return (
    <section>
      <h2 className="leftH2">{t(`moves.stats`)}</h2>
      <div
        className="tableContainer"
        ref={tableContainerRef}
        // The table can scroll sideways: it must be reachable with the keyboard
        tabIndex={0}
        role="region"
        aria-label={t(`moves.stats`)}
      >
        <table className="fullWidthTable">
          {tableHeader()}
          {tableBody()}
        </table>
      </div>
    </section>
  );
}
