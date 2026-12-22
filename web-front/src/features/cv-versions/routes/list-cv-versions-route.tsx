import { useTranslation } from 'react-i18next';

import { LoadingState, PageError } from '@job-tracker/ui/page';
import { CvVersionsListPage } from '@/features/cv-versions/pages/cv-versions-list-page';
import { useCvVersionsStore } from '@/features/cv-versions/cv-version-store';
import { useCvVersionsLoadState } from '@/features/cv-versions/use-cv-versions-load-state';

export function ListCvVersionsRoute() {
  const { t } = useTranslation('cvVersions');
  const { cvVersions, isLoading, error, refreshCvVersions } =
    useCvVersionsLoadState();
  const deleteCvVersion = useCvVersionsStore((state) => state.deleteCvVersion);
  const toggleCvVersionEnabled = useCvVersionsStore(
    (state) => state.toggleCvVersionEnabled
  );

  if (isLoading) {
    return <LoadingState page label={t('route.loadingList')} />;
  }

  if (error) {
    return (
      <PageError
        title={t('route.loadListErrorTitle')}
        error={error}
        retry={{
          label: t('route.retry'),
          onClick: () => void refreshCvVersions()
        }}
      />
    );
  }

  return (
    <CvVersionsListPage
      cvVersions={cvVersions}
      onDelete={deleteCvVersion}
      onToggleEnabled={toggleCvVersionEnabled}
    />
  );
}
