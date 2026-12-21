import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { ROUTES } from '@/app/routes';
import { Button } from '@job-tracker/ui/components/button';
import { trackLogin } from '@/lib/analytics-events';
import { keepReturnTo } from '@/lib/session-expiry';

import { GoogleIcon } from './GoogleIcon';

const LEGAL_LINK = 'text-ink-2 underline underline-offset-2 hover:text-ink';

export function SignInPanel() {
  const { t } = useTranslation('auth');

  return (
    <div className="flex w-72 max-w-full flex-col items-center text-center">
      <img src="/icon.svg" alt="" className="size-12 shrink-0" />

      <h1 className="mt-8 mb-0 text-lg font-medium text-ink">
        {t('signIn.heading')}
      </h1>

      <Button
        variant="outline"
        // `flex` overrides the variant's `inline-flex` so the button fills the column.
        className="mt-6 flex h-11 w-full gap-2.5 rounded-xl border-warm-line-2 bg-warm-surface text-sm text-ink hover:bg-warm-surface-2"
        onClick={() => {
          trackLogin();
          keepReturnTo(window.location.search);
          window.location.href = '/auth/google';
        }}
      >
        <GoogleIcon />
        {t('signIn.continueWithGoogle')}
      </Button>

      <p className="mt-8 text-balance text-xs leading-normal text-ink-3">
        <Trans
          i18nKey="signInConsent"
          ns="legal"
          components={{
            terms: <Link to={ROUTES.terms} className={LEGAL_LINK} />,
            privacy: <Link to={ROUTES.privacy} className={LEGAL_LINK} />
          }}
        />
      </p>
    </div>
  );
}
