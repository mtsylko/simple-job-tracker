import type { ReactNode } from 'react';

import { UiLabelsProvider } from '@mtsylko/ui/labels';
import { useTranslatedUiLabels } from '@/lib/ui-labels';

/** Hands `@mtsylko/ui` the UI language's words; a language switch re-renders only the components that show them. */
export function AppUiLabelsProvider({ children }: { children: ReactNode }) {
  const labels = useTranslatedUiLabels();

  return <UiLabelsProvider labels={labels}>{children}</UiLabelsProvider>;
}
