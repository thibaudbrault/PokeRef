import { useRef, useState } from 'react';

import {
  type ColumnDef,
  type SortingState,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';

import { Pagination } from '@/components/Pagination';

import { TableBody, TableHead } from './tableParts';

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

  const handlePageChange = (page: number) => {
    window.scrollTo(0, 0);
    setPageIndex(page);
  };

  const tableHeader = () => <TableHead table={table} />;

  const tableBody = () => <TableBody rows={rows} virtualRows={virtualRows} />;

  const tablePagination = () => {
    return (
      <Pagination
        pageCount={Math.ceil(count / PAGE_SIZE)}
        pageIndex={pageIndex}
        onPageChange={handlePageChange}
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
