import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, FileText } from 'lucide-react';

import { ROUTES } from '@/app/routes';
import { EmptyState } from '@/components/EmptyState';
import { LoadingState } from '@/components/LoadingState';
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
      <main className="mx-auto w-full max-w-6xl py-8 md:py-10">
        <section className="w-full max-w-3xl">
          <Card>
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
        </section>
      </main>
    );
  }

  if (!cvVersion) {
    return (
      <main className="mx-auto w-full max-w-[960px] px-4 py-7 sm:px-7">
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
      </main>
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
