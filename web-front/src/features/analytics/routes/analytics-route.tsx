import { useTranslation } from 'react-i18next';

import { LoadingState, PageError } from '@job-tracker/ui/page';
import { useCvVersionsLoadState } from '@/features/cv-versions/use-cv-versions-load-state';
import { useJobsLoadState } from '@/features/jobs/use-jobs-load-state';
import { AnalyticsPage } from '@/features/analytics/pages/analytics-page';

export function AnalyticsRoute() {
  const { t } = useTranslation('analytics');
  const { jobs, isLoading, error, refreshJobs } = useJobsLoadState();
  const { cvVersions } = useCvVersionsLoadState();

  if (isLoading) {
    return <LoadingState page label={t('route.loading')} />;
  }

  if (error) {
    return (
      <PageError
        title={t('route.errorTitle')}
        error={error}
        retry={{ label: t('route.retry'), onClick: () => void refreshJobs() }}
      />
    );
  }

  return <AnalyticsPage jobs={jobs} cvVersions={cvVersions} />;
}
