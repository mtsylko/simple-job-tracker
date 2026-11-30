import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { AdminFeedback } from '@job-tracker/shared';

import i18n from '@/i18n';
import { queryErrorMessage } from '@/lib/query-client';
import { listAdminFeedback } from './admin-feedback-api';

export type AdminFeedbackState = {
  items: AdminFeedback[];
  isLoading: boolean;
  error: string | null;
};

const QUERY_KEY = ['admin-feedback'];
const NONE: AdminFeedback[] = [];

export function useAdminFeedback(): AdminFeedbackState & {
  replace: (item: AdminFeedback) => void;
} {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: QUERY_KEY, queryFn: listAdminFeedback });

  const replace = useCallback(
    (updated: AdminFeedback) => {
      queryClient.setQueryData<AdminFeedback[]>(QUERY_KEY, (items) =>
        items?.map((item) => (item.id === updated.id ? updated : item))
      );
    },
    [queryClient]
  );

  return {
    items: query.data ?? NONE,
    isLoading: query.isPending,
    error: query.error
      ? queryErrorMessage(
          query.error,
          i18n.t('list.loadFailed', { ns: 'adminFeedback' })
        )
      : null,
    replace
  };
}
