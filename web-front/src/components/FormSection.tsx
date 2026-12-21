import type { ComponentProps } from 'react';

import { FieldLegend } from '@job-tracker/ui/components/field';
import { useIsMobile } from '@job-tracker/ui/hooks/use-mobile';
import { cn } from '@job-tracker/ui/lib/utils';

// Phones have no room for section names, so there the legend is for screen readers only
export function FormSectionLegend({
  className,
  ...props
}: ComponentProps<typeof FieldLegend>) {
  const isMobile = useIsMobile();

  // The keys mount a new legend on a resize: Chrome loses the fields when one legend leaves or rejoins the flow
  return isMobile ? (
    <FieldLegend key="phone" className={cn(className, 'sr-only')} {...props} />
  ) : (
    <FieldLegend key="desktop" className={className} {...props} />
  );
}

// Phones drop the rule: the sections run on with the same gap as the fields inside them
export function FormSectionDivider() {
  const isMobile = useIsMobile();

  return isMobile ? (
    <div className="h-4" />
  ) : (
    <div className="my-6 border-t border-border" />
  );
}
