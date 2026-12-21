import type { ComponentProps } from 'react';

import { ROW_OPEN_CLASS, rowOpenHandlers } from '@/lib/row-open';
import { cn } from '@job-tracker/ui/lib/utils';

import { LIST_TABLE_ROW_CLASS } from './list-table-classes';

/** One row of a list table; give it the grid template its labels use. */
export function ListTableRow({
  opens = false,
  className,
  ...props
}: ComponentProps<'div'> & {
  /** A click on the row goes to its `ROW_OPENER`, with the pointer and the hover fill that say so. */
  opens?: boolean;
}) {
  return (
    <div
      {...props}
      {...(opens ? rowOpenHandlers : {})}
      className={cn(LIST_TABLE_ROW_CLASS, opens && ROW_OPEN_CLASS, className)}
    />
  );
}
