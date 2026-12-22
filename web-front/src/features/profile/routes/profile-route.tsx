import { useTranslation } from 'react-i18next';

import { Page, PageBody, PageHead } from '@job-tracker/ui/page';
import { AccountSection } from '@/features/profile/components/AccountSection';

/** Public build: the account tab alone. */
export function ProfileRoute() {
  const { t } = useTranslation('profile');

  return (
    <Page>
      <PageHead title={t('page.title')} />

      <PageBody>
        <AccountSection />
      </PageBody>
    </Page>
  );
}
