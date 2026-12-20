import { useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  ColumnDef,
  OnChangeFn,
  RowSelectionState,
  SortingState
} from '@tanstack/react-table';
import { normalizeCompanyName, type CompanySummary } from '@job-tracker/shared';

import { DataTable } from '@/components/DataTable/DataTable';
import { SELECT_COLUMN_ID } from '@/components/DataTable/column-pinning';
import { selectColumn } from '@/components/DataTable/select-column';
import { useDataTable } from '@/components/DataTable/use-data-table';
import {
  useTableLayout,
  type TableLayoutConfig
} from '@/components/DataTable/use-table-layout';
import { NoValue } from '@/components/NoValue';
import { StatusBadge } from '@/components/StatusBadge';
import { BlacklistedMarker } from '@/features/companies/components/BlacklistedMarker';
import { CompanyName } from '@/features/companies/components/CompanyName';
import { CompanyRowMenu } from '@/features/companies/components/CompanyRowMenu';
import { companyTypeKey } from '@/features/companies/company-type';
import { useRootFontSize } from '@/hooks/use-root-font-size';
import { formatDisplayDate } from '@/lib/format-date';

const PINNED_COLUMN_IDS = [SELECT_COLUMN_ID, 'name'];

const COMPANY_TABLE_LAYOUT: TableLayoutConfig = {
  storageKey: 'job-tracker:companies-table-layout:v1',
  hideableColumnIds: [],
  resizableColumnIds: [
    'name',
    'latestStatus',
    'applicationCount',
    'lastAppliedAt'
  ],
  defaultHiddenColumnIds: []
};

/** The Companies list on desktop: ticked rows merge, and the page sorts the rows by the active header. */
export function CompaniesDataTable({
  companies,
  empty,
  selected,
  onSelectedChange,
  sorting,
  onSortingChange,
  onBlacklist,
  onUnblacklist,
  onDelete
}: {
  companies: CompanySummary[];
  /** Shown under the head when no company is listed. */
  empty: ReactNode;
  /** Normalized names of the ticked companies. */
  selected: ReadonlySet<string>;
  onSelectedChange: (selected: ReadonlySet<string>) => void;
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  onBlacklist: (company: CompanySummary) => void;
  onUnblacklist: (company: CompanySummary) => void;
  onDelete: (company: CompanySummary) => void;
}) {
  const { t } = useTranslation('companies');
  const rootFontSize = useRootFontSize();
  const layout = useTableLayout(COMPANY_TABLE_LAYOUT);

  const columns = useMemo((): ColumnDef<CompanySummary>[] => {
    // Widths are px at a 16px root, as in the applications list.
    const atRootSize = (width: number) =>
      Math.round((width * rootFontSize) / 16);

    return [
      selectColumn<CompanySummary>({
        selectAllLabel: t('list.selectAll'),
        rowLabel: (company) => t('list.selectRow', { company: company.name })
      }),
      {
        accessorKey: 'name',
        header: t('list.company'),
        minSize: atRootSize(200),
        size: atRootSize(280),
        cell: ({ row: { original: company } }) => (
          <CompanyName company={company}>
            {company.blacklist && (
              <>
                <BlacklistedMarker blacklist={company.blacklist} />
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="truncate">{t(companyTypeKey(company))}</span>
          </CompanyName>
        )
      },
      {
        id: 'latestStatus',
        header: t('list.latestStatus'),
        minSize: atRootSize(130),
        size: atRootSize(144),
        enableSorting: false,
        cell: ({ row: { original: company } }) =>
          company.latestStatus ? (
            <StatusBadge
              status={company.latestStatus.value}
              color={company.latestStatus.color}
            />
          ) : (
            <NoValue />
          )
      },
      {
        id: 'roles',
        header: t('list.roles'),
        size: atRootSize(240),
        enableSorting: false,
        enableResizing: false,
        meta: { fill: true },
        cell: ({ row: { original: company } }) =>
          company.roles.length > 0 ? (
            <span
              className="text-sm text-ink-3"
              title={company.roles.join(', ')}
            >
              {company.roles.join(', ')}
            </span>
          ) : (
            <NoValue />
          )
      },
      {
        accessorKey: 'applicationCount',
        header: t('list.applications'),
        minSize: atRootSize(110),
        size: atRootSize(128),
        sortDescFirst: true,
        meta: { align: 'center' },
        cell: ({ row: { original: company } }) => (
          <span className="num text-sm text-foreground/80">
            {company.applicationCount}
          </span>
        )
      },
      {
        accessorKey: 'lastAppliedAt',
        header: t('list.lastApplied'),
        minSize: atRootSize(110),
        size: atRootSize(128),
        sortDescFirst: true,
        cell: ({ row: { original: company } }) =>
          company.lastAppliedAt ? (
            <span className="num text-sm text-foreground/80">
              {formatDisplayDate(company.lastAppliedAt.slice(0, 10))}
            </span>
          ) : (
            <NoValue />
          )
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">{t('list.actions')}</span>,
        size: atRootSize(56),
        enableSorting: false,
        enableResizing: false,
        meta: { ownsCell: true },
        cell: ({ row: { original: company } }) => (
          <CompanyRowMenu
            company={company}
            onToggleBlacklist={(target) =>
              target.blacklist ? onUnblacklist(target) : onBlacklist(target)
            }
            onDelete={onDelete}
            isCellOpener
          />
        )
      }
    ];
  }, [onBlacklist, onDelete, onUnblacklist, rootFontSize, t]);

  // Only listed rows: a deleted company's key would leave select-all half ticked
  const rowSelection = useMemo(
    (): RowSelectionState =>
      Object.fromEntries(
        companies
          .map((company) => normalizeCompanyName(company.name))
          .filter((key) => selected.has(key))
          .map((key) => [key, true])
      ),
    [companies, selected]
  );

  const table = useDataTable({
    data: companies,
    columns,
    pinnedColumnIds: PINNED_COLUMN_IDS,
    layout,
    getRowId: (company) => normalizeCompanyName(company.name),
    enableGrouping: false,
    state: { sorting, rowSelection },
    onSortingChange,
    onRowSelectionChange: (updater) => {
      const next =
        typeof updater === 'function' ? updater(rowSelection) : updater;
      onSelectedChange(new Set(Object.keys(next).filter((key) => next[key])));
    }
  });

  return (
    <DataTable
      table={table}
      empty={empty}
      hasActionBar={Object.keys(rowSelection).length > 0}
    />
  );
}
