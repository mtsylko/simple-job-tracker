import { useId } from 'react';
import { Columns3 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Table } from '@tanstack/react-table';

import { buttonVariants } from '@job-tracker/ui/components/button-variants';
import { CheckboxField } from '@job-tracker/ui/components/checkbox-field';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@job-tracker/ui/components/popover';
import { cn } from '@job-tracker/ui/lib/utils';

import { ColumnWidthButtons } from './ColumnWidthButtons';

/** Shows, hides and resizes the columns; a column that resizes but cannot hide is listed locked, for its width buttons. */
export function ColumnPicker<T>({
  table,
  hiddenColumnCount,
  onReset
}: {
  table: Table<T>;
  hiddenColumnCount: number;
  onReset: () => void;
}) {
  const { t } = useTranslation('common');
  const idPrefix = useId();
  const listedColumns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide() || column.getCanResize());

  return (
    <Popover>
      <PopoverTrigger
        type="button"
        className={cn(buttonVariants({ variant: 'outline' }), 'gap-1.5')}
      >
        <Columns3 className="size-3.5" aria-hidden="true" />
        <span className="sr-only @3xl:not-sr-only">
          {t('dataTable.columns.button')}
        </span>
        {hiddenColumnCount > 0 && (
          <span className="num hidden text-2xs text-muted-foreground @3xl:inline">
            {t('dataTable.columns.hiddenCount', { count: hiddenColumnCount })}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="start" className="gap-2">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-medium text-ink-3">
            {t('dataTable.columns.title')}
          </span>
          <button
            type="button"
            onClick={onReset}
            className="cursor-pointer text-xs text-primary underline-offset-4 hover:underline"
          >
            {t('dataTable.columns.reset')}
          </button>
        </div>

        <div className="flex flex-col">
          {listedColumns.map((column) => {
            const label = String(column.columnDef.header);
            return (
              <div
                key={column.id}
                className="flex items-center justify-between gap-3"
              >
                <CheckboxField
                  id={`${idPrefix}-${column.id}`}
                  label={label}
                  checked={column.getIsVisible()}
                  disabled={!column.getCanHide()}
                  onCheckedChange={(checked) =>
                    column.toggleVisibility(checked)
                  }
                />
                {column.getCanResize() && (
                  <ColumnWidthButtons
                    table={table}
                    column={column}
                    label={label}
                  />
                )}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
