import { useOptimisticSearchParams } from 'nuqs/adapters/react-router/v7';

/** The address bar's query for a link to render, nuqs's writes past the router included. */
export function useListSearch(): string {
  const query = useOptimisticSearchParams().toString();
  return query ? `?${query}` : '';
}
