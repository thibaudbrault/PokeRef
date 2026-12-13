/* eslint-disable jsx-a11y-x/click-events-have-key-events */

import { Fragment, useRef, useState } from 'react';

import { BisChevronDown, BisChevronUp } from '@meronex/icons/bi';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';

// @ts-ignore
export function useTableParams(data, columns) {
  const emptyArray: never[] = [];
  const [sorting, setSorting] = useState<SortingState>([
    { id: `sort`, desc: false },
  ]);

  // TanStack Table returns a mutable object that the React Compiler cannot
  // memoize: it skips this hook, which is expected (the compiler is not used)
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: data || emptyArray,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const tableContainerRef = useRef<HTMLDivElement>(null);

  const { rows } = table.getRowModel();
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 50,
    overscan: 10,
  });
  const virtualRows = rowVirtualizer.getVirtualItems();

  const tableHeader = () => {
    return (
      <thead className="tHead">
        {table.getHeaderGroups().map((headerGroup) => (
          <tr key={headerGroup.id}>
            {headerGroup.headers.map((header) => {
              return (
                <th
                  key={header.id}
                  colSpan={header.colSpan}
                  style={{ width: header.getSize() }}
                >
                  {header.isPlaceholder ? null : (
                    <div
                      {...{
                        className: header.column.getCanSort()
                          ? `sortable select-none`
                          : ``,
                        onClick: header.column.getToggleSortingHandler(),
                      }}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                      {{
                        asc: <BisChevronUp />,
                        desc: <BisChevronDown />,
                      }[header.column.getIsSorted() as string] ?? null}
                    </div>
                  )}
                </th>
              );
            })}
          </tr>
        ))}
      </thead>
    );
  };

  const tableBody = () => {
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
  };

  return { sorting, tableContainerRef, tableHeader, tableBody };
}
