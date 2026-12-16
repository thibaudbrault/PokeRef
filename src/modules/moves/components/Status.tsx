import { useMemo } from 'react';

import { type ColumnDef } from '@tanstack/react-table';

import { Link } from '@/components/Link';
import { useTableParams } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';
import { removeDash } from '@/utils';

import styles from '../Moves.module.scss';

import type { IMove, IMoveAilment } from '@/types';

type Props = {
  status?: IMoveAilment[];
};

export function Status({ status }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const data = useMemo(
    () => status?.filter((s) => s.name !== `none`),
    [status],
  );

  const columns = useMemo<ColumnDef<IMoveAilment>[]>(
    () => [
      {
        accessorKey: `name`,
        id: `sort`,
        header: t(`table.status`),
        cell: (info) => (
          <td className="tBold">{removeDash(info.getValue<string>())}</td>
        ),
      },
      {
        accessorFn: (row) => row.moves,
        header: t(`table.moves`),
        cell: (info) => (
          <td>
            <div className={styles.status}>
              {info.getValue<IMove[]>().map((i) => (
                <Link
                  key={i.id}
                  href={{
                    pathname: `/move/[name]`,
                    query: { name: i.name },
                  }}
                >
                  {names(`move`, i.name)}
                </Link>
              ))}
            </div>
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
    <>
      <h2 className="leftH2">{t(`moves.status`)}</h2>
      <div
        className="tableContainer"
        ref={tableContainerRef}
        // The table can scroll sideways: it must be reachable with the keyboard
        tabIndex={0}
        role="region"
        aria-label={t(`moves.status`)}
      >
        <table className="fullWidthTable">
          {tableHeader()}
          {tableBody()}
        </table>
      </div>
    </>
  );
}
