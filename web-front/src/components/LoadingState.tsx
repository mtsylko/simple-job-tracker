import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia
} from '@job-tracker/ui/components/empty';
import { Spinner } from '@job-tracker/ui/components/spinner';
import { cn } from '@job-tracker/ui/lib/utils';

export interface LoadingStateProps {
  /** What is loading, as one short line ending in an ellipsis. */
  label: string;
  /** Fills the page as its only content, for a route still waiting on its data. */
  page?: boolean;
  className?: string;
}

/** The one loading state on shadcn's Empty + Spinner; it fades in late, so a fast load shows nothing. */
export function LoadingState({
  label,
  page = false,
  className
}: LoadingStateProps) {
  const state = (
    <Empty
      role="status"
      aria-live="polite"
      className={cn(
        'py-12 animate-in fade-in duration-300 fill-mode-backwards [--tw-animation-delay:300ms]',
        className
      )}
    >
      <EmptyHeader>
        <EmptyMedia className="text-muted-foreground">
          <Spinner className="size-6" aria-hidden="true" />
        </EmptyMedia>
        <EmptyDescription className="text-sm">{label}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );

  if (!page) {
    return state;
  }

  return (
    <main className="flex min-h-0 flex-1 flex-col px-4 py-7 sm:px-7">
      {state}
    </main>
  );
}
