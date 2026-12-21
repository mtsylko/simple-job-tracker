import { useCallback, useMemo, type ReactNode } from 'react';
import type { Row, Table } from '@tanstack/react-table';

import {
  FrameTable,
  FrameTableBody,
  FrameTableHeader,
  FrameTableRow
} from '@job-tracker/ui/components/frame-table';
import { VirtualSpacerRow } from '@/components/VirtualSpacerRow';
import { useRootFontSize } from '@/hooks/use-root-font-size';
import { useListScroller, useVirtualRows } from '@/hooks/use-virtual-rows';
import { cn } from '@job-tracker/ui/lib/utils';
import { DataTableHeaderCell } from './DataTableHeaderCell';
import { DataTableRow } from './DataTableRow';

// A row is h-14; an exact estimate leaves measuring nothing to correct.
const ROW_HEIGHT_REM = 3.5;

const OVERSCAN = 8;

/** A list's table, driven by the page's `useDataTable`; the model keeps every matching row for counts and export, and only the rows near the viewport render. */
export function DataTable<T>({
  table,
  empty,
  hasActionBar = false,
  renderGroupHeader
}: {
  table: Table<T>;
  /** Shown under the head when no row is left. */
  empty: ReactNode;
  /** The bulk action bar floats over the foot, so the last row needs room to scroll clear of it. */
  hasActionBar?: boolean;
  /** The header row of a group of two or more. */
  renderGroupHeader?: (row: Row<T>) => ReactNode;
}) {
  // A group of one renders as its single row, not as a header hiding it, whatever the grouping column.
  const modelRows = table.getRowModel().rows;
  const rows = useMemo(
    () =>
      modelRows.map((row) =>
        row.getIsGrouped() && row.subRows.length === 1 ? row.subRows[0] : row
      ),
    [modelRows]
  );
  const columnCount = table.getVisibleLeafColumns().length;

  const { cardRef, getScrollElement } = useListScroller();
  const rootFontSize = useRootFontSize();
  const getItemKey = useCallback((index: number) => rows[index].id, [rows]);
  const { bodyRef, items, paddingTop, paddingBottom, measureRow } =
    useVirtualRows({
      count: rows.length,
      getItemKey,
      getScrollElement,
      estimateRowPx: ROW_HEIGHT_REM * rootFontSize,
      overscan: OVERSCAN
    });

  const isEmpty = rows.length === 0;

  return (
    // Fills the page whatever the row count, so filtering never shifts the layout.
    <div
      ref={cardRef}
      className={cn(
        'min-h-0 flex-1 overflow-auto rounded-xl border border-warm-line bg-warm-surface',
        hasActionBar && 'pb-24',
        isEmpty && 'flex flex-col'
      )}
    >
      <FrameTable
        style={{ width: table.getTotalSize(), minWidth: '100%' }}
        // The head is row 1, and the count tells assistive tech about the rows not in the DOM.
        aria-rowcount={rows.length + 1}
      >
        <FrameTableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <FrameTableRow key={headerGroup.id} aria-rowindex={1}>
              {headerGroup.headers.map((header) => (
                <DataTableHeaderCell key={header.id} header={header} />
              ))}
            </FrameTableRow>
          ))}
        </FrameTableHeader>
        <FrameTableBody ref={bodyRef}>
          <VirtualSpacerRow height={paddingTop} colSpan={columnCount} />
          {items.map((item) => (
            <DataTableRow
              key={item.key}
              index={item.index}
              row={rows[item.index]}
              rowRef={measureRow}
              renderGroupHeader={renderGroupHeader}
              tableState={table.getState()}
            />
          ))}
          <VirtualSpacerRow height={paddingBottom} colSpan={columnCount} />
        </FrameTableBody>
      </FrameTable>

      {isEmpty && empty}
    </div>
  );
}
