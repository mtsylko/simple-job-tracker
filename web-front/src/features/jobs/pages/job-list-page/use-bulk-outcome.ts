import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { JobRow } from '@/features/jobs/types';
import { notify, notifyActionError } from '@/lib/notifications';

/** Resolves to the rows that changed, as they were before; with `from`, touches only rows still showing that outcome ('' for open). */
export type SaveJobsOutcome = (
  ids: string[],
  outcome: string | null,
  from?: string
) => Promise<JobRow[]>;

/** Closes or reopens many jobs in one request and reports it as a toast with an Undo. */
export function useBulkOutcome(onSave: SaveJobsOutcome) {
  const { t } = useTranslation('jobs');
  const [isBulkPending, setIsBulkPending] = useState(false);

  const describe = useCallback(
    (count: number, outcome: string | null) =>
      outcome
        ? t('list.bulk.closedToast', { count, outcome })
        : t('list.bulk.reopenedToast', { count }),
    [t]
  );

  // The Undo: each row back to the outcome it had, unless it has moved on since, reported without an Undo of its own
  const undoMany = useCallback(
    (before: JobRow[], picked: string | null) => {
      const idsByOutcome = new Map<string, string[]>();
      for (const job of before) {
        idsByOutcome.set(job.outcome, [
          ...(idsByOutcome.get(job.outcome) ?? []),
          job.id
        ]);
      }
      void Promise.all(
        [...idsByOutcome].map(([outcome, ids]) =>
          onSave(ids, outcome || null, picked ?? '')
        )
      )
        .then((results) => {
          const count = results.flat().length;
          if (count === 0) {
            notify.info(t('list.bulk.undoStale'));
            return;
          }
          const outcomes = [...idsByOutcome.keys()];
          notify.success(
            outcomes.length === 1
              ? describe(count, outcomes[0] || null)
              : t('list.bulk.reclosedToast', { count })
          );
        })
        .catch((error: unknown) => notifyActionError('updated', 'job', error));
    },
    [onSave, describe, t]
  );

  const setManyOutcome = useCallback(
    async (ids: string[], outcome: string | null): Promise<boolean> => {
      setIsBulkPending(true);
      try {
        const before = await onSave(ids, outcome);
        notify.success(describe(before.length, outcome), {
          undo: before.length > 0 ? () => undoMany(before, outcome) : undefined
        });
        return true;
      } catch (error) {
        notifyActionError('updated', 'job', error);
        return false;
      } finally {
        setIsBulkPending(false);
      }
    },
    [onSave, describe, undoMany]
  );

  return { isBulkPending, setManyOutcome };
}
