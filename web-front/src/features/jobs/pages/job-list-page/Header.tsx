import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/app/routes';
import { Button } from '@job-tracker/ui/components/button';

export const Header = () => {
  const { t } = useTranslation('jobs');
  const navigate = useNavigate();

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-4 pt-5 pb-4 sm:px-7 sm:pt-7 sm:pb-5">
      <h1 className="m-0 text-2xl font-medium leading-display tracking-display text-foreground [text-box:cap_alphabetic]">
        {t('list.title')}
      </h1>
      <Button
        size="lg"
        // The filters travel with the form, so saving returns to the same list view.
        onClick={() =>
          navigate({
            pathname: ROUTES.jobsCreate,
            search: window.location.search
          })
        }
        className="shrink-0 gap-1.5"
      >
        <Plus className="size-3.5" aria-hidden="true" />
        {t('list.newApplication')}
      </Button>
    </div>
  );
};
