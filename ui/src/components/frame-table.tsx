import * as React from 'react';

import { cn } from '@job-tracker/ui/lib/utils';

// table.tsx for a frame that scrolls both ways: no scroll box of its own, so the head and pinned cells stick to the frame.

function FrameTable({ className, ...props }: React.ComponentProps<'table'>) {
  return (
    <table
      data-slot="frame-table"
      // `border-separate` keeps the head's bottom border painted while it is stuck; `border-collapse` drops it on scroll.
      className={cn(
        'table-fixed border-separate border-spacing-0 text-sm',
        className
      )}
      {...props}
    />
  );
}

function FrameTableHeader(props: React.ComponentProps<'thead'>) {
  return <thead data-slot="frame-table-header" {...props} />;
}

function FrameTableBody(props: React.ComponentProps<'tbody'>) {
  return <tbody data-slot="frame-table-body" {...props} />;
}

function FrameTableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="frame-table-row"
      className={cn('bg-warm-surface', className)}
      {...props}
    />
  );
}

function FrameTableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot="frame-table-head"
      className={cn(
        // Sentence case: tracked capitals read louder than the data under them.
        'sticky top-0 z-20 h-10 border-b border-warm-line bg-warm-surface px-3.5 text-left text-xs font-medium text-ink-3',
        className
      )}
      {...props}
    />
  );
}

function FrameTableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot="frame-table-cell"
      className={cn(
        // Clipped, not wrapped, so a long note never pushes the row taller than its neighbours.
        'h-14 overflow-hidden border-b border-warm-line bg-inherit px-3.5 align-middle text-ellipsis whitespace-nowrap',
        className
      )}
      {...props}
    />
  );
}

export {
  FrameTable,
  FrameTableHeader,
  FrameTableBody,
  FrameTableRow,
  FrameTableHead,
  FrameTableCell
};
