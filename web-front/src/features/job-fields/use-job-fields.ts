import { useCallback } from 'react';
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateJobFieldInput,
  JobFieldDefinition,
  UpdateJobFieldInput
} from '@job-tracker/shared';

import i18n from '@/i18n';

import {
  createJobField,
  deleteJobField,
  listJobFields,
  updateJobField
} from '@/features/jobs/job-api';
import { useJobsStore } from '@/features/jobs/job-store';
import { notifyActionError, notifyActionSuccess } from '@/lib/notifications';
import { queryErrorMessage } from '@/lib/query-client';

import { activeDefinitions } from './active-definitions';

export type JobFieldsState = {
  definitions: JobFieldDefinition[];
  isLoading: boolean;
  error: string | null;
};

/** The active definitions, read by this page and by the application form. */
export const jobFieldsQuery = queryOptions({
  queryKey: ['job-fields'],
  queryFn: async () => activeDefinitions(await listJobFields())
});

const NONE: JobFieldDefinition[] = [];

export function useJobFields() {
  const queryClient = useQueryClient();
  const query = useQuery(jobFieldsQuery);
  const state: JobFieldsState = {
    definitions: query.data ?? NONE,
    isLoading: query.isPending,
    error: query.error
      ? queryErrorMessage(
          query.error,
          i18n.t('page.loadFailed', { ns: 'jobFields' })
        )
      : null
  };

  // The form reads the same query, so it renders the change on its next open.
  const afterMutation = useCallback(
    () => queryClient.invalidateQueries({ queryKey: jobFieldsQuery.queryKey }),
    [queryClient]
  );

  const add = useCallback(
    async (input: CreateJobFieldInput) => {
      await createJobField(input);
      notifyActionSuccess('created', 'jobField');
      await afterMutation();
    },
    [afterMutation]
  );

  const update = useCallback(
    async (id: string, input: UpdateJobFieldInput) => {
      await updateJobField(id, input);
      notifyActionSuccess('updated', 'jobField');
      // A new type rewrites values on applications the list may hold
      if (input.type) useJobsStore.getState().invalidateJobs();
      await afterMutation();
    },
    [afterMutation]
  );

  // Remove is triggered from a row with no inline error slot, so its outcome is a
  // toast and it is never rethrown.
  const remove = useCallback(
    async (id: string) => {
      try {
        await deleteJobField(id);
        notifyActionSuccess('deleted', 'jobField');
      } catch (error) {
        notifyActionError('deleted', 'jobField', error);
        return;
      }
      await afterMutation();
    },
    [afterMutation]
  );

  return { state, add, update, remove };
}
