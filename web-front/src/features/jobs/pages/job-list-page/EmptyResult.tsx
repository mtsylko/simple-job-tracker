import { SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { EmptyState, type EmptyStateAction } from '@/components/EmptyState';
import { cn } from '@job-tracker/ui/lib/utils';

export const EmptyResult = ({
  action,
  className
}: {
  /** Undoes what hid the rows: the filters, or the scope; absent when a tab did. */
  action?: EmptyStateAction;
  className?: string;
}) => {
  const { t } = useTranslation('jobs');

  return (
    // Sticky so the message stays in view when the header above it is scrolled sideways
    <EmptyState
      className={cn('sticky left-0', className)}
      icon={SearchX}
      title={t('list.table.noMatch')}
      action={action}
    />
  );
};
