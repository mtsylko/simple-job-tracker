import { useCallback, useMemo } from 'react';
import type { Table } from '@tanstack/react-table';

import type { EmptyStateAction } from '@/components/EmptyState';
import { VirtualSpacerRow } from '@/components/VirtualSpacerRow';
import type { JobRow } from '@/features/jobs/types';
import { useRootFontSize } from '@/hooks/use-root-font-size';
import { useListScroller, useVirtualRows } from '@/hooks/use-virtual-rows';
import { cn } from '@/lib/utils';
import { EmptyResult } from '../EmptyResult.tsx';
import { JobsTableHeaderCell } from './JobsTableHeaderCell.tsx';
import { JobsTableRow } from './JobsTableRow.tsx';

// A row is h-14; an exact estimate leaves measuring nothing to correct.
const ROW_HEIGHT_REM = 3.5;

const OVERSCAN = 8;

/** The jobs list's table, driven by the page's TanStack instance; the model keeps every matching row for counts and export, and only the rows near the viewport render. */
export function JobsTable({
  table,
  hasActionBar = false,
  emptyAction
}: {
  table: Table<JobRow>;
  /** Undoes what emptied the table. */
  emptyAction?: EmptyStateAction;
  /** The bulk action bar floats over the foot, so the last row needs room to scroll clear of it. */
  hasActionBar?: boolean;
}) {
  // A company with a single application is shown as that application rather
  // than as a group of one — a collapsed header hiding one row is all cost and
  // no benefit, and most companies here have exactly one application.
  const modelRows = table.getRowModel().rows;
  const rows = useMemo(
    () =>
      modelRows.map((row) =>
        row.getIsGrouped() && row.subRows.length === 1 ? row.subRows[0] : row
      ),
    [modelRows]
  );
  // The menu pins directly after the company column, so its offset moves with
  // whatever that column has been resized to.
  const companyWidth = table.getColumn('company')?.getSize() ?? 0;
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
      <table
        // `border-separate` keeps the head's bottom border painted while it is stuck; `border-collapse` drops it on scroll.
        className="table-fixed border-separate border-spacing-0 text-sm"
        style={{ width: table.getTotalSize(), minWidth: '100%' }}
        // The head is row 1, and the count tells assistive tech about the rows not in the DOM.
        aria-rowcount={rows.length + 1}
      >
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} aria-rowindex={1}>
              {headerGroup.headers.map((header) => (
                <JobsTableHeaderCell
                  key={header.id}
                  header={header}
                  companyWidth={companyWidth}
                />
              ))}
            </tr>
          ))}
        </thead>
        <tbody ref={bodyRef}>
          <VirtualSpacerRow height={paddingTop} colSpan={columnCount} />
          {items.map((item) => (
            <JobsTableRow
              key={item.key}
              index={item.index}
              row={rows[item.index]}
              companyWidth={companyWidth}
              rowRef={measureRow}
              tableState={table.getState()}
            />
          ))}
          <VirtualSpacerRow height={paddingBottom} colSpan={columnCount} />
        </tbody>
      </table>

      {isEmpty && <EmptyResult className="flex-1" action={emptyAction} />}
    </div>
  );
}
