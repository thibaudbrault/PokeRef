import { useMemo } from 'react';

import { type ColumnDef } from '@tanstack/react-table';

import { useTableParams } from '@/hooks';
import { useTranslation } from '@/i18n';
import { removeDash } from '@/utils';

import type { IBerry } from '@/types';

type Props = {
  berries?: IBerry[];
};

export function Berries({ berries }: Props) {
  const { t } = useTranslation();
  const data = useMemo(() => berries, [berries]);

  const columns = useMemo<ColumnDef<IBerry>[]>(
    () => [
      {
        accessorKey: `name`,
        id: `sort`,
        header: t(`table.name`),
        cell: (info) => (
          <td className="tBold">{removeDash(info.getValue<string>())}</td>
        ),
      },
      {
        accessorKey: `firmness.name`,
        id: `firmness`,
        header: t(`table.firmness`),
        cell: (info) => (
          <td className="tCapitalize">{removeDash(info.getValue<string>())}</td>
        ),
      },
      {
        accessorFn: (row) =>
          row.flavors.find((f) => f.potency > 0)?.flavor.name,
        id: `flavor`,
        header: t(`table.flavor`),
        cell: (info) => (
          <td className="tCapitalize">{info.getValue<string>()}</td>
        ),
      },
      {
        accessorKey: `growth_time`,
        id: `growth`,
        header: t(`table.growth`),
        cell: (info) => (
          <td className="tCapitalize">{info.getValue<number>()} hr / stage</td>
        ),
      },
      {
        accessorFn: (row) => row,
        id: `naturalGift`,
        header: t(`table.naturalGift`),
        cell: (info) => (
          <td className="tCapitalize">
            <p>{info.getValue<IBerry>().natural_gift_type.name}</p>
            <p>{info.getValue<IBerry>().natural_gift_power}</p>
          </td>
        ),
      },
    ],
    [t],
  );

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
  );

  return (
    <section>
      <h2 className="leftH2">{t(`items.berries`)}</h2>
      <div
        className="tableContainer"
        ref={tableContainerRef}
        // The table can scroll sideways: it must be reachable with the keyboard
        tabIndex={0}
        role="region"
        aria-label={t(`items.berries`)}
      >
        <table className="fullWidthTable">
          {tableHeader()}
          {tableBody()}
        </table>
      </div>
    </section>
  );
}
