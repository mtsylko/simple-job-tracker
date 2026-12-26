import { useMemo } from 'react';
import { normalizeCompanyName } from '@job-tracker/shared';

import { isClosed, type JobRow, type JobScope } from '@/features/jobs/types';
import type { JobFilterValues } from '@/features/jobs/pages/job-list-page/use-job-list-url-filters';
import { useJobOutcomeOptions } from '@/features/jobs/use-job-outcome-options';
import { useJobTaxonomyOptions } from '@/features/jobs/use-job-taxonomy-options';

export const ALL_TAB = 'all';

/** `ALL_TAB` or a status value flagged `showAsTab`. */
export type TabKey = string;

export const DEFAULT_TAB: TabKey = ALL_TAB;

/** Applied before the tabs, so the tab counts describe the rows on screen. */
export function useScopedJobs(jobs: JobRow[], scope: JobScope): JobRow[] {
  return useMemo(() => {
    if (scope === 'all') return jobs;
    const wantClosed = scope === 'closed';
    return jobs.filter((job) => isClosed(job) === wantClosed);
  }, [jobs, scope]);
}

export function filterByTab(jobs: JobRow[], tab: TabKey): JobRow[] {
  return tab === ALL_TAB ? jobs : jobs.filter((job) => job.status === tab);
}

/** Only `tabStatuses` and `all` get a count; a job in any other status counts toward `all` alone. */
export function useTabCounts(
  jobs: JobRow[],
  tabStatuses: string[]
): Record<TabKey, number> {
  return useMemo(() => {
    const counts: Record<TabKey, number> = { [ALL_TAB]: jobs.length };
    for (const status of tabStatuses) {
      counts[status] = 0;
    }
    for (const job of jobs) {
      if (job.status in counts && job.status !== ALL_TAB) {
        counts[job.status] += 1;
      }
    }
    return counts;
  }, [jobs, tabStatuses]);
}

/** The values the jobs hold, trimmed, without repeats, in alphabetical order. */
function toFilterOptions(values: string[]): string[] {
  return Array.from(
    new Set(
      values.map((value) => value.trim()).filter((value) => value.length > 0)
    )
  ).sort((a, b) => a.localeCompare(b));
}

/** Empty for "all", the user's whole list in their order, then any value a job holds that the list no longer has. */
function listFilterOptions(list: string[], held: string[]): string[] {
  return [
    '',
    ...list,
    ...toFilterOptions(held).filter((option) => !list.includes(option))
  ];
}

export function useJobFilterOptions(jobs: JobRow[]) {
  const taxonomy = useJobTaxonomyOptions();
  const { outcomeOptions: outcomeList } = useJobOutcomeOptions();

  return useMemo(
    () => ({
      roleOptions: listFilterOptions(
        taxonomy.roleOptions,
        jobs.map((job) => job.role)
      ),
      typeOptions: listFilterOptions(
        taxonomy.typeOptions,
        jobs.map((job) => job.type)
      ),
      employmentTypeOptions: listFilterOptions(
        taxonomy.employmentTypeOptions,
        jobs.map((job) => job.employmentType)
      ),
      contractTypeOptions: listFilterOptions(
        taxonomy.contractTypeOptions,
        jobs.map((job) => job.contractType)
      ),
      levelOptions: listFilterOptions(
        taxonomy.levelOptions,
        jobs.map((job) => job.level)
      ),
      outcomeOptions: listFilterOptions(
        outcomeList,
        jobs.map((job) => job.outcome)
      )
    }),
    [jobs, taxonomy, outcomeList]
  );
}

export function useFilteredJobs(
  jobs: JobRow[],
  activeTab: TabKey,
  filterValues: JobFilterValues
): JobRow[] {
  return useMemo(() => {
    const {
      company,
      role,
      type,
      employmentType,
      contractType,
      level,
      outcome,
      productOnly,
      appliedFrom,
      appliedTo
    } = filterValues;
    // Normalized like the companies page, so its counts match what a company link shows.
    const companyQuery = normalizeCompanyName(company);

    const matchers: Array<(job: JobRow) => boolean> = [
      (job) =>
        !companyQuery ||
        normalizeCompanyName(job.company).includes(companyQuery),
      (job) => !role || job.role === role,
      (job) => !type || job.type === type,
      (job) => !employmentType || job.employmentType === employmentType,
      (job) => !contractType || job.contractType === contractType,
      (job) => !level || job.level === level,
      (job) => !outcome || job.outcome === outcome,
      (job) => !productOnly || job.isProductCompany,
      (job) => !appliedFrom || job.appliedAt >= appliedFrom,
      (job) => !appliedTo || job.appliedAt <= appliedTo
    ];

    return filterByTab(jobs, activeTab).filter((job) =>
      matchers.every((match) => match(job))
    );
  }, [jobs, activeTab, filterValues]);
}
