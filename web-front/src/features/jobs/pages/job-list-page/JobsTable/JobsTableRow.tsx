import { memo, type Ref } from 'react';
import { flexRender, type Row, type TableState } from '@tanstack/react-table';

import type { JobRow } from '@/features/jobs/types';
import { rowOpenHandlers, ROW_OPEN_CLASS } from '@/lib/row-open';
import { cn } from '@/lib/utils';
import { GroupHeaderCell } from '../TableCells/GroupHeaderCell.tsx';
import { useGroupLabel } from '../use-group-label';
import {
  PINNED_START_COLUMN_ID,
  SELECT_COLUMN_ID,
  pinnedCellClass,
  pinnedCellStyle
} from './column-pinning';

/** Memoized, so rows already on screen skip the render each time the table scrolls. */
export const JobsTableRow = memo(function JobsTableRow({
  index,
  row,
  companyWidth,
  rowRef
}: {
  /** The row's place in the whole list, not among the rendered rows. */
  index: number;
  row: Row<JobRow>;
  companyWidth: number;
  rowRef: Ref<HTMLTableRowElement>;
  /** A new object whenever the page renders, so selection, sizing and column changes still reach the rows. */
  tableState: TableState;
}) {
  const groupLabel = useGroupLabel();
  const isGroupHeader = row.getIsGrouped();

  return (
    <tr
      ref={rowRef}
      // The virtualizer reads data-index to measure the row; the head is aria row 1.
      data-index={index}
      aria-rowindex={index + 2}
      // A group header only folds; every other row opens through its title link
      {...(isGroupHeader ? {} : rowOpenHandlers)}
      className={cn(
        'h-14 bg-warm-surface hover:bg-row-hover',
        !isGroupHeader && ROW_OPEN_CLASS
      )}
    >
      {row.getVisibleCells().map((cell) => {
        const columnId = cell.column.id;

        return (
          <td
            key={cell.id}
            style={{
              width: cell.column.getSize(),
              ...pinnedCellStyle(columnId, companyWidth)
            }}
            className={cn(
              // Clipped rather than wrapped: a long note must not push the row
              // taller than its neighbours. Stacked cells (company, salary) use
              // block children, which `nowrap` leaves alone.
              'h-14 overflow-hidden border-b border-warm-line bg-inherit px-3.5 align-middle text-ellipsis whitespace-nowrap',
              pinnedCellClass(columnId),
              columnId === SELECT_COLUMN_ID && 'px-0'
            )}
          >
            {/* The group header always occupies the first column, whichever
                column was grouped by — reading it off the left edge beats
                hunting for it in whatever column happens to be grouped. Every
                other cell on a group row is an aggregate that means nothing
                here, so it renders empty. */}
            {isGroupHeader ? (
              columnId === PINNED_START_COLUMN_ID ? (
                <GroupHeaderCell
                  label={groupLabel(
                    row.groupingColumnId ?? '',
                    row.groupingValue
                  )}
                  count={row.subRows.length}
                  isExpanded={row.getIsExpanded()}
                  onToggle={() => row.toggleExpanded()}
                />
              ) : null
            ) : (
              flexRender(cell.column.columnDef.cell, cell.getContext())
            )}
          </td>
        );
      })}
    </tr>
  );
});
