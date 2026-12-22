import type { ReactNode } from 'react';

import { cn } from '@job-tracker/ui/lib/utils';

interface PageHeadProps {
  title: string;
  /** One line under the title, drawn in a paragraph: text or inline elements. */
  description?: ReactNode;
  /** Buttons at the end of the title's row. */
  actions?: ReactNode;
  className?: string;
}

/** The title row every `Page` opens with, so a title never moves between pages. */
export function PageHead({
  title,
  description,
  actions,
  className
}: PageHeadProps) {
  return (
    // Phones get the wider gap: there a long title drops the buttons onto their own row, right above the description
    <div
      className={cn(
        'flex flex-col gap-2 px-(--page-gutter) pt-5 pb-4 sm:gap-1 sm:pt-7 sm:pb-5',
        className
      )}
    >
      {/* The title is trimmed to its capitals, so the buttons centre on them */}
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <h1 className="m-0 text-2xl font-medium leading-tight tracking-display text-foreground [text-box:cap_alphabetic]">
          {title}
        </h1>
        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </div>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
