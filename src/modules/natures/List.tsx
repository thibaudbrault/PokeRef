import { useMemo } from 'react';

import { type ColumnDef } from '@tanstack/react-table';

import { useTableParams } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';
import { isNeutral, natures, type Nature } from '@/utils';

// Every nature with its effects, sortable
export function List() {
  const { t } = useTranslation();
  const names = useNames();

  const columns = useMemo<ColumnDef<Nature & { label: string }>[]>(() => {
    // The neutral natures change no stat and have no favorite flavor
    const effect = (nature: Nature, text: string) =>
      isNeutral(nature) ? `—` : text;
    return [
      {
        accessorFn: (row) => row.label,
        id: `sort`,
        header: t(`natures.nature`),
        cell: (info) => <td className="tBold">{info.getValue<string>()}</td>,
      },
      {
        accessorFn: (row) => effect(row, t(`stat.${row.increased}`)),
        id: `increased`,
        header: t(`natures.increased`),
        cell: (info) => <td>{info.getValue<string>()}</td>,
      },
      {
        accessorFn: (row) => effect(row, t(`stat.${row.decreased}`)),
        id: `decreased`,
        header: t(`natures.decreased`),
        cell: (info) => <td>{info.getValue<string>()}</td>,
      },
      {
        accessorFn: (row) => effect(row, t(`flavor.${row.likes}`)),
        id: `likes`,
        header: t(`natures.likes`),
        cell: (info) => <td>{info.getValue<string>()}</td>,
      },
      {
        accessorFn: (row) => effect(row, t(`flavor.${row.dislikes}`)),
        id: `dislikes`,
        header: t(`natures.dislikes`),
        cell: (info) => <td>{info.getValue<string>()}</td>,
      },
    ];
  }, [t]);

  // The names are in the rows: the table caches the values of its rows until
  // its data changes, and the names load after the first render
  const data = useMemo(
    () => natures.map((n) => ({ ...n, label: names(`nature`, n.name) })),
    [names],
  );

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
  );

  return (
    <div
      className="tableContainer"
      ref={tableContainerRef}
      tabIndex={0}
      role="region"
      aria-label={t(`natures.list`)}
    >
      <table className="fullWidthTable">
        {tableHeader()}
        {tableBody()}
      </table>
    </div>
  );
}
