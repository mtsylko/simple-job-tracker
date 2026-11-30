import type { ReactNode } from 'react';

import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

type FormCardProps = {
  className?: string;
  children: ReactNode;
};

// Phones drop the card to save width; fields paint bg-background, so it takes the card's colour there to stand off the page
export function FormCard({ className, children }: FormCardProps) {
  const isMobile = useIsMobile();

  return (
    <div
      className={cn(
        isMobile
          ? '[--background:var(--card)]'
          : 'rounded-2xl border border-border bg-card p-7.5',
        className
      )}
    >
      {children}
    </div>
  );
}
