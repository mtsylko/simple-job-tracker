import type { ReactNode } from 'react';

import { cn } from '@job-tracker/ui/lib/utils';

interface FormPageProps {
  className?: string;
  children: ReactNode;
}

/** A page of one centred column: a form, or a message in place of any page, such as a load error. */
export function FormPage({ className, children }: FormPageProps) {
  return (
    <main
      className={cn(
        'mx-auto w-full max-w-[960px] px-(--page-gutter) pt-7 pb-16 max-md:pt-4',
        className
      )}
    >
      {children}
    </main>
  );
}
