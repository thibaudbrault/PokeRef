import { useRef, useState } from 'react';

import {
  type ColumnDef,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';

import { TableBody, TableHead } from './tableParts';

// A sortable table whose rows are only rendered when they are on screen.
// `false` or no data shows an empty table.
export function useTableParams<T>(
  data: T[] | false | null | undefined,

  columns: ColumnDef<T, any>[],
) {
  const emptyArray: T[] = [];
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

  const tableHeader = () => <TableHead table={table} />;

  const tableBody = () => <TableBody rows={rows} virtualRows={virtualRows} />;

  return { sorting, tableContainerRef, tableHeader, tableBody };
}
