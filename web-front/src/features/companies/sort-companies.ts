import type { SortingState } from '@tanstack/react-table';
import type { CompanySummary } from '@job-tracker/shared';

import { sortParsers } from '@/hooks/use-sort-params';

const SORT_VALUES = {
  name: (company: CompanySummary) => company.name,
  applicationCount: (company: CompanySummary) => company.applicationCount,
  lastAppliedAt: (company: CompanySummary) => company.lastAppliedAt ?? ''
};

type CompanySortId = keyof typeof SORT_VALUES;

// A–Z, the order the API lists them in.
export const COMPANY_SORT_PARSERS = sortParsers(
  Object.keys(SORT_VALUES) as CompanySortId[],
  {
    id: 'name',
    desc: false
  }
);

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'base'
});

/** The sort is stable, so companies with equal values stay in the API's A–Z order. */
export function sortCompanies(
  companies: CompanySummary[],
  [sort]: SortingState
): CompanySummary[] {
  const getValue = SORT_VALUES[sort?.id as CompanySortId];
  if (!getValue) return companies;
  const sign = sort.desc ? -1 : 1;
  return [...companies].sort((a, b) => {
    const va = getValue(a);
    const vb = getValue(b);
    return (
      sign *
      (typeof va === 'number' && typeof vb === 'number'
        ? va - vb
        : collator.compare(String(va), String(vb)))
    );
  });
}
