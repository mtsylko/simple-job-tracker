import { useQuery } from '@tanstack/react-query';
import type { JobFieldDefinition } from '@job-tracker/shared';

import { jobFieldsQuery } from '@/features/job-fields/use-job-fields';

const NONE: JobFieldDefinition[] = [];

/**
 * The user's field definitions rarely change, so the form reads them once per session
 * and the Custom fields page refreshes them after a change. The custom fields sit at the
 * end of the form, so a late arrival appends rather than reshuffling.
 */
export function useJobFieldDefinitions() {
  const query = useQuery({ ...jobFieldsQuery, staleTime: Infinity });

  // A missing or unreachable list just means no custom fields, not worth interrupting the form for
  return { definitions: query.data ?? NONE, isReady: !query.isPending };
}
