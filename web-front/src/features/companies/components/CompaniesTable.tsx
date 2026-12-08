import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { CompanySummary } from '@job-tracker/shared';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { BlacklistedMarker } from '@/features/companies/components/BlacklistedMarker';
import { CompanyName } from '@/features/companies/components/CompanyName';
import { CompanyRowMenu } from '@/features/companies/components/CompanyRowMenu';
import { companyTypeKey } from '@/features/companies/company-type';
import {
  OutcomeBadge,
  StatusBadge
} from '@/features/jobs/pages/job-list-page/TableCells/StatusBadge';
import { formatDisplayDate } from '@/lib/format-date';
import { ROW_OPEN_CLASS, rowOpenHandlers } from '@/lib/row-open';
import { cn } from '@/lib/utils';

export function CompaniesTable({
  companies,
  empty,
  onBlacklist,
  onUnblacklist,
  onDelete
}: {
  companies: CompanySummary[];
  /** Shown in place of the table when no company is listed. */
  empty: ReactNode;
  onBlacklist: (company: CompanySummary) => void;
  onUnblacklist: (company: CompanySummary) => void;
  onDelete: (company: CompanySummary) => void;
}) {
  const { t } = useTranslation('companies');

  if (companies.length === 0) {
    return empty;
  }

  return (
    // Fixed layout: the one column without a width (company, or roles on xl) takes the rest.
    <Table className="table-fixed">
      <TableHeader className="bg-transparent">
        <TableRow className="border-warm-line hover:bg-transparent">
          <TableHead className="pl-5 xl:w-[280px]">
            {t('list.company')}
          </TableHead>
          <TableHead className="hidden w-36 sm:table-cell">
            {t('list.latestStatus')}
          </TableHead>
          <TableHead className="hidden xl:table-cell">
            {t('list.roles')}
          </TableHead>
          <TableHead className="w-32 text-center">
            {t('list.applications')}
          </TableHead>
          <TableHead className="hidden w-32 lg:table-cell">
            {t('list.lastApplied')}
          </TableHead>
          <TableHead className="w-14 pr-3">
            <span className="sr-only">{t('list.actions')}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {companies.map((company) => (
          <TableRow
            key={company.id ?? company.name}
            {...rowOpenHandlers}
            className={cn('border-warm-line', ROW_OPEN_CLASS)}
          >
            <TableCell className="pl-5">
              <CompanyName company={company}>
                {company.blacklist && (
                  <>
                    <BlacklistedMarker blacklist={company.blacklist} />
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span className="truncate">{t(companyTypeKey(company))}</span>
              </CompanyName>
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              {company.latestOutcome ? (
                <OutcomeBadge outcome={company.latestOutcome} />
              ) : company.latestStatus ? (
                <StatusBadge
                  status={company.latestStatus.value}
                  color={company.latestStatus.color}
                />
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </TableCell>
            <TableCell
              className="hidden truncate text-sm text-ink-3 xl:table-cell"
              title={company.roles.join(', ')}
            >
              {company.roles.length > 0 ? (
                company.roles.join(', ')
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </TableCell>
            <TableCell className="num text-center text-sm text-foreground/80">
              {company.applicationCount}
            </TableCell>
            <TableCell className="num hidden text-sm text-foreground/80 lg:table-cell">
              {company.lastAppliedAt ? (
                formatDisplayDate(company.lastAppliedAt.slice(0, 10))
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </TableCell>
            <TableCell className="py-1.5 pr-3">
              <CompanyRowMenu
                company={company}
                onToggleBlacklist={(target) =>
                  target.blacklist ? onUnblacklist(target) : onBlacklist(target)
                }
                onDelete={onDelete}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
