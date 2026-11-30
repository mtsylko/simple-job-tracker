import { useQuery } from '@tanstack/react-query';
import type { CompanySummary } from '@job-tracker/shared';

import { companiesQuery } from './use-companies';

const NONE: string[] = [];

function companyNames(companies: CompanySummary[]): string[] {
  return companies.map((company) => company.name);
}

/** Every company name in the list, so a form can refuse a taken one as it is typed. */
export function useCompanyNames(): string[] {
  // Without the list the server's own check still refuses a taken name
  const { data } = useQuery({ ...companiesQuery, select: companyNames });
  return data ?? NONE;
}
