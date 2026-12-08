import { useTranslation } from 'react-i18next';

import type { JobRow } from '@/features/jobs/types.ts';
import { useCompanyBlacklist } from '@/features/companies/blacklist-store';
import { BlacklistedMarker } from '@/features/companies/components/BlacklistedMarker';
import { JobOpenLink } from './JobOpenLink';

export function CompanyCell({ row }: { row: JobRow }) {
  const { t } = useTranslation('jobs');
  const blacklist = useCompanyBlacklist(row.company);

  return (
    <div className="flex h-full items-center">
      <div className="min-w-0 leading-tight">
        <JobOpenLink
          id={row.id}
          className="block truncate text-sm font-medium text-foreground"
        >
          {row.company}
        </JobOpenLink>
        {/* The markers lead the line, so they line up across rows */}
        <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          {blacklist && (
            <>
              <BlacklistedMarker blacklist={blacklist} />
              <span aria-hidden="true">·</span>
            </>
          )}
          <span className="truncate">
            {row.isProductCompany
              ? t('list.table.productCompany')
              : t('list.table.agencyStudio')}
          </span>
        </div>
      </div>
    </div>
  );
}
