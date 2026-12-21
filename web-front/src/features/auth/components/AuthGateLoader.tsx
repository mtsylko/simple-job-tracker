import { useTranslation } from 'react-i18next';

import { Spinner } from '@job-tracker/ui/components/spinner';

/** Shown while an auth gate waits on the session probe, so a slow API never shows a blank page. */
export function AuthGateLoader() {
  const { t } = useTranslation(['auth', 'common']);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-svh flex-col items-center justify-center gap-4 bg-warm-bg"
    >
      <div className="flex items-center gap-2.5">
        <img src="/icon.svg" alt="" className="size-8 shrink-0 rounded-md" />
        <span className="text-lg font-medium tracking-display text-ink">
          {t('brand.name', { ns: 'common' })}
        </span>
      </div>

      <p className="flex items-center gap-2 text-sm text-ink-3">
        <Spinner aria-hidden="true" />
        {t('gate.checkingSession')}
      </p>
    </div>
  );
}
