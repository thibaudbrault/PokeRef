import { useMemo } from 'react';

import { type ColumnDef } from '@tanstack/react-table';
import Image from 'next/image';

import { Link } from '@/components/Link';
import { usePaginatedTableParams, useScrollDir } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';
import moves from '@/modules/moves/Moves.module.scss';
import { removeDash } from '@/utils';

import { useItemsQuery } from '../hooks';
import { Search } from './Search';

import type { IItem } from '@/types';

export function Items() {
  const { t } = useTranslation();
  const names = useNames();
  const { items, itemsCount, pageIndex, setPageIndex } = useItemsQuery();
  const data = useMemo(() => items, [items]);
  const { scrollBtn } = useScrollDir();

  const columns = useMemo<ColumnDef<IItem>[]>(
    () => [
      {
        accessorKey: `sprites.default`,
        id: `sprites`,
        header: t(`table.sprite`),
        cell: (info) => (
          <td>
            <Image
              src={info.getValue<string>() || ``}
              alt="-"
              width={30}
              height={30}
            />
          </td>
        ),
      },
      {
        accessorKey: `name`,
        id: `name`,
        header: t(`table.name`),
        cell: (info) => (
          <td className="tBold">
            <Link
              className="tLink"
              href={{
                pathname: `/item/[name]`,
                query: { name: info.getValue<string>() },
              }}
            >
              {names(`item`, info.getValue<string>()).replaceAll(`--`, `-`)}
            </Link>
          </td>
        ),
      },
      {
        accessorKey: `category.name`,
        id: `category`,
        header: t(`table.category`),
        cell: (info) => (
          <td className="tCapitalize">{removeDash(info.getValue<string>())}</td>
        ),
      },
      {
        accessorFn: (row) =>
          row.effect_entries.find((re) => {
            return re;
          })?.short_effect,
        id: `effect`,
        header: t(`table.effect`),
        cell: (info) => (
          <td className="tEffect">
            <span>{info.getValue<string>()}</span>
          </td>
        ),
      },
    ],
    [t, names],
  );

  const { tableContainerRef, tableHeader, tableBody, tablePagination } =
    usePaginatedTableParams(data, columns, pageIndex, setPageIndex, itemsCount);

  return (
    <section>
      <div className={moves.search}>
        <h2 className="leftH2">{t(`items.items`)}</h2>
        <Search items={items} />
      </div>
      <div
        className="tableContainer"
        ref={tableContainerRef}
        // The table can scroll sideways: it must be reachable with the keyboard
        tabIndex={0}
        role="region"
        aria-label={t(`items.items`)}
      >
        <table className="fullWidthTable">
          {tableHeader()}
          {tableBody()}
        </table>
      </div>
      {tablePagination()}
      {scrollBtn()}
    </section>
  );
}
