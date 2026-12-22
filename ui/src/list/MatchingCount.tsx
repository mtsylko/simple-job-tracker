import { useUiLabels } from '@job-tracker/ui/labels';
import { cn } from '@job-tracker/ui/lib/utils';

/** Where every list shows it: under the table as in shadcn's data table, or in the toolbar on phones, where the foot of the list is a long scroll away. */
const PLACEMENT_CLASS = {
  // -mb-3 takes 12px of the page's bottom padding, so the count sits nearer the page's foot; the border stands for the frame's own
  footer: 'mt-3 -mb-3 hidden h-5 border-l border-transparent md:block',
  toolbar: 'ml-auto md:hidden'
} as const;

/** The table's first-column padding, so the footer starts where the row text does rather than at the frame's rounded edge. */
const COLUMN_INSET_CLASS = {
  'px-3.5': 'pl-3.5',
  'pl-5': 'pl-5'
} as const;

/** "X of N matching" for a filtered list; render it once per placement. */
export function MatchingCount({
  filteredCount,
  totalCount,
  placement,
  columnInset = 'px-3.5',
  className
}: {
  filteredCount: number;
  totalCount: number;
  placement: keyof typeof PLACEMENT_CLASS;
  /** The padding the table's first column has; used by the footer only. */
  columnInset?: keyof typeof COLUMN_INSET_CLASS;
  className?: string;
}) {
  const text = useUiLabels().matchingCount;

  // "0 of 0" says nothing the empty state does not, but the footer keeps its row so the frame ends on one line across tabs
  if (totalCount === 0) {
    return placement === 'footer' ? (
      <div
        aria-hidden="true"
        className={cn(PLACEMENT_CLASS.footer, className)}
      />
    ) : null;
  }

  return (
    <p
      role="status"
      className={cn(
        'text-sm whitespace-nowrap text-muted-foreground',
        PLACEMENT_CLASS[placement],
        placement === 'footer' && COLUMN_INSET_CLASS[columnInset],
        className
      )}
    >
      {text.matching(
        {
          filtered: (
            <span className="num font-medium text-foreground">
              {filteredCount}
            </span>
          ),
          total: <span className="num">{totalCount}</span>
        },
        { filtered: filteredCount, total: totalCount }
      )}
    </p>
  );
}
