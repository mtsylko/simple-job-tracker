import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import type { JobStatusUpdate } from '@/features/jobs/job-api';
import type { JobRow } from '@/features/jobs/types';
import { notify, notifyActionError } from '@/lib/notifications';

/** Closes the application as this outcome, or reopens it with ''. */
export type OutcomePick = { outcome: string };

/** Moves the application to this status, shown in its badge colour. */
export type StagePick = { status: string; statusColor: string };

/** A pick from a row's menus: a status or an outcome. */
export type StatusPick = StagePick | OutcomePick;

/** Resolves to the row as it stood before the save, or to `undefined` when nothing was sent. */
export type SaveJobStatus = (
  id: string,
  update: JobStatusUpdate,
  preview: Partial<JobRow>,
  from?: Partial<JobRow>
) => Promise<JobRow | undefined>;

function toUpdate(pick: StatusPick): JobStatusUpdate {
  return 'status' in pick
    ? { status: pick.status }
    : { outcome: pick.outcome || null };
}

/** The fields a pick sets on the row, as the row shows them. */
function toPreview(pick: StatusPick): Partial<JobRow> {
  return 'status' in pick
    ? { status: pick.status, statusColor: pick.statusColor }
    : { outcome: pick.outcome };
}

/** The field a pick changes, which the row must still show for its Undo to apply. */
function shownBy(pick: StatusPick): Partial<JobRow> {
  return 'status' in pick ? { status: pick.status } : { outcome: pick.outcome };
}

function isCurrent(row: JobRow, pick: StatusPick): boolean {
  return 'status' in pick
    ? pick.status === row.status
    : pick.outcome === row.outcome;
}

/** What the row held, of the same kind as the pick. */
function pickOf(row: JobRow, like: StatusPick): StatusPick {
  return 'status' in like
    ? { status: row.status, statusColor: row.statusColor }
    : { outcome: row.outcome };
}

/** Saves a pick with no confirmation: the toast's Undo puts back the row's value, and a status its date. */
export function useStatusChange(onSave: SaveJobStatus) {
  const { t } = useTranslation('jobs');

  const describe = useCallback(
    (row: JobRow, pick: StatusPick) => {
      const company = row.company.trim() || t('list.table.noCompany');
      if ('status' in pick) {
        return t('list.statusMenu.moved', { company, status: pick.status });
      }
      return pick.outcome
        ? t('list.statusMenu.closed', { company, outcome: pick.outcome })
        : t('list.statusMenu.reopened', { company });
    },
    [t]
  );

  // The Undo: the value before the pick, with the status date it had, unless the row has moved on since
  const undoChange = useCallback(
    (before: JobRow, picked: StatusPick) => {
      const previous = pickOf(before, picked);
      const update = toUpdate(previous);
      if ('status' in previous && before.statusChangedAtTimestamp) {
        update.statusChangedAt = before.statusChangedAtTimestamp;
      }
      void onSave(before.id, update, toPreview(previous), shownBy(picked))
        .then((sent) =>
          sent
            ? notify.success(describe(before, previous))
            : notify.info(
                t('list.statusMenu.undoStale', {
                  company: before.company.trim() || t('list.table.noCompany')
                })
              )
        )
        .catch((error: unknown) => notifyActionError('updated', 'job', error));
    },
    [onSave, t, describe]
  );

  return useCallback(
    (row: JobRow, pick: StatusPick) => {
      if (isCurrent(row, pick)) return;

      void onSave(row.id, toUpdate(pick), toPreview(pick))
        .then((before) => {
          if (!before) return;
          // With no status before the pick there is nothing to go back to
          const canUndo = !('status' in pick) || before.status !== '';
          notify.success(describe(row, pick), {
            undo: canUndo ? () => undoChange(before, pick) : undefined
          });
        })
        .catch((error: unknown) => notifyActionError('updated', 'job', error));
    },
    [onSave, describe, undoChange]
  );
}
