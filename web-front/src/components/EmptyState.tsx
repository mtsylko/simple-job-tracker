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
  /** The section's sidebar icon, or SearchX when a search or filter found nothing. */
  icon: LucideIcon;
  title: string;
  hint?: string;
  action?: EmptyStateAction;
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

/** The one empty state on shadcn's Empty: a sentence, an optional hint and at most one action. */
export function EmptyState({
  icon: Icon,
  title,
  hint,
  action,
  framed = false,
  pageHeading = false,
  className
}: EmptyStateProps) {
  const ActionIcon = action?.icon;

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
      </EmptyHeader>
      {action && (
        <EmptyContent>
          <Button
            variant="outline"
            size="lg"
            className="gap-1.5"
            onClick={action.onClick}
          >
            {ActionIcon && (
              <ActionIcon className="size-3.5" aria-hidden="true" />
            )}
            {action.label}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
