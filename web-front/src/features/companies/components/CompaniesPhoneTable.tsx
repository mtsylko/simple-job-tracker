import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { CompanySummary } from '@job-tracker/shared';

import { NoValue } from '@/components/NoValue';
import { StatusBadge } from '@/components/StatusBadge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@job-tracker/ui/components/table';
import { CompanyListName } from '@/features/companies/components/CompanyListName';
import { CompanyRowMenu } from '@/features/companies/components/CompanyRowMenu';
import { ROW_OPEN_CLASS, rowOpenHandlers } from '@/lib/row-open';
import { cn } from '@job-tracker/ui/lib/utils';

/** The Companies list on a phone, where the desktop table's other columns and ticking do not fit. */
export function CompaniesPhoneTable({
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
    // Fixed layout: the company column, the one without a width, takes the rest.
    <Table className="table-fixed">
      <TableHeader className="bg-transparent">
        <TableRow className="border-warm-line hover:bg-transparent">
          <TableHead className="pl-5">{t('list.company')}</TableHead>
          <TableHead className="hidden w-36 sm:table-cell">
            {t('list.latestStatus')}
          </TableHead>
          <TableHead className="w-32 text-center">
            {t('list.applications')}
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
              <CompanyListName company={company} />
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              {company.latestStatus ? (
                <StatusBadge
                  status={company.latestStatus.value}
                  color={company.latestStatus.color}
                />
              ) : (
                <NoValue />
              )}
            </TableCell>
            <TableCell className="num text-center text-sm text-foreground/80">
              {company.applicationCount}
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
