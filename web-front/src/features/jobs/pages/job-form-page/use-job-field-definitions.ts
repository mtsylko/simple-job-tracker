import { useQuery } from '@tanstack/react-query';
import type { JobFieldDefinition } from '@job-tracker/shared';

import { jobFieldsQuery } from '@/features/job-fields/use-job-fields';

const NONE: JobFieldDefinition[] = [];

/** Never stale while cached; the Custom fields page invalidates it after each change. */
export function useJobFieldDefinitions() {
  const query = useQuery({ ...jobFieldsQuery, staleTime: Infinity });

  // A missing or unreachable list just means no custom fields, not worth interrupting the form for
  return { definitions: query.data ?? NONE, isReady: !query.isPending };
}
