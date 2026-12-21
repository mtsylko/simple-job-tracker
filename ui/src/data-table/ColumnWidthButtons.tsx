import { Minus, Plus } from 'lucide-react';
import type { Column, Table } from '@tanstack/react-table';

import { Button } from '@job-tracker/ui/components/button';
import { useUiLabels } from '@job-tracker/ui/labels';

import { COLUMN_RESIZE_STEP, resizeColumnBy } from './column-sizing';

/** Resizes a column by clicks, for anyone who cannot drag the header handle. */
export function ColumnWidthButtons<T>({
  table,
  column,
  label
}: {
  table: Table<T>;
  column: Column<T, unknown>;
  label: string;
}) {
  const text = useUiLabels().columnPicker;
  const width = column.getSize();
  const { minSize = 0, maxSize = Number.MAX_SAFE_INTEGER } = column.columnDef;
  const isHidden = !column.getIsVisible();

  return (
    <div className="flex shrink-0 items-center">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground"
        aria-label={text.narrower(label)}
        disabled={isHidden || width <= minSize}
        onClick={() => resizeColumnBy(table, column, -COLUMN_RESIZE_STEP)}
      >
        <Minus aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground"
        aria-label={text.wider(label)}
        disabled={isHidden || width >= maxSize}
        onClick={() => resizeColumnBy(table, column, COLUMN_RESIZE_STEP)}
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  );
}
