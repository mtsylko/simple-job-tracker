import { useState } from 'react';
import {
  getCoreRowModel,
  getExpandedRowModel,
  getGroupedRowModel,
  useReactTable,
  type ExpandedState,
  type GroupingState,
  type TableOptions,
  type TableState
} from '@tanstack/react-table';

import type { TableLayout } from './use-table-layout';

type DataTableOptions<T> = Omit<
  TableOptions<T>,
  'getCoreRowModel' | 'state'
> & {
  /** Pinned at the inline start in this order while the rest scroll sideways; a module constant. */
  pinnedColumnIds: string[];
  layout: TableLayout;
  state?: Partial<TableState>;
};

/** A list's TanStack table with the behaviour every list shares; the page sorts the rows and keeps the sort and selection. */
export function useDataTable<T>({
  pinnedColumnIds,
  layout,
  state,
  ...options
}: DataTableOptions<T>) {
  const [grouping, setGrouping] = useState<GroupingState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>({});

  return useReactTable({
    getCoreRowModel: getCoreRowModel(),
    getGroupedRowModel: getGroupedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    // Rows arrive sorted, so the table only tracks which header is active.
    manualSorting: true,
    enableMultiSort: false,
    // A header click flips asc and desc, never through an unsorted state.
    enableSortingRemoval: false,
    // Leaves the grouped column in place; TanStack's default moves it to the front of the scrolling columns.
    groupedColumnMode: false,
    columnResizeMode: 'onChange',
    enableRowSelection: (row) => !row.getIsGrouped(),
    ...options,
    state: {
      columnPinning: { left: pinnedColumnIds },
      columnVisibility: layout.columnVisibility,
      columnSizing: layout.columnSizing,
      grouping,
      expanded,
      ...state
    },
    onColumnVisibilityChange: layout.setColumnVisibility,
    onColumnSizingChange: layout.setColumnSizing,
    onGroupingChange: setGrouping,
    onExpandedChange: setExpanded
  });
}
