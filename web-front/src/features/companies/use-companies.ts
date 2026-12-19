import { useCallback } from 'react';
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { CompanySummary } from '@job-tracker/shared';

import i18n from '@/i18n';
import {
  notify,
  notifyActionError,
  notifyActionSuccess
} from '@/lib/notifications';
import { queryErrorMessage } from '@/lib/query-client';
import { useJobsStore } from '@/features/jobs/job-store';

import {
  deleteCompany,
  listCompanies,
  mergeCompanies,
  unblacklistCompany,
  updateBlacklistReason
} from './companies-api';
import { useBlacklistStore } from './blacklist-store';

export type CompaniesState = {
  companies: CompanySummary[];
  isLoading: boolean;
  error: string | null;
};

/** The company list, shared by this page and the names the company forms check against. */
export const companiesQuery = queryOptions({
  queryKey: ['companies'],
  queryFn: listCompanies
});

const NONE: CompanySummary[] = [];

export function useCompanies() {
  const { t } = useTranslation('companies');
  const queryClient = useQueryClient();
  const query = useQuery(companiesQuery);
  const state: CompaniesState = {
    companies: query.data ?? NONE,
    isLoading: query.isPending,
    error: query.error
      ? queryErrorMessage(
          query.error,
          i18n.t('page.loadFailed', { ns: 'companies' })
        )
      : null
  };

  // Rows stay on screen while it runs, so a write never flashes the list away.
  const reload = useCallback(
    () => queryClient.invalidateQueries({ queryKey: companiesQuery.queryKey }),
    [queryClient]
  );

  // One read after a write refreshes both this page and the marks in the applications list.
  const afterMutation = useCallback(async () => {
    await reload();
    const read = queryClient.getQueryState(companiesQuery.queryKey);
    if (read?.status === 'success' && read.data) {
      useBlacklistStore.getState().replace(read.data);
    } else {
      void useBlacklistStore.getState().reload();
    }
  }, [queryClient, reload]);

  const updateReason = useCallback(
    async (id: string, reason: string | null) => {
      await updateBlacklistReason(id, reason);
      notify.success(t('blacklist.reasonSaved'));
      await afterMutation();
    },
    [afterMutation, t]
  );

  // Run from a row with no inline error slot, so a failure is a toast and never rethrown.
  const removeFromBlacklist = useCallback(
    async (company: CompanySummary) => {
      if (!company.id) {
        return;
      }
      try {
        await unblacklistCompany(company.id);
        notify.success(t('blacklist.removed', { company: company.name }));
      } catch (error) {
        notify.error(
          t('blacklist.removeFailed', { company: company.name }),
          error instanceof Error ? error.message : undefined
        );
        return;
      }
      await afterMutation();
    },
    [afterMutation, t]
  );

  // Confirmed in a dialog, which stays open on failure so the toast is read beside it.
  const removeCompany = useCallback(
    async (company: CompanySummary & { id: string }) => {
      try {
        await deleteCompany(company.id);
      } catch (error) {
        notifyActionError('deleted', 'company', error);
        throw error;
      }
      notifyActionSuccess('deleted', 'company');
      await afterMutation();
    },
    [afterMutation]
  );

  // Confirmed in a dialog, which stays open on failure so the toast is read beside it.
  const merge = useCallback(
    async (companies: CompanySummary[], into: CompanySummary) => {
      try {
        await mergeCompanies({
          companies: companies.map((company) => company.name),
          into: into.name
        });
      } catch (error) {
        notify.error(
          t('merge.failed'),
          error instanceof Error ? error.message : undefined
        );
        // A company merged or renamed elsewhere leaves the list stale, and every retry would fail
        void reload();
        throw error;
      }
      notify.success(t('merge.done', { company: into.name }));
      // Every merged application shows the new name in the applications list
      useJobsStore.getState().invalidateJobs();
      await afterMutation();
    },
    [afterMutation, reload, t]
  );

  return {
    state,
    merge,
    removeCompany,
    updateReason,
    removeFromBlacklist,
    reload
  };
}
