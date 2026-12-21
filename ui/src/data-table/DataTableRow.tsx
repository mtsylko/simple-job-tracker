import { memo, type ReactNode, type Ref } from 'react';
import { flexRender, type Row, type TableState } from '@tanstack/react-table';

import {
  FrameTableCell,
  FrameTableRow
} from '@job-tracker/ui/components/frame-table';
import {
  ROW_CELL,
  rowOpenHandlers,
  ROW_OPEN_CLASS
} from '@job-tracker/ui/list';
import { cn } from '@job-tracker/ui/lib/utils';
import {
  SELECT_COLUMN_ID,
  pinnedCellClass,
  pinnedCellStyle
} from './column-pinning';

type DataTableRowProps<T> = {
  /** The row's place in the whole list, not among the rendered rows. */
  index: number;
  row: Row<T>;
  rowRef: Ref<HTMLTableRowElement>;
  renderGroupHeader?: (row: Row<T>) => ReactNode;
  /** A new object whenever the page renders, so selection, sizing and column changes still reach the rows. */
  tableState: TableState;
};

/** Memoized, so rows already on screen skip the render each time the table scrolls. */
export const DataTableRow = memo(function DataTableRow<T>({
  index,
  row,
  rowRef,
  renderGroupHeader
}: DataTableRowProps<T>) {
  const isGroupHeader = row.getIsGrouped();
  const cells = row.getVisibleCells();
  const titleColumnId = cells.find(
    (cell) => cell.column.id !== SELECT_COLUMN_ID
  )?.column.id;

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
      {cells.map((cell) => {
        const columnId = cell.column.id;
        const { ownsCell, align, fill } = cell.column.columnDef.meta ?? {};
        const isControlCell = !isGroupHeader && ownsCell === true;

        return (
          <FrameTableCell
            key={cell.id}
            {...(isControlCell ? ROW_CELL : {})}
            style={{
              width: fill ? undefined : cell.column.getSize(),
              ...pinnedCellStyle(cell.column)
            }}
            className={cn(
              pinnedCellClass(cell.column),
              columnId === SELECT_COLUMN_ID && 'px-0',
              isControlCell && 'group/cell',
              align === 'center' && 'text-center'
            )}
          >
            {/* A group row shows its header in the first column after the checkbox, whatever it groups by */}
            {isGroupHeader
              ? columnId === titleColumnId
                ? renderGroupHeader?.(row)
                : null
              : flexRender(cell.column.columnDef.cell, cell.getContext())}
          </FrameTableCell>
        );
      })}
    </FrameTableRow>
  );
}) as <T>(props: DataTableRowProps<T>) => ReactNode;
