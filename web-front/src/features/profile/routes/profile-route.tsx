import { useTranslation } from 'react-i18next';

import { Page, PageBody, PageHead } from '@job-tracker/ui/page';
import { AccountSection } from '@/features/profile/components/AccountSection';

/** Public build: the account tab alone. */
export function ProfileRoute() {
  const { t } = useTranslation('profile');

  return (
    <Page>
      <PageHead className="pb-3 sm:pb-3" title={t('page.title')} />

      <PageBody className="pt-5">
        <AccountSection />
      </PageBody>
    </Page>
  );
}
