import { useCallback, useMemo } from 'react';
import type { OnChangeFn, SortingState } from '@tanstack/react-table';
import { parseAsStringLiteral, useQueryStates } from 'nuqs';

const SORT_DIRECTIONS = ['asc', 'desc'] as const;

/** The `?sort=` and `?dir=` of a list sorted by one column; a value outside `columnIds` reads as the default. */
export function sortParsers<const K extends string>(
  columnIds: readonly K[],
  defaultSort: { id: NoInfer<K>; desc: boolean }
) {
  return {
    sort: parseAsStringLiteral<string>(columnIds).withDefault(defaultSort.id),
    dir: parseAsStringLiteral(SORT_DIRECTIONS).withDefault(
      defaultSort.desc ? 'desc' : 'asc'
    )
  };
}

/** The list's sort as TanStack's one-entry state, kept in the URL so it survives a reload and the way back from a record. */
export function useSortParams(parsers: ReturnType<typeof sortParsers>) {
  const [params, setParams] = useQueryStates(parsers);

  const sorting = useMemo<SortingState>(
    () => [{ id: params.sort, desc: params.dir === 'desc' }],
    [params]
  );

  const setSorting = useCallback<OnChangeFn<SortingState>>(
    (updater) => {
      const [next] = typeof updater === 'function' ? updater(sorting) : updater;
      // The tables turn sort removal off, so an entry always comes.
      if (next) {
        void setParams({ sort: next.id, dir: next.desc ? 'desc' : 'asc' });
      }
    },
    [setParams, sorting]
  );

  return { params, sorting, setSorting };
}
