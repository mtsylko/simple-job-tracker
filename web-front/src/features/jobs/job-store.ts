import { create } from 'zustand';

import {
  createJob as createJobRequest,
  deleteJob as deleteJobRequest,
  listJobs,
  setJobsOutcome as setJobsOutcomeRequest,
  updateJob as updateJobRequest,
  updateJobStatus as updateJobStatusRequest,
  type JobStatusUpdate
} from '@/features/jobs/job-api';
import { type JobFormValues, type JobRow } from '@/features/jobs/types';
import { readErrorMessage } from '@/features/utils';
import i18n from '@/i18n';
import {
  trackJobClosed,
  trackJobsBulkClosed,
  trackJobCreated,
  trackJobDeleted,
  trackJobUpdated
} from '@/lib/analytics-events';
import { notify } from '@/lib/notifications';

type JobsState = {
  jobs: JobRow[];
  /** A list request is in flight. */
  isLoading: boolean;
  /** Why the list could not be loaded; a failed mutation is reported to its caller instead. */
  error: string | null;
  /** `jobs` holds a list fetched from the API. */
  hasLoaded: boolean;
  /** The list changed on the server, so the next list view refetches it behind the rows on screen. */
  isStale: boolean;
  refreshJobs: () => Promise<void>;
  /** Marks the list stale, e.g. after a taxonomy rename changes labels the list resolves from the server. */
  invalidateJobs: () => void;
  createJob: (values: JobFormValues) => Promise<JobRow>;
  updateJob: (id: string, values: JobFormValues) => Promise<void>;
  /** Runs after the row's earlier status save and resolves to the row as it was; sends nothing, resolving to `undefined`, when the row is gone or no longer shows the values in `from`. */
  updateJobStatus: (
    id: string,
    update: JobStatusUpdate,
    preview: Partial<JobRow>,
    from?: Partial<JobRow>
  ) => Promise<JobRow | undefined>;
  /** Closes the open ones as `outcome`, or reopens the closed ones with null; resolves to the rows that changed, as they were before. With `from`, sends only the rows still showing that outcome ('' for open). */
  setJobsOutcome: (
    ids: string[],
    outcome: string | null,
    from?: string
  ) => Promise<JobRow[]>;
  deleteJob: (id: string) => Promise<void>;
};

// One status save per row at a time, so quick picks reach the server, and the row, in the order they were made
const statusSaves = new Map<string, Promise<JobRow | undefined>>();

export const useJobsStore = create<JobsState>((set, get) => ({
  jobs: [],
  isLoading: false,
  error: null,
  hasLoaded: false,
  isStale: false,
  async refreshJobs() {
    if (get().isLoading) {
      return;
    }

    set({ isLoading: true, isStale: false, error: null });

    try {
      const data = await listJobs();
      set({ jobs: data, hasLoaded: true });
    } catch (caughtError) {
      const message = readErrorMessage(caughtError);
      set({ error: message });
      // The rows on screen stay; only the background refresh failed.
      if (get().hasLoaded) {
        notify.error(
          i18n.t('route.refreshErrorTitle', { ns: 'jobs' }),
          message
        );
      }
    } finally {
      set({ isLoading: false });
    }
  },
  invalidateJobs() {
    set({ isStale: true });
  },
  async createJob(values) {
    try {
      const created = await createJobRequest(values);
      set((state) => ({ jobs: [created, ...state.jobs] }));
      trackJobCreated();
      return created;
    } catch (caughtError) {
      throw new Error(readErrorMessage(caughtError));
    }
  },
  async updateJob(id, values) {
    try {
      const updated = await updateJobRequest(id, values);
      set((state) => ({
        jobs: state.jobs.map((job) => (job.id === id ? updated : job))
      }));
      trackJobUpdated();
    } catch (caughtError) {
      throw new Error(readErrorMessage(caughtError));
    }
  },
  updateJobStatus(id, update, preview, from) {
    const earlier = statusSaves.get(id) ?? Promise.resolve();
    const save = earlier
      .catch(() => undefined)
      .then(async () => {
        const before = get().jobs.find((job) => job.id === id);
        const moved =
          from &&
          (Object.keys(from) as (keyof JobRow)[]).some(
            (key) => before?.[key] !== from[key]
          );
        if (!before || moved) {
          return undefined;
        }
        set((state) => ({
          jobs: state.jobs.map((job) =>
            job.id === id ? { ...job, ...preview } : job
          )
        }));
        try {
          const updated = await updateJobStatusRequest(id, update);
          set((state) => ({
            jobs: state.jobs.map((job) => (job.id === id ? updated : job))
          }));
          if (update.outcome === undefined) trackJobUpdated();
          else trackJobClosed(update.outcome !== null);
          return before;
        } catch (caughtError) {
          // Only the preview's own fields, and only while nothing since has replaced them
          const keys = Object.keys(preview) as (keyof JobRow)[];
          set((state) => ({
            jobs: state.jobs.map((job) =>
              job.id !== id || keys.some((key) => job[key] !== preview[key])
                ? job
                : {
                    ...job,
                    ...Object.fromEntries(keys.map((key) => [key, before[key]]))
                  }
            )
          }));
          throw new Error(readErrorMessage(caughtError));
        }
      });
    statusSaves.set(id, save);
    void save
      .catch(() => undefined)
      .then(() => {
        if (statusSaves.get(id) === save) statusSaves.delete(id);
      });
    return save;
  },
  async setJobsOutcome(ids, outcome, from) {
    const before = new Map(get().jobs.map((job) => [job.id, job]));
    const sent =
      from === undefined
        ? ids
        : ids.filter((id) => before.get(id)?.outcome === from);
    if (sent.length === 0) return [];
    try {
      const changed = await setJobsOutcomeRequest(sent, outcome);
      const byId = new Map(changed.map((job) => [job.id, job]));
      set((state) => ({
        jobs: state.jobs.map((job) => byId.get(job.id) ?? job)
      }));
      trackJobsBulkClosed(outcome !== null, changed.length);
      return changed.flatMap((job) => before.get(job.id) ?? []);
    } catch (caughtError) {
      // Earlier batches may have landed, so the rows on screen can be out of date
      void get().refreshJobs();
      throw new Error(readErrorMessage(caughtError));
    }
  },
  async deleteJob(id) {
    try {
      await deleteJobRequest(id);
      set((state) => ({
        jobs: state.jobs.filter((job) => job.id !== id)
      }));
      trackJobDeleted();
    } catch (caughtError) {
      throw new Error(readErrorMessage(caughtError));
    }
  }
}));
