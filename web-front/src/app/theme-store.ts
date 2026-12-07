import { create } from 'zustand';

import {
  applyTheme,
  readStoredMode,
  resolveTheme,
  storeMode,
  watchSystemTheme,
  type ResolvedTheme,
  type ThemeMode
} from '@/app/theme';

type ThemeState = {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
};

const initialMode = readStoredMode();

export const useThemeStore = create<ThemeState>((set) => ({
  mode: initialMode,
  resolved: resolveTheme(initialMode),
  setMode(mode) {
    const resolved = resolveTheme(mode);

    storeMode(mode);
    applyTheme(resolved);
    set({ mode, resolved });
  }
}));

// At module scope, so the OS listener is registered once per page load, not per subscriber.
watchSystemTheme((systemTheme) => {
  if (useThemeStore.getState().mode !== 'system') {
    return;
  }

  applyTheme(systemTheme);
  useThemeStore.setState({ resolved: systemTheme });
});
