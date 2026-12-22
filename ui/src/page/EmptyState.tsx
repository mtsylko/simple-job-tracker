import type { LucideIcon } from 'lucide-react';

import { Button } from '@job-tracker/ui/components/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@job-tracker/ui/components/empty';
import { cn } from '@job-tracker/ui/lib/utils';

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  icon?: LucideIcon;
}

export interface EmptyStateProps {
  /** The section's sidebar icon, SearchX when a search or filter found nothing, or a warning sign for a failure. */
  icon: LucideIcon;
  title: string;
  hint?: string;
  /** What went wrong, in red under the title. */
  error?: string;
  action?: EmptyStateAction;
  /** A quieter button beside the action, drawn only with one. */
  secondaryAction?: EmptyStateAction;
  /** Draws the list frame itself, for a page that has no list to sit in. */
  framed?: boolean;
  /** Makes the title the page's heading, for a page with no other, such as a not-found route. */
  pageHeading?: boolean;
  className?: string;
}

/** What an empty state says, for a component that draws it on another's behalf. */
export type EmptyStateContent = Pick<
  EmptyStateProps,
  'icon' | 'title' | 'hint' | 'action'
>;

function ActionButton({
  action: { label, onClick, icon: Icon },
  variant
}: {
  action: EmptyStateAction;
  variant: 'outline' | 'ghost';
}) {
  return (
    <Button variant={variant} size="lg" className="gap-1.5" onClick={onClick}>
      {Icon && <Icon className="size-3.5" aria-hidden="true" />}
      {label}
    </Button>
  );
}

/** The one empty state on shadcn's Empty: a sentence, an optional hint and an action; `PageError` draws failures on it. */
export function EmptyState({
  icon: Icon,
  title,
  hint,
  error,
  action,
  secondaryAction,
  framed = false,
  pageHeading = false,
  className
}: EmptyStateProps) {
  return (
    <Empty
      className={cn(
        'py-12',
        framed && 'border border-solid border-warm-line bg-card',
        className
      )}
    >
      <EmptyHeader>
        <EmptyMedia className="text-muted-foreground">
          <Icon className="size-8" strokeWidth={1.5} aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle
          className="text-base tracking-normal text-foreground"
          {...(pageHeading && { role: 'heading', 'aria-level': 1 })}
        >
          {title}
        </EmptyTitle>
        {hint && (
          <EmptyDescription className="text-sm">{hint}</EmptyDescription>
        )}
        {error && (
          <EmptyDescription className="text-sm wrap-anywhere text-danger-ink">
            {error}
          </EmptyDescription>
        )}
      </EmptyHeader>
      {action && (
        <EmptyContent>
          <div className="flex flex-wrap justify-center gap-2">
            <ActionButton action={action} variant="outline" />
            {secondaryAction && (
              <ActionButton action={secondaryAction} variant="ghost" />
            )}
          </div>
        </EmptyContent>
      )}
    </Empty>
  );
}
