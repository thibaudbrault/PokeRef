/* eslint-disable jsx-a11y-x/click-events-have-key-events */

import { Fragment, useRef, useState } from 'react';

import { BisChevronDown, BisChevronUp } from '@meronex/icons/bi';
import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import ReactPaginate from 'react-paginate';

export const PAGE_SIZE = 50;

// A table of one page of a list paginated on the server. The page is in the
// URL (?page=2): the caller fetches the rows of `pageIndex`.
export function usePaginatedTableParams<T>(
  data: T[] | undefined,
  columns: ColumnDef<T, any>[],
  pageIndex: number,
  setPageIndex: (index: number) => void,
  count: number,
) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: `sort`, desc: false },
  ]);

  // TanStack Table returns a mutable object that the React Compiler cannot
  // memoize: it skips this hook, which is expected (the compiler is not used)
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: data ?? [],
    columns,
    pageCount: Math.ceil(count / PAGE_SIZE),
    manualPagination: true,
    state: {
      sorting,
      pagination: { pageIndex, pageSize: PAGE_SIZE },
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

  const handlePageChange = (data: { selected: number }) => {
    window.scrollTo(0, 0);
    setPageIndex(data.selected);
  };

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
                    <>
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
                    </>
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

  const tablePagination = () => {
    return (
      <ReactPaginate
        containerClassName="pagination"
        breakLabel="..."
        onPageChange={handlePageChange}
        forcePage={pageIndex}
        nextLabel=">"
        pageRangeDisplayed={3}
        marginPagesDisplayed={2}
        pageCount={Math.ceil(count / PAGE_SIZE)}
        previousLabel="<"
        renderOnZeroPageCount={() => null}
      />
    );
  };

  return {
    sorting,
    tableContainerRef,
    tableHeader,
    tableBody,
    tablePagination,
  };
}
