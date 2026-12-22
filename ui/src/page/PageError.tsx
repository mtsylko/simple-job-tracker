import { ArrowLeft, RotateCw, TriangleAlert } from 'lucide-react';

import { EmptyState, type EmptyStateAction } from './EmptyState';
import { FormPage } from './FormPage';

type PageErrorAction = Omit<EmptyStateAction, 'icon'>;

export interface PageErrorProps {
  title: string;
  hint?: string;
  /** Why it failed, as the API or the browser put it. */
  error?: string;
  retry: PageErrorAction;
  /** The way out, for a page opened from another one. */
  back?: PageErrorAction;
}

/** The one failure in a page's place: it did not load or it crashed. */
export function PageError({ title, hint, error, retry, back }: PageErrorProps) {
  return (
    <FormPage>
      <div role="alert">
        <EmptyState
          framed
          pageHeading
          icon={TriangleAlert}
          title={title}
          hint={hint}
          error={error}
          action={{ ...retry, icon: RotateCw }}
          secondaryAction={back && { ...back, icon: ArrowLeft }}
        />
      </div>
    </FormPage>
  );
}
