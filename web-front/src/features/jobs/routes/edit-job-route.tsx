import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Briefcase } from 'lucide-react';

import { EmptyState, FormPage, LoadingState } from '@job-tracker/ui/page';
import { ROUTES } from '@/app/routes';
import { Button } from '@job-tracker/ui/components/button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle
} from '@job-tracker/ui/components/card';
import { useCvVersionsLoadState } from '@/features/cv-versions/use-cv-versions-load-state';
import { useJobsStore } from '@/features/jobs/job-store';
import { JobFormPage } from '@/features/jobs/pages/job-form-page';
import { type JobFormValues } from '@/features/jobs/types';
import { useJobTaxonomyOptions } from '@/features/jobs/use-job-taxonomy-options';
import { useJobsLoadState } from '@/features/jobs/use-jobs-load-state';
import { notifyActionSuccess } from '@/lib/notifications';

export function EditJobRoute() {
  const navigate = useNavigate();
  // Carries the list filters the user came in with back to the list.
  const { search: listSearch } = useLocation();
  const { t } = useTranslation('jobs');
  const { jobs, isLoading, isFetching, error, refreshJobs } =
    useJobsLoadState();
  const { cvVersions } = useCvVersionsLoadState();
  const taxonomyOptions = useJobTaxonomyOptions();
  const updateJob = useJobsStore((state) => state.updateJob);
  const { id: jobId = '' } = useParams();
  const job = jobs.find((item) => item.id === jobId);
  const companyOptions = useMemo(
    () =>
      Array.from(
        new Set(
          jobs
            .map((item) => item.company.trim())
            .filter((company) => company.length > 0)
        )
      ).sort((first, second) => first.localeCompare(second)),
    [jobs]
  );
  const cvOptions = useMemo(
    () =>
      cvVersions
        .filter((cv) => cv.enabled)
        .map((cv) => cv.name.trim())
        .filter((name) => name.length > 0),
    [cvVersions]
  );

  // A job missing from a list being refetched may be the one just saved elsewhere.
  if (isLoading || (!job && isFetching)) {
    return <LoadingState page label={t('route.loadingJob')} />;
  }

  if (error) {
    return (
      <FormPage>
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle className="text-base">
              {t('route.loadJobErrorTitle')}
            </CardTitle>
            <CardDescription className="text-destructive">
              {error}
            </CardDescription>
            <div className="pt-2">
              <Button variant="outline" onClick={() => void refreshJobs()}>
                {t('route.retry')}
              </Button>
            </div>
          </CardHeader>
        </Card>
      </FormPage>
    );
  }

  if (!job) {
    return (
      <FormPage>
        <EmptyState
          framed
          pageHeading
          icon={Briefcase}
          title={t('route.notFoundTitle')}
          hint={t('route.notFoundBody')}
          action={{
            label: t('form.backToApplications'),
            icon: ArrowLeft,
            onClick: handleCancel
          }}
        />
      </FormPage>
    );
  }

  async function handleSubmit(values: JobFormValues): Promise<string> {
    await updateJob(jobId, values);
    return jobId;
  }

  function handleSaved() {
    notifyActionSuccess('updated', 'job');
    navigate({ pathname: ROUTES.jobs, search: listSearch });
  }

  function handleCancel() {
    navigate({ pathname: ROUTES.jobs, search: listSearch });
  }

  return (
    <JobFormPage
      key={`job-edit-${jobId}`}
      mode="edit"
      job={job}
      companyOptions={companyOptions}
      {...taxonomyOptions}
      cvOptions={cvOptions}
      onSubmit={handleSubmit}
      onSaved={handleSaved}
      onCancel={handleCancel}
    />
  );
}
