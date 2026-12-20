import type { ColumnDef } from '@tanstack/react-table';

import { SelectCheckbox } from '@/components/SelectCheckbox';
import { SELECT_COLUMN_ID, SELECT_COLUMN_WIDTH } from './column-pinning';

/** The checkbox column: select-all in the head, one box per row. */
export function selectColumn<T>({
  selectAllLabel,
  rowLabel
}: {
  selectAllLabel: string;
  rowLabel: (row: T) => string;
}): ColumnDef<T> {
  return {
    id: SELECT_COLUMN_ID,
    header: ({ table }) => (
      <SelectCheckbox
        checked={table.getIsAllRowsSelected()}
        indeterminate={table.getIsSomeRowsSelected()}
        label={selectAllLabel}
        onCheckedChange={(checked) => table.toggleAllRowsSelected(checked)}
      />
    ),
    minSize: SELECT_COLUMN_WIDTH,
    size: SELECT_COLUMN_WIDTH,
    maxSize: SELECT_COLUMN_WIDTH,
    enableSorting: false,
    enableResizing: false,
    enableHiding: false,
    enableGrouping: false,
    cell: ({ row }) => (
      <SelectCheckbox
        checked={row.getIsSelected()}
        label={rowLabel(row.original)}
        onCheckedChange={(checked) => row.toggleSelected(checked)}
      />
    )
  };
}
