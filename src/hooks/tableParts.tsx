import { Fragment } from 'react';

import { BisChevronDown, BisChevronUp } from '@meronex/icons/bi';
import { flexRender, type Row, type Table } from '@tanstack/react-table';

import type { VirtualItem } from '@tanstack/react-virtual';

const ARIA_SORT = { asc: `ascending`, desc: `descending` } as const;

// The header of a table: a sortable column has a button, and tells screen
// readers how it is sorted
export function TableHead<T>({ table }: { table: Table<T> }) {
  return (
    <thead className="tHead">
      {table.getHeaderGroups().map((headerGroup) => (
        <tr key={headerGroup.id}>
          {headerGroup.headers.map((header) => {
            const sorted = header.column.getIsSorted();
            const title = header.isPlaceholder
              ? null
              : flexRender(header.column.columnDef.header, header.getContext());
            return (
              <th
                key={header.id}
                colSpan={header.colSpan}
                style={{ width: header.getSize() }}
                aria-sort={sorted ? ARIA_SORT[sorted] : undefined}
              >
                {header.column.getCanSort() && !header.isPlaceholder ? (
                  <button
                    type="button"
                    className="sortable"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {title}
                    {sorted === `asc` && <BisChevronUp aria-hidden />}
                    {sorted === `desc` && <BisChevronDown aria-hidden />}
                  </button>
                ) : (
                  title
                )}
              </th>
            );
          })}
        </tr>
      ))}
    </thead>
  );
}

// The rows of a table that are on screen (the others are not rendered)
export function TableBody<T>({
  rows,
  virtualRows,
}: {
  rows: Row<T>[];
  virtualRows: VirtualItem[];
}) {
  return (
    <tbody>
      {virtualRows.map((virtualRow) => {
        const row = rows[virtualRow.index];
        return (
          <tr className="tr" key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <Fragment key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </Fragment>
            ))}
          </tr>
        );
      })}
    </tbody>
  );
}
