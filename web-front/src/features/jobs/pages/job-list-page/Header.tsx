import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/app/routes';
import { Button } from '@job-tracker/ui/components/button';
import { PageHead } from '@job-tracker/ui/page';

export const Header = () => {
  const { t } = useTranslation('jobs');
  const navigate = useNavigate();

  return (
    <PageHead
      title={t('list.title')}
      actions={
        <Button
          size="lg"
          // The filters travel with the form, so saving returns to the same list view.
          onClick={() =>
            navigate({
              pathname: ROUTES.jobsCreate,
              search: window.location.search
            })
          }
          className="gap-1.5"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          {t('list.newApplication')}
        </Button>
      }
    />
  );
};
