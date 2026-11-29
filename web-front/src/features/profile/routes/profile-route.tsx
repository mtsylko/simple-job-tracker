import { useTranslation } from 'react-i18next';

import { AccountSection } from '@/features/profile/components/AccountSection';

/** Public build: the candidate profile and answer bank serve the extension, so only the account tab is left. */
export function ProfileRoute() {
  const { t } = useTranslation('profile');

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 pb-3 pt-5 sm:px-7 sm:pt-7">
        <div className="flex min-h-9 items-center">
          <h1 className="m-0 text-2xl font-medium leading-tight tracking-display text-foreground [text-box:cap_alphabetic]">
            {t('page.title')}
          </h1>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-20 pt-5 sm:px-7">
        <AccountSection />
      </div>
    </main>
  );
}
