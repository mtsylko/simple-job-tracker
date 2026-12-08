import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { jobEditPath } from '@/app/routes';
import { LoadingState } from '@/components/LoadingState';
import { Button } from '@/components/ui/button';
import { useJobsStore } from '@/features/jobs/job-store';
import { JobListPage } from '@/features/jobs/pages/job-list-page';
import { getPersistedListSearch } from '@/features/jobs/pages/job-list-page/use-job-list-url-filters';
import { useJobsLoadState } from '@/features/jobs/use-jobs-load-state';

export function ListJobsRoute() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation('jobs');
  const { jobs, isLoading, error, refreshJobs } = useJobsLoadState();
  const deleteJob = useJobsStore((state) => state.deleteJob);
  const updateJobStatus = useJobsStore((state) => state.updateJobStatus);
  const setJobArchived = useJobsStore((state) => state.setJobArchived);
  const setJobsArchived = useJobsStore((state) => state.setJobsArchived);

  // Dropped once the redirect lands, so a URL cleared later is never undone.
  const [restore, setRestore] = useState(getPersistedListSearch);
  if (restore !== null && location.search !== '') {
    setRestore(null);
  }
  if (restore !== null && location.search === '') {
    return <Navigate to={{ search: restore }} replace />;
  }

  /** The list's query string goes with the form, so save or cancel returns to the same list. */
  function handleEdit(id: string) {
    navigate({ pathname: jobEditPath(id), search: window.location.search });
  }

  if (isLoading) {
    return <LoadingState page label={t('route.loadingList')} />;
  }

  if (error) {
    return (
      <main className="mx-auto w-full max-w-4xl py-8 md:py-10">
        <section className="rounded-lg border bg-card p-4">
          <h1 className="m-0 text-2xl font-medium text-foreground">
            {t('route.loadErrorTitle')}
          </h1>
          <p className="mt-2 text-sm text-destructive">{error}</p>
          <div className="mt-4">
            <Button variant="outline" onClick={() => void refreshJobs()}>
              {t('route.retry')}
            </Button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <JobListPage
      jobs={jobs}
      onEdit={handleEdit}
      onSaveStatus={updateJobStatus}
      onSetArchived={setJobArchived}
      onSetManyArchived={setJobsArchived}
      onDelete={deleteJob}
    />
  );
}
