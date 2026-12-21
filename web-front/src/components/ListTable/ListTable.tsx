import type { ReactNode } from 'react';

import { cn } from '@job-tracker/ui/lib/utils';

/** The frame a list sits in; its width is the container the rows' `@` queries read. */
export function ListTable({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        '@container overflow-hidden rounded-xl border border-warm-line bg-card',
        className
      )}
    >
      {children}
    </div>
  );
}
