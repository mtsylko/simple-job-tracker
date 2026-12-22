import type { ReactNode } from 'react';

import { cn } from '@job-tracker/ui/lib/utils';

interface PageProps {
  className?: string;
  children: ReactNode;
}

/** A page that fills the flex column around it, which needs a height: `PageHead`, tabs if it has them, then what scrolls. */
export function Page({ className, children }: PageProps) {
  return (
    <main className={cn('flex min-h-0 flex-1 flex-col', className)}>
      {children}
    </main>
  );
}

/** The part of a `Page` that scrolls. */
export function PageBody({ className, children }: PageProps) {
  return (
    <div
      className={cn(
        'min-h-0 flex-1 overflow-y-auto px-(--page-gutter) pb-7',
        className
      )}
    >
      {children}
    </div>
  );
}
