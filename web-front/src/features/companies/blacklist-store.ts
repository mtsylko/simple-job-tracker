import { create } from 'zustand';
import {
  normalizeCompanyName,
  type CompanyBlacklist,
  type CompanySummary
} from '@job-tracker/shared';

import { listCompanies } from './companies-api';

// The blacklist marks in the applications list; every blacklist write refreshes them.
type BlacklistStore = {
  byCompany: Map<string, CompanyBlacklist>;
  isLoaded: boolean;
  /** Loads once; a no-op after the first successful load. */
  ensureLoaded: () => void;
  /** Always refetches — call after a mutation to refresh the marks. */
  reload: () => Promise<void>;
  /** Takes the marks from a company list the caller has just read. */
  replace: (companies: CompanySummary[]) => void;
};

let inFlight: Promise<void> | null = null;
// Only the newest read may land: an older one can predate the write that asked for a refresh.
let latest = 0;

function marks(companies: CompanySummary[]): Map<string, CompanyBlacklist> {
  const byCompany = new Map<string, CompanyBlacklist>();
  for (const company of companies) {
    if (company.blacklist) {
      byCompany.set(normalizeCompanyName(company.name), company.blacklist);
    }
  }
  return byCompany;
}

export const useBlacklistStore = create<BlacklistStore>((set, get) => ({
  byCompany: new Map(),
  isLoaded: false,

  ensureLoaded() {
    if (get().isLoaded || inFlight) {
      return;
    }
    void get().reload();
  },

  reload() {
    latest += 1;
    const ticket = latest;
    const request: Promise<void> = listCompanies()
      .then(
        (companies) => {
          if (ticket === latest) {
            set({ byCompany: marks(companies), isLoaded: true });
          }
        },
        () => {
          // A failed refresh keeps the old marks: stale, but the list never breaks.
        }
      )
      .finally(() => {
        if (inFlight === request) {
          inFlight = null;
        }
      });
    inFlight = request;
    return request;
  },

  replace(companies) {
    latest += 1;
    set({ byCompany: marks(companies), isLoaded: true });
  }
}));

/** The blacklisting of this company name, or null. */
export function useCompanyBlacklist(company: string): CompanyBlacklist | null {
  const key = normalizeCompanyName(company);
  return useBlacklistStore((state) =>
    key ? (state.byCompany.get(key) ?? null) : null
  );
}
