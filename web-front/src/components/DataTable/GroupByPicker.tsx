import { useState } from 'react';
import { Check, ListTree } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Table } from '@tanstack/react-table';

import { buttonVariants } from '@job-tracker/ui/components/button-variants';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@job-tracker/ui/components/popover';
import { cn } from '@job-tracker/ui/lib/utils';

/** Sentinel for "no grouping" — an empty grouping state has no option to match. */
const NO_GROUPING = '__none__';

/** Picks the column the list groups by, among those that allow grouping. */
export function GroupByPicker<T>({ table }: { table: Table<T> }) {
  const { t } = useTranslation('common');
  const [isOpen, setIsOpen] = useState(false);

  const groupableColumns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanGroup());

  const [groupedColumnId] = table.getState().grouping;

  const options = [
    { value: NO_GROUPING, label: t('dataTable.grouping.none') },
    ...groupableColumns.map((column) => ({
      value: column.id,
      label: String(column.columnDef.header)
    }))
  ];

  const selectedValue = groupedColumnId ?? NO_GROUPING;
  const activeLabel = groupedColumnId
    ? options.find((option) => option.value === groupedColumnId)?.label
    : undefined;

  function selectGrouping(value: string) {
    // Expanded groups of the previous column mean nothing under the new one, so start collapsed.
    table.resetExpanded();
    table.setGrouping(value === NO_GROUPING ? [] : [value]);
    setIsOpen(false);
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        type="button"
        className={cn(buttonVariants({ variant: 'outline' }), 'gap-1.5')}
      >
        <ListTree className="size-3.5" aria-hidden="true" />
        {/* Icon only in a narrow toolbar, as shadcn's data table hides its view button */}
        <span className="sr-only @3xl:not-sr-only">
          {t('dataTable.grouping.label')}
        </span>
        {activeLabel && (
          <span className="rounded-full bg-primary/10 px-1.5 text-2xs text-primary">
            {activeLabel}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="start" className="w-44 gap-0 p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => selectGrouping(option.value)}
            className="flex min-h-7 cursor-pointer items-center gap-2 rounded-sm px-2 text-left text-xs/relaxed hover:bg-accent hover:text-accent-foreground"
          >
            <Check
              className={cn(
                'size-3.5 shrink-0',
                option.value !== selectedValue && 'invisible'
              )}
              aria-hidden="true"
            />
            {option.label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}
