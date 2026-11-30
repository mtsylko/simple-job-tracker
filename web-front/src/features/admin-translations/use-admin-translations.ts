import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { TranslationOverride } from '@job-tracker/shared';

import i18n from '@/i18n';
import { queryErrorMessage } from '@/lib/query-client';
import { listTranslationOverrides } from './admin-translations-api';

export type AdminTranslationsState = {
  overrides: TranslationOverride[];
  isLoading: boolean;
  error: string | null;
};

const QUERY_KEY = ['admin-translations'];
const NONE: TranslationOverride[] = [];

function sameString(a: TranslationOverride, b: TranslationOverride): boolean {
  return (
    a.language === b.language && a.namespace === b.namespace && a.key === b.key
  );
}

export function useAdminTranslations(): AdminTranslationsState & {
  update: (saved: TranslationOverride[], removedIds: string[]) => void;
} {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: QUERY_KEY,
    queryFn: listTranslationOverrides
  });

  const update = useCallback(
    (saved: TranslationOverride[], removedIds: string[]) => {
      queryClient.setQueryData<TranslationOverride[]>(QUERY_KEY, (current) =>
        current
          ? [
              ...current.filter(
                (item) =>
                  !removedIds.includes(item.id) &&
                  !saved.some((next) => sameString(next, item))
              ),
              ...saved
            ]
          : current
      );
    },
    [queryClient]
  );

  return {
    overrides: query.data ?? NONE,
    isLoading: query.isPending,
    error: query.error
      ? queryErrorMessage(
          query.error,
          i18n.t('list.loadFailed', { ns: 'adminTranslations' })
        )
      : null,
    update
  };
}
