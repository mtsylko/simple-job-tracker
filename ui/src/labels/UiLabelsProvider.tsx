import { useMemo, type ReactNode } from 'react';

import { UiLabelsContext, useUiLabels, type UiLabels } from './labels';

/** Gives the package's components the app's words; a component it leaves out keeps the words of the provider above, English at the top. */
export function UiLabelsProvider({
  labels,
  children
}: {
  labels: Partial<UiLabels>;
  children: ReactNode;
}) {
  const inherited = useUiLabels();
  const value = useMemo(
    () => ({ ...inherited, ...labels }),
    [inherited, labels]
  );

  return <UiLabelsContext value={value}>{children}</UiLabelsContext>;
}
