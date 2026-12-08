import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { resolveAccentHex } from '@/features/jobs/status-badge-colors';
import type { JobRow } from '@/features/jobs/types';
import { useJobStatusOptions } from '@/features/jobs/use-job-status-options';

import type { StatusPick } from './use-status-change';

/** The statuses the status menu and the phone sheet offer, each with its badge colour. */
export function useStatusChoices(): StatusPick[] {
  const { statusOptions } = useJobStatusOptions();

  return useMemo(
    () =>
      statusOptions.map((option) => ({
        status: option.value,
        statusColor: resolveAccentHex(option.color)
      })),
    [statusOptions]
  );
}

/** The pill's name, which also names its menu: the company and status, and the outcome when the pill shows it. */
export function useStatusPillLabel(row: JobRow, showOutcome: boolean): string {
  const { t } = useTranslation('jobs');
  const company = row.company.trim() || t('list.table.noCompany');
  return showOutcome && row.outcome
    ? t('list.statusMenu.triggerClosed', {
        company,
        status: row.status,
        outcome: row.outcome
      })
    : t('list.statusMenu.trigger', { company, status: row.status });
}
