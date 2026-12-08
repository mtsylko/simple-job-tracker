import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import type { JobStatusUpdate } from '@/features/jobs/job-api';
import type { JobRow } from '@/features/jobs/types';
import { notify, notifyActionError } from '@/lib/notifications';

/** A pick from the status menu, with the status's badge colour. */
export type StatusPick = { status: string; statusColor: string };

/** Resolves to the row as it stood before the save, or to `undefined` when nothing was sent. */
export type SaveJobStatus = (
  id: string,
  update: JobStatusUpdate,
  preview: Partial<JobRow>,
  from?: string
) => Promise<JobRow | undefined>;

/** Saves a pick with no confirmation: the toast's Undo puts back the status and its date. */
export function useStatusChange(onSave: SaveJobStatus) {
  const { t } = useTranslation('jobs');

  const companyOf = useCallback(
    (row: JobRow) => row.company.trim() || t('list.table.noCompany'),
    [t]
  );

  // The Undo: the status before the pick, with the date it had, unless the row has moved on since
  const undoChange = useCallback(
    (before: JobRow, picked: string) => {
      const update: JobStatusUpdate = { status: before.status };
      if (before.statusChangedAtTimestamp) {
        update.statusChangedAt = before.statusChangedAtTimestamp;
      }
      const preview = {
        status: before.status,
        statusColor: before.statusColor
      };
      void onSave(before.id, update, preview, picked)
        .then((sent) =>
          sent
            ? notify.success(
                t('list.statusMenu.moved', {
                  company: companyOf(before),
                  status: before.status
                })
              )
            : notify.info(
                t('list.statusMenu.undoStale', { company: companyOf(before) })
              )
        )
        .catch((error: unknown) => notifyActionError('updated', 'job', error));
    },
    [onSave, t, companyOf]
  );

  return useCallback(
    (row: JobRow, pick: StatusPick) => {
      if (pick.status === row.status) return;

      void onSave(row.id, { status: pick.status }, pick)
        .then((before) => {
          if (!before) return;
          notify.success(
            t('list.statusMenu.moved', {
              company: companyOf(row),
              status: pick.status
            }),
            {
              // With no status before the pick there is nothing to go back to
              undo: before.status
                ? () => undoChange(before, pick.status)
                : undefined
            }
          );
        })
        .catch((error: unknown) => notifyActionError('updated', 'job', error));
    },
    [onSave, t, companyOf, undoChange]
  );
}
