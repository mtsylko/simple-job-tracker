import { useQuery } from '@tanstack/react-query';
import type { AdminUserSummary } from '@job-tracker/shared';

import i18n from '@/i18n';
import { queryErrorMessage } from '@/lib/query-client';
import { listAdminUsers } from './admin-users-api';

export type AdminUsersState = {
  users: AdminUserSummary[];
  isLoading: boolean;
  error: string | null;
};

const NONE: AdminUserSummary[] = [];

export function useAdminUsers(): AdminUsersState {
  const query = useQuery({
    queryKey: ['admin-users'],
    queryFn: listAdminUsers
  });

  return {
    users: query.data ?? NONE,
    isLoading: query.isPending,
    error: query.error
      ? queryErrorMessage(
          query.error,
          i18n.t('list.loadFailed', { ns: 'adminUsers' })
        )
      : null
  };
}
