import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { CompanySummary } from '@job-tracker/shared';

import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow
} from '@job-tracker/ui/components/table';
import { BlacklistRow } from '@/features/companies/components/BlacklistRow';

export function BlacklistPanel({
  companies,
  empty,
  onEditReason,
  onRemove,
  onDelete
}: {
  companies: CompanySummary[];
  /** Shown in place of the table when no company is listed. */
  empty: ReactNode;
  onEditReason: (company: CompanySummary) => void;
  onRemove: (company: CompanySummary) => void;
  onDelete: (company: CompanySummary) => void;
}) {
  const { t } = useTranslation('companies');

  return (
    <>
      {companies.length === 0 ? (
        empty
      ) : (
        <Table className="table-fixed">
          <TableHeader className="bg-transparent">
            <TableRow className="border-warm-line hover:bg-transparent">
              <TableHead className="pl-5 sm:w-[280px]">
                {t('list.company')}
              </TableHead>
              <TableHead className="hidden sm:table-cell">
                {t('blacklisted.reason')}
              </TableHead>
              <TableHead className="hidden w-32 lg:table-cell">
                {t('blacklisted.date')}
              </TableHead>
              <TableHead className="w-14 pr-3">
                <span className="sr-only">{t('list.actions')}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {companies.map((company) => (
              <BlacklistRow
                key={company.id}
                company={company}
                onEditReason={onEditReason}
                onRemove={onRemove}
                onDelete={onDelete}
              />
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}
