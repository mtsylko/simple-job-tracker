import { create } from 'zustand';
import type { JobStatusOption, JobTaxonomyOption } from '@job-tracker/shared';

import {
  jobContractTypeTaxonomy,
  jobEmploymentTypeTaxonomy,
  jobLevelTaxonomy,
  jobOutcomeTaxonomy,
  jobRoleTaxonomy,
  jobStatusTaxonomy,
  jobTypeTaxonomy,
  type TaxonomyOptionClient
} from '@/features/jobs/job-api';
import i18n from '@/i18n';
import { getViewAs } from '@/lib/view-as';

import type { TaxonomyKind, TaxonomyListState } from './use-taxonomy-lists';
import type { StatusListState } from './use-status-list';

// Kept in localStorage so a revisit paints real rows, not a skeleton; a background read corrects them.
const CACHE_PREFIX = 'jt.taxonomy-cache.';

// The account the cache belongs to; null until the session is known and while viewing another account.
let cacheOwner: string | null = null;

function readCache<T>(key: string): T | null {
  if (!cacheOwner) {
    return null;
  }
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${cacheOwner}.${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, value: unknown): void {
  if (!cacheOwner) {
    return;
  }
  try {
    localStorage.setItem(
      `${CACHE_PREFIX}${cacheOwner}.${key}`,
      JSON.stringify(value)
    );
  } catch {
    // Ignore quota / serialization failures — the cache is best-effort.
  }
}

/** Removes cached lists of every account but `keep`, including the unkeyed ones of older builds. */
function removeCachedLists(keep: string | null): void {
  try {
    for (const key of Object.keys(localStorage)) {
      const kept = keep !== null && key.startsWith(`${CACHE_PREFIX}${keep}.`);
      if (key.startsWith(CACHE_PREFIX) && !kept) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Storage blocked: nothing was cached either.
  }
}

/** Drops every cached list, so none outlives a sign-out or a deleted account. */
export function clearTaxonomyCache(): void {
  cacheOwner = null;
  removeCachedLists(null);
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message.trim().length > 0
    ? error.message
    : fallback;
}

const LIST_CLIENTS: Record<TaxonomyKind, TaxonomyOptionClient> = {
  role: jobRoleTaxonomy,
  level: jobLevelTaxonomy,
  type: jobTypeTaxonomy,
  employmentType: jobEmploymentTypeTaxonomy,
  contractType: jobContractTypeTaxonomy,
  outcome: jobOutcomeTaxonomy
};

const TAXONOMY_KINDS: TaxonomyKind[] = [
  'role',
  'level',
  'type',
  'employmentType',
  'contractType',
  'outcome'
];

function initTaxonomyState(kind: TaxonomyKind): TaxonomyListState {
  return {
    options: readCache<JobTaxonomyOption[]>(kind) ?? [],
    isLoading: true,
    error: null
  };
}

function initStatusState(): StatusListState {
  return {
    options: readCache<JobStatusOption[]>('status') ?? [],
    isLoading: true,
    error: null
  };
}

// Shared by the boot warm-up and a consumer mounting at once; cleared on settle, so a later mount reloads.
let inFlight: Promise<void> | null = null;

type TaxonomyStore = {
  taxonomy: Record<TaxonomyKind, TaxonomyListState>;
  status: StatusListState;
  bindUser: (userId: string) => void;
  ensureLoaded: () => void;
  reloadTaxonomy: (kind: TaxonomyKind) => Promise<void>;
  reloadStatus: () => Promise<void>;
  setTaxonomyOptions: (
    kind: TaxonomyKind,
    options: JobTaxonomyOption[]
  ) => void;
  setStatusOptions: (options: JobStatusOption[]) => void;
};

function initTaxonomies(): Record<TaxonomyKind, TaxonomyListState> {
  return {
    role: initTaxonomyState('role'),
    level: initTaxonomyState('level'),
    type: initTaxonomyState('type'),
    employmentType: initTaxonomyState('employmentType'),
    contractType: initTaxonomyState('contractType'),
    outcome: initTaxonomyState('outcome')
  };
}

export const useTaxonomyStore = create<TaxonomyStore>((set, get) => ({
  taxonomy: initTaxonomies(),
  status: initStatusState(),

  // Called once the session is known, before the layout reads any list.
  bindUser(userId) {
    const owner = getViewAs() ? null : userId;
    if (owner === cacheOwner) {
      return;
    }
    cacheOwner = owner;
    removeCachedLists(owner);
    set({ taxonomy: initTaxonomies(), status: initStatusState() });
  },

  ensureLoaded() {
    if (inFlight) {
      return;
    }
    inFlight = Promise.all([
      ...TAXONOMY_KINDS.map((kind) => get().reloadTaxonomy(kind)),
      get().reloadStatus()
    ])
      .then(() => undefined)
      .finally(() => {
        inFlight = null;
      });
  },

  async reloadTaxonomy(kind) {
    try {
      const options = await LIST_CLIENTS[kind].list();
      writeCache(kind, options);
      set((state) => ({
        taxonomy: {
          ...state.taxonomy,
          [kind]: { options, isLoading: false, error: null }
        }
      }));
    } catch (error) {
      set((state) => {
        const prev = state.taxonomy[kind];
        return {
          taxonomy: {
            ...state.taxonomy,
            [kind]: {
              options: prev.options,
              isLoading: false,
              // A failed refresh keeps the stale rows; the error shows only when nothing is cached.
              error:
                prev.options.length > 0
                  ? null
                  : errorMessage(
                      error,
                      i18n.t('loadError', { ns: 'taxonomies' })
                    )
            }
          }
        };
      });
    }
  },

  async reloadStatus() {
    try {
      const options = await jobStatusTaxonomy.list();
      writeCache('status', options);
      set({ status: { options, isLoading: false, error: null } });
    } catch (error) {
      set((state) => {
        const prev = state.status;
        return {
          status: {
            options: prev.options,
            isLoading: false,
            error:
              prev.options.length > 0
                ? null
                : errorMessage(
                    error,
                    i18n.t('loadStatusesError', { ns: 'taxonomies' })
                  )
          }
        };
      });
    }
  },

  // Optimistic reorder: cached at once, so a reload keeps the new order before the server answers.
  setTaxonomyOptions(kind, options) {
    writeCache(kind, options);
    set((state) => ({
      taxonomy: {
        ...state.taxonomy,
        [kind]: { ...state.taxonomy[kind], options }
      }
    }));
  },

  setStatusOptions(options) {
    writeCache('status', options);
    set((state) => ({ status: { ...state.status, options } }));
  }
}));
