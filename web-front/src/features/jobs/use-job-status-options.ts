import { useEffect } from 'react';

import { useTaxonomyStore } from '@/features/taxonomies/taxonomy-store';

/** From the shared taxonomy store, so a revisit paints the cached statuses on its first frame. */
export function useJobStatusOptions() {
  const status = useTaxonomyStore((store) => store.status);
  const ensureLoaded = useTaxonomyStore((store) => store.ensureLoaded);

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  return { statusOptions: status.options, isLoading: status.isLoading };
}
