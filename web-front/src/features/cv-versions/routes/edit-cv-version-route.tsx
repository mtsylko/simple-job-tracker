import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, FileText } from 'lucide-react';

import {
  EmptyState,
  FormPage,
  LoadingState,
  PageError
} from '@job-tracker/ui/page';
import { ROUTES } from '@/app/routes';
import { CvVersionFormPage } from '@/features/cv-versions/pages/cv-version-form-page';
import { useCvVersionsStore } from '@/features/cv-versions/cv-version-store';
import type { CvVersionFormValues } from '@/features/cv-versions/types';
import { useCvVersionsLoadState } from '@/features/cv-versions/use-cv-versions-load-state';
import { notifyActionSuccess } from '@/lib/notifications';

export function EditCvVersionRoute() {
  const navigate = useNavigate();
  const { t } = useTranslation('cvVersions');
  const { cvVersions, isLoading, error, refreshCvVersions } =
    useCvVersionsLoadState();
  const updateCvVersion = useCvVersionsStore((state) => state.updateCvVersion);
  const { id: cvVersionId = '' } = useParams();
  const cvVersion = cvVersions.find((item) => item.id === cvVersionId);

  if (isLoading) {
    return <LoadingState page label={t('route.loading')} />;
  }

  if (error && !cvVersion) {
    return (
      <PageError
        title={t('route.loadErrorTitle')}
        error={error}
        retry={{
          label: t('route.retry'),
          onClick: () => void refreshCvVersions()
        }}
        back={{
          label: t('form.backToCvVersions'),
          onClick: () => {
            // The list waits for a retry too, so without this it opens on the same failure
            void refreshCvVersions();
            handleCancel();
          }
        }}
      />
    );
  }

  if (!cvVersion) {
    return (
      <FormPage>
        <EmptyState
          framed
          pageHeading
          icon={FileText}
          title={t('route.notFoundTitle')}
          hint={t('route.notFoundBody')}
          action={{
            label: t('form.backToCvVersions'),
            icon: ArrowLeft,
            onClick: () => navigate(ROUTES.cvVersions)
          }}
        />
      </FormPage>
    );
  }

  async function handleSubmit(values: CvVersionFormValues) {
    await updateCvVersion(cvVersionId, values);
  }

  function handleSaved() {
    notifyActionSuccess('updated', 'cvVersion');
    navigate(ROUTES.cvVersions);
  }

  function handleCancel() {
    navigate(ROUTES.cvVersions);
  }

  return (
    <CvVersionFormPage
      key={`cv-version-edit-${cvVersionId}-${cvVersion?.id ?? 'unloaded'}`}
      mode="edit"
      cvVersion={cvVersion}
      onSubmit={handleSubmit}
      onSaved={handleSaved}
      onCancel={handleCancel}
    />
  );
}
