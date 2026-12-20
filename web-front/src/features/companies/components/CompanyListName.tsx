import { useTranslation } from 'react-i18next';
import type { CompanySummary } from '@job-tracker/shared';

import { BlacklistedMarker } from '@/features/companies/components/BlacklistedMarker';
import { CompanyName } from '@/features/companies/components/CompanyName';
import { companyTypeKey } from '@/features/companies/company-type';

/** The All tab's name cell, on desktop and on phones. */
export function CompanyListName({ company }: { company: CompanySummary }) {
  const { t } = useTranslation('companies');

  return (
    <CompanyName company={company}>
      {company.blacklist && (
        <>
          <BlacklistedMarker blacklist={company.blacklist} />
          <span aria-hidden="true">·</span>
        </>
      )}
      <span className="truncate">{t(companyTypeKey(company))}</span>
    </CompanyName>
  );
}
