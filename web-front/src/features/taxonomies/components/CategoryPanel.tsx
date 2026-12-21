import type { ReactNode } from 'react';

import { EmptyState, type EmptyStateContent } from '@/components/EmptyState';
import { ListTable } from '@/components/ListTable/ListTable';
import { ListTableLabels } from '@/components/ListTable/ListTableLabels';
import { cn } from '@job-tracker/ui/lib/utils';

/** The frame every category list sits in: column labels and rows. */
export function CategoryPanel({
  columnsClassName,
  columnLabels,
  labelsClassName,
  isLoading,
  error,
  isEmpty,
  empty,
  children
}: {
  columnsClassName: string;
  /** One cell per grid column, empty ones included, so the labels sit over their values. */
  columnLabels: ReactNode;
  /** Hides the labels where the rows say what their figures are. */
  labelsClassName?: string;
  isLoading: boolean;
  error: string | null;
  isEmpty: boolean;
  /** Named after the category, with the page's add action. */
  empty: EmptyStateContent;
  children: ReactNode;
}) {
  return (
    <ListTable>
      {error ? (
        <p className="px-4 py-3 text-sm text-destructive sm:px-5">{error}</p>
      ) : isLoading ? null : (
        <>
          {!isEmpty && (
            // The rule goes with the labels, so narrow frames that hide them draw none
            <ListTableLabels
              className={cn(
                columnsClassName,
                'border-b border-warm-line',
                labelsClassName
              )}
            >
              {columnLabels}
            </ListTableLabels>
          )}
          <div>
            {children}
            {isEmpty && <EmptyState {...empty} />}
          </div>
        </>
      )}
    </ListTable>
  );
}
