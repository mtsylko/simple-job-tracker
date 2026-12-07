import { useEffect, useMemo } from 'react';

import { useTaxonomyStore } from '@/features/taxonomies/taxonomy-store';

/** The user's active outcome labels in sort order; a job row already carries its own label. */
export function useJobOutcomeOptions() {
  const outcome = useTaxonomyStore((store) => store.taxonomy.outcome);
  const ensureLoaded = useTaxonomyStore((store) => store.ensureLoaded);

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  const outcomeOptions = useMemo(
    () => outcome.options.map((option) => option.value),
    [outcome.options]
  );
  return { outcomeOptions, isLoading: outcome.isLoading };
}
