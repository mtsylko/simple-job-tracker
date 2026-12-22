import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, FileText } from 'lucide-react';

import { EmptyState, FormPage, LoadingState } from '@job-tracker/ui/page';
import { ROUTES } from '@/app/routes';
import { Button } from '@job-tracker/ui/components/button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle
} from '@job-tracker/ui/components/card';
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
      <FormPage>
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle className="text-base">
              {t('route.loadErrorTitle')}
            </CardTitle>
            <CardDescription className="text-destructive">
              {error}
            </CardDescription>
            <div className="pt-2">
              <Button
                variant="outline"
                onClick={() => void refreshCvVersions()}
              >
                {t('route.retry')}
              </Button>
            </div>
          </CardHeader>
        </Card>
      </FormPage>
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
