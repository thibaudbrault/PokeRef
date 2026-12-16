import { useMemo } from 'react';

import { type ColumnDef } from '@tanstack/react-table';

import { Link } from '@/components/Link';
import { useTableParams } from '@/hooks';
import { en, useNames, useTranslation, type MessageKey } from '@/i18n';
import { removeDash } from '@/utils';

import type { IBerry } from '@/types';

type Props = {
  berries?: IBerry[];
};

export function Berries({ berries }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  // The names are in the rows: the table caches the values of its rows until
  // its data changes, and the names load after the first render
  const data = useMemo(
    () => berries?.map((b) => ({ ...b, label: names(`item`, b.item.name) })),
    [berries, names],
  );

  const columns = useMemo<ColumnDef<IBerry & { label: string }>[]>(
    () => [
      {
        accessorFn: (row) => row.label,
        id: `sort`,
        header: t(`table.name`),
        cell: (info) => (
          <td className="tBold">
            <Link
              className="tLink"
              href={{
                pathname: `/item/[name]`,
                query: { name: info.row.original.item.name },
              }}
            >
              {info.getValue<string>()}
            </Link>
          </td>
        ),
      },
      {
        // Unknown for the most recent berries
        accessorFn: (row) => {
          if (!row.firmness) {
            return `—`;
          }
          const key = `firmness.${row.firmness.name}`;
          return key in en
            ? t(key as MessageKey)
            : removeDash(row.firmness.name);
        },
        id: `firmness`,
        header: t(`table.firmness`),
        cell: (info) => (
          <td className="tCapitalize">{info.getValue<string>()}</td>
        ),
      },
      {
        // The flavors of the berry, strongest first
        accessorFn: (row) =>
          row.flavors
            .filter((f) => f.potency > 0)
            .sort((a, b) => b.potency - a.potency)
            .map((f) => t(`flavor.${f.flavor.name}` as MessageKey))
            .join(`, `),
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
          <td>{t(`berries.growth`, { hours: info.getValue<number>() })}</td>
        ),
      },
      {
        accessorFn: (row) => row.natural_gift_power,
        id: `naturalGift`,
        header: t(`table.naturalGift`),
        cell: (info) => {
          const type = info.row.original.natural_gift_type?.name;
          if (!type) {
            return <td>—</td>;
          }
          return (
            <td>
              <div className="type" data-type={type}>
                <Link
                  href={{ pathname: `/type/[name]`, query: { name: type } }}
                >
                  <span>{names(`type`, type)}</span>
                </Link>
              </div>
              <p>{info.getValue<number>()}</p>
            </td>
          );
        },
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
