import { memo, type Ref } from 'react';
import { flexRender, type Row, type TableState } from '@tanstack/react-table';

import { FrameTableCell, FrameTableRow } from '@/components/ui/frame-table';
import type { JobRow } from '@/features/jobs/types';
import { ROW_CELL, rowOpenHandlers, ROW_OPEN_CLASS } from '@/lib/row-open';
import { cn } from '@/lib/utils';
import { GroupHeaderCell } from '../TableCells/GroupHeaderCell.tsx';
import { useGroupLabel } from '../use-group-label';
import {
  PINNED_END_COLUMN_ID,
  PINNED_START_COLUMN_ID,
  SELECT_COLUMN_ID,
  pinnedCellClass,
  pinnedCellStyle
} from './column-pinning';

/** Columns whose cell is one control: a click anywhere in the cell goes to it (`ROW_CELL`), not to the row. */
const CONTROL_COLUMN_IDS: readonly string[] = ['status', PINNED_END_COLUMN_ID];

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
    <FrameTableRow
      ref={rowRef}
      // The virtualizer reads data-index to measure the row; the head is aria row 1.
      data-index={index}
      aria-rowindex={index + 2}
      // A group header only folds; every other row opens through its title link
      {...(isGroupHeader ? {} : rowOpenHandlers)}
      className={cn(
        'h-14 hover:bg-row-hover',
        !isGroupHeader && ROW_OPEN_CLASS
      )}
    >
      {row.getVisibleCells().map((cell) => {
        const columnId = cell.column.id;
        const isControlCell =
          !isGroupHeader && CONTROL_COLUMN_IDS.includes(columnId);

        return (
          <FrameTableCell
            key={cell.id}
            {...(isControlCell ? ROW_CELL : {})}
            style={{
              width: cell.column.getSize(),
              ...pinnedCellStyle(columnId, companyWidth)
            }}
            className={cn(
              pinnedCellClass(columnId),
              columnId === SELECT_COLUMN_ID && 'px-0',
              isControlCell && 'group/cell'
            )}
          >
            {/* A group row shows its header in the company column, whatever it groups by */}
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
          </FrameTableCell>
        );
      })}
    </FrameTableRow>
  );
});
