import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

/** Grouped values are user-authored labels already; only a blank value needs copy of its own. */
export function useGroupLabel() {
  const { t } = useTranslation('jobs');

  return useCallback(
    (columnId: string, value: unknown): string => {
      const raw = String(value ?? '').trim();

      if (columnId === 'company') return raw || t('list.table.noCompany');
      if (!raw) return t('list.table.groupNoValue');
      return raw;
    },
    [t]
  );
}
