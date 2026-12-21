import { useTranslation } from 'react-i18next';

import { Button } from '@job-tracker/ui/components/button';
import { useAnalyticsConsentStore } from '@/lib/analytics-consent-store';
import { isAnalyticsEnabled } from '@/lib/google-analytics';

import { SignInLanguageSwitch } from './SignInLanguageSwitch';

export function SignInFooter() {
  const { t } = useTranslation('common');
  const reviewCookieConsent = useAnalyticsConsentStore((state) => state.review);

  return (
    <footer className="relative flex items-center justify-center gap-3 px-6 pb-6">
      <SignInLanguageSwitch />
      {isAnalyticsEnabled && (
        <Button
          variant="link"
          className="h-auto p-0 text-xs text-ink-3 underline hover:text-ink"
          onClick={reviewCookieConsent}
        >
          {t('cookieConsent.settings')}
        </Button>
      )}
    </footer>
  );
}
