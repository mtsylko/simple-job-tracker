import { Trans, useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';

/** Where every list shows it: under the table as in shadcn's data table, or in the toolbar on phones, where the foot of the list is a long scroll away. */
const PLACEMENT_CLASS = {
  // As tall as the feedback launcher (h-10), which sits on this line; the transparent border stands for the frame's own
  footer: 'mt-3 hidden h-10 border-l border-transparent leading-10 md:block',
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
  const { t } = useTranslation('common');

  // "0 of 0" says nothing the empty state does not, but the footer keeps its row so the frame stays clear of the launcher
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
      <Trans
        t={t}
        i18nKey="list.matchingCount"
        values={{ filtered: filteredCount, total: totalCount }}
        components={{
          filtered: <span className="num font-medium text-foreground" />,
          total: <span className="num" />
        }}
      />
    </p>
  );
}
