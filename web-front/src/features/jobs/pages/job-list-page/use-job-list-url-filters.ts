import { useCallback, useEffect, useMemo } from 'react';
import type { OnChangeFn, SortingState } from '@tanstack/react-table';
import {
  createSerializer,
  debounce,
  parseAsBoolean,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
  type inferParserType
} from 'nuqs';

import { DEFAULT_JOB_SCOPE, JOB_SCOPE_VALUES } from '@/features/jobs/types';
import { PAGE_TAB_OPTIONS, usePageTab } from '@/hooks/use-page-tab';

import { DEFAULT_TAB, type TabKey } from './use-job-list-filters';
import { HIDEABLE_JOB_COLUMN_IDS } from './use-job-table-layout';

/** Each key is also the URL parameter; an invalid value such as `?scope=banana` reads as the default. */
const FILTER_PARSERS = {
  company: parseAsString.withDefault(''),
  role: parseAsString.withDefault(''),
  type: parseAsString.withDefault(''),
  employmentType: parseAsString.withDefault(''),
  contractType: parseAsString.withDefault(''),
  level: parseAsString.withDefault(''),
  outcome: parseAsString.withDefault(''),
  productOnly: parseAsBoolean.withDefault(false),
  appliedFrom: parseAsString.withDefault(''),
  appliedTo: parseAsString.withDefault(''),
  scope: parseAsStringLiteral(JOB_SCOPE_VALUES).withDefault(DEFAULT_JOB_SCOPE)
};

// Any string: tabs are user-defined statuses, and the list page maps an unknown one to `all`.
const TAB_PARSER = parseAsString
  .withDefault(DEFAULT_TAB)
  .withOptions(PAGE_TAB_OPTIONS);

/** Every column the table can sort by: the pinned company plus the data columns. */
const SORTABLE_COLUMN_IDS = ['company', ...HIDEABLE_JOB_COLUMN_IDS] as const;
const SORT_DIRECTIONS = ['asc', 'desc'] as const;

// Furthest stage first, newest first within a stage (see `useSortedJobs`).
const DEFAULT_SORT_ID: (typeof SORTABLE_COLUMN_IDS)[number] = 'status';
const DEFAULT_SORT_DIR: (typeof SORT_DIRECTIONS)[number] = 'desc';

// Validated on read like the filters: an unknown `?sort=` value reads as the default.
const SORT_PARSERS = {
  sort: parseAsStringLiteral(SORTABLE_COLUMN_IDS).withDefault(DEFAULT_SORT_ID),
  dir: parseAsStringLiteral(SORT_DIRECTIONS).withDefault(DEFAULT_SORT_DIR)
};

type SortValues = inferParserType<typeof SORT_PARSERS>;

export type JobFilterValues = inferParserType<typeof FILTER_PARSERS>;

const DEFAULT_FILTER_VALUES: JobFilterValues = {
  company: '',
  role: '',
  type: '',
  employmentType: '',
  contractType: '',
  level: '',
  outcome: '',
  productOnly: false,
  appliedFrom: '',
  appliedTo: '',
  scope: DEFAULT_JOB_SCOPE
};

/** Company stays on the filter bar and scope on the view controls, so neither counts. */
export function countHiddenFilters(values: JobFilterValues): number {
  return [
    values.role,
    values.level,
    values.type,
    values.employmentType,
    values.contractType,
    values.outcome,
    values.appliedFrom,
    values.appliedTo,
    values.productOnly
  ].filter(Boolean).length;
}

/** True when the filter bar's Clear all would change anything. */
export function hasActiveFilters(values: JobFilterValues): boolean {
  return values.company.trim() !== '' || countHiddenFilters(values) > 0;
}

/** Produces the query string for a set of values, defaults omitted. */
const serializeFilterState = createSerializer({
  ...FILTER_PARSERS,
  ...SORT_PARSERS,
  tab: TAB_PARSER
});

/** Typing a company name should not write a URL per keystroke. */
const TEXT_INPUT_UPDATES = debounce(300);

/** Session storage, not local: each browser tab keeps its own filters, and none outlive the tab. */
const STORAGE_KEY = 'job-tracker:job-list-filters';

/** Storage throws when disabled or full; filters are not worth breaking the page over. */
function readStoredSearch(): string {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function writeStoredSearch(search: string): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, search);
  } catch {
    // Persistence is a convenience; losing it must not break filtering.
  }
}

/** The last list search, such as `?tab=Applied&dir=asc` or `''`, for the sidebar link back to the list. */
export function getStoredListSearch(): string {
  return readStoredSearch();
}

/** The stored search a bare list URL redirects to before paint, or null when the address has one. */
export function getPersistedListSearch(): string | null {
  if (typeof window === 'undefined' || window.location.search) return null;
  return readStoredSearch() || null;
}

/** The URL holds the list state; each change is mirrored to session storage, which only seeds a bare URL. */
export function useJobListUrlFilters(): {
  filterValues: JobFilterValues;
  setFilter: <K extends keyof JobFilterValues>(
    name: K,
    value: JobFilterValues[K]
  ) => void;
  clearFilters: () => void;
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  sorting: SortingState;
  setSorting: OnChangeFn<SortingState>;
} {
  const [filterValues, setFilters] = useQueryStates(FILTER_PARSERS);
  const [activeTab, setActiveTab] = usePageTab(TAB_PARSER);
  const [sortState, setSortState] = useQueryStates(SORT_PARSERS);

  // Always one entry: the table turns off multi-sort and sort removal.
  const sorting = useMemo<SortingState>(
    () => [{ id: sortState.sort, desc: sortState.dir === 'desc' }],
    [sortState]
  );

  // Back and Forward move the tab without a setter, so storage follows the URL.
  const search = serializeFilterState({
    ...filterValues,
    ...sortState,
    tab: activeTab
  });
  useEffect(() => writeStoredSearch(search), [search]);

  const setFilter = useCallback(
    <K extends keyof JobFilterValues>(name: K, value: JobFilterValues[K]) => {
      void setFilters(
        { [name]: value } as Partial<JobFilterValues>,
        name === 'company' ? { limitUrlUpdates: TEXT_INPUT_UPDATES } : undefined
      );
    },
    [setFilters]
  );

  /** Resets every filter in one update, keeping the tab and the scope, which are not on the filter bar. */
  const clearFilters = useCallback(() => {
    void setFilters({ ...DEFAULT_FILTER_VALUES, scope: filterValues.scope });
  }, [filterValues.scope, setFilters]);

  const setSorting = useCallback<OnChangeFn<SortingState>>(
    (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      // Removal is disabled, so there is always an entry; default defensively.
      const entry = next[0] ?? { id: DEFAULT_SORT_ID, desc: true };
      const nextSort: SortValues = {
        sort: (entry.id as SortValues['sort']) ?? DEFAULT_SORT_ID,
        dir: entry.desc ? 'desc' : 'asc'
      };
      void setSortState(nextSort);
    },
    [setSortState, sorting]
  );

  return {
    filterValues,
    setFilter,
    clearFilters,
    activeTab,
    setActiveTab,
    sorting,
    setSorting
  };
}
