import { useCallback } from 'react';
import {
  parseAsStringLiteral,
  useQueryState,
  type Options,
  type UseQueryStateOptions
} from 'nuqs';

/** Each switch is a history entry, and a picked tab keeps its key even when it is the default. */
export const PAGE_TAB_OPTIONS = {
  history: 'push',
  clearOnDefault: false
} as const;

/** The `?tab=` of a page with fixed tabs; a value outside `keys` reads as `fallback`. */
export function pageTabParser<const K extends string>(
  keys: readonly K[],
  fallback: NoInfer<K>
) {
  return parseAsStringLiteral(keys)
    .withDefault(fallback)
    .withOptions(PAGE_TAB_OPTIONS);
}

/** The page's open tab; picking the open one again writes its key without a new history entry. */
export function usePageTab<K extends string>(
  parser: UseQueryStateOptions<K> & { defaultValue: K }
): [K, (next: K, options?: Options) => void] {
  const [tab, setTab] = useQueryState('tab', parser);
  const select = useCallback(
    (next: K, options?: Options) =>
      void setTab(
        next,
        options ?? (next === tab ? { history: 'replace' } : undefined)
      ),
    [setTab, tab]
  );
  return [tab, select];
}
