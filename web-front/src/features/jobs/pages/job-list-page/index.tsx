import { useCallback, useDeferredValue, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCoreRowModel,
  getExpandedRowModel,
  getGroupedRowModel,
  useReactTable,
  type ExpandedState,
  type GroupingState,
  type Row,
  type RowSelectionState
} from '@tanstack/react-table';
import { Briefcase, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '@/app/routes';
import { isClosed, type JobRow } from '@/features/jobs/types';
import { exportApplicationsCSV } from '@/features/jobs/export-applications-csv';
import { trackApplicationsExported } from '@/lib/analytics-events';

import { DataTable } from '@/components/DataTable/DataTable';
import { MatchingCount } from '@/components/MatchingCount';
import { Modal } from '@/components/Modal';
import { EmptyState, type EmptyStateAction } from '@/components/EmptyState';
import { BlacklistDialog } from '@/features/companies/components/BlacklistDialog';
import { useCompanyBlacklisting } from '@/features/companies/use-company-blacklisting';
import { useCvVersionsLoadState } from '@/features/cv-versions/use-cv-versions-load-state';
import { useIsMobile } from '@/hooks/use-mobile';

import { BulkActionBar } from './BulkActionBar';
import { EmptyResult } from './EmptyResult';
import { Header } from './Header';
import { JobsCardList } from './JobsCardList';
import { ListToolbar } from './ListToolbar';
import { StatusTabs } from './StatusTabs';
import { useBulkOutcome, type SaveJobsOutcome } from './use-bulk-outcome';
import { useStatusChange, type SaveJobStatus } from './use-status-change';
import {
  JOB_PINNED_COLUMN_IDS,
  useJobTableLayout
} from './use-job-table-layout';
import { useJobDeletion } from './use-job-deletion';
import { useJobStatusOptions } from '@/features/jobs/use-job-status-options';
import { useJobListColumns } from './use-job-list-columns';
import {
  useFilteredJobs,
  useJobFilterOptions,
  useScopedJobs,
  useTabCounts
} from './use-job-list-filters';
import {
  hasActiveFilters,
  useJobListUrlFilters
} from './use-job-list-url-filters';
import { useSortedJobs } from './use-sorted-jobs';
import { ALL_TAB } from './use-job-list-filters';
import { Filters } from './Filters.tsx';
import { GroupHeaderCell } from './TableCells/GroupHeaderCell';
import { useGroupLabel } from './use-group-label';

export function JobListPage({
  jobs,
  onEdit,
  onSaveStatus,
  onSaveManyOutcome,
  onDelete
}: {
  jobs: JobRow[];
  onEdit: (id: string) => void;
  onSaveStatus: SaveJobStatus;
  onSaveManyOutcome: SaveJobsOutcome;
  onDelete: (id: string) => Promise<void>;
}) {
  const navigate = useNavigate();
  const { t } = useTranslation('jobs');
  // Only the list on screen is mounted, so the hidden one never virtualizes against the visible scroller.
  const isMobile = useIsMobile();

  // Filters, tab and sort live in the URL, so they survive a reload and the round trip through the job form.
  const {
    filterValues,
    setFilter,
    clearFilters,
    activeTab,
    setActiveTab,
    sorting,
    setSorting
  } = useJobListUrlFilters();

  const {
    columnVisibility,
    setColumnVisibility,
    columnSizing,
    setColumnSizing,
    resetLayout,
    hiddenColumnCount
  } = useJobTableLayout();

  const {
    deletingJobId,
    jobPendingDeletion,
    requestDelete,
    cancelDelete,
    confirmDelete
  } = useJobDeletion(onDelete);
  const pickStatus = useStatusChange(onSaveStatus);
  const { isBulkPending, setManyOutcome } = useBulkOutcome(onSaveManyOutcome);
  const {
    companyPendingBlacklist,
    isBlacklisting,
    requestBlacklist,
    cancelBlacklist,
    confirmBlacklist
  } = useCompanyBlacklisting();
  const requestRowBlacklist = useCallback(
    (row: JobRow) => requestBlacklist(row.company),
    [requestBlacklist]
  );

  const {
    roleOptions,
    typeOptions,
    employmentTypeOptions,
    contractTypeOptions,
    levelOptions,
    outcomeOptions,
    scopeOptions
  } = useJobFilterOptions(jobs);

  // A URL tab that is no longer a tab status (renamed or un-flagged) falls back to `all`.
  const { statusOptions } = useJobStatusOptions();
  const tabStatuses = statusOptions
    .filter((option) => option.showAsTab)
    .map((option) => option.value);
  const effectiveTab =
    activeTab === ALL_TAB || tabStatuses.includes(activeTab)
      ? activeTab
      : ALL_TAB;

  // Deferred, so the tab strip paints its new active tab before the table rebuild lands.
  const deferredTab = useDeferredValue(effectiveTab);

  // Only the list reads the deferred copy, so the company search never waits on a table rebuild.
  const deferredFilterValues = useDeferredValue(filterValues);

  // Scope comes first: the tabs and their counts describe the scoped set, not every job.
  const scopedJobs = useScopedJobs(jobs, filterValues.scope);
  const filteredJobs = useFilteredJobs(
    scopedJobs,
    deferredTab,
    deferredFilterValues
  );
  const tabCounts = useTabCounts(scopedJobs, tabStatuses);

  const sortedJobs = useSortedJobs(filteredJobs, sorting, statusOptions);

  const [grouping, setGrouping] = useState<GroupingState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  // A new tab or filter starts a new selection, so an action never reaches rows out of view
  const viewKey = JSON.stringify([effectiveTab, filterValues]);
  const [selectionViewKey, setSelectionViewKey] = useState(viewKey);
  if (selectionViewKey !== viewKey) {
    setSelectionViewKey(viewKey);
    setRowSelection({});
  }

  // Loads CV versions for the CV column, which reads them per cell.
  useCvVersionsLoadState();

  const columns = useJobListColumns({
    busyJobId: deletingJobId,
    onPickStatus: pickStatus,
    onEditJob: onEdit,
    onBlacklistCompany: requestRowBlacklist,
    onDeleteJob: requestDelete
  });

  const table = useReactTable({
    data: sortedJobs,
    columns,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    getGroupedRowModel: getGroupedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    // Rows arrive sorted, so the table only tracks which header is active.
    manualSorting: true,
    enableMultiSort: false,
    // A header click flips asc and desc, never through an unsorted state.
    enableSortingRemoval: false,
    // Leaves the grouped column in place; TanStack's default moves it to the front of the scrolling columns.
    groupedColumnMode: false,
    columnResizeMode: 'onChange',
    enableRowSelection: (row) => !row.getIsGrouped(),
    state: {
      columnPinning: { left: JOB_PINNED_COLUMN_IDS },
      sorting,
      columnVisibility,
      columnSizing,
      grouping,
      expanded,
      rowSelection
    },
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnSizingChange: setColumnSizing,
    onGroupingChange: setGrouping,
    onExpandedChange: setExpanded
  });

  const groupLabel = useGroupLabel();
  const renderGroupHeader = useCallback(
    (row: Row<JobRow>) => (
      <GroupHeaderCell
        label={groupLabel(row.groupingColumnId ?? '', row.groupingValue)}
        count={row.subRows.length}
        isExpanded={row.getIsExpanded()}
        onToggle={() => row.toggleExpanded()}
      />
    ),
    [groupLabel]
  );

  const hasJobs = jobs.length > 0;
  const showClosed: EmptyStateAction = {
    label: t('emptyState.showClosed', { ns: 'common' }),
    onClick: () => setFilter('scope', 'closed')
  };
  // Undo what hid every row: an outcome only closed rows have, the filters, then a scope that holds none of them
  const emptyAction: EmptyStateAction | undefined =
    filterValues.outcome && filterValues.scope === 'open'
      ? showClosed
      : hasActiveFilters(filterValues)
        ? {
            label: t('emptyState.clearFilters', { ns: 'common' }),
            onClick: clearFilters
          }
        : scopedJobs.length === 0 && filterValues.scope !== 'all'
          ? filterValues.scope === 'open'
            ? showClosed
            : {
                label: t('emptyState.showOpen', { ns: 'common' }),
                onClick: () => setFilter('scope', 'open')
              }
          : undefined;

  // Built from the rows in the table, so ids left over from a row that left the scope drop out
  const selectedJobs = table
    .getSelectedRowModel()
    .flatRows.map((row) => row.original);
  const closableIds = selectedJobs
    .filter((job) => !isClosed(job))
    .map((job) => job.id);
  const reopenableIds = selectedJobs
    .filter((job) => isClosed(job))
    .map((job) => job.id);

  const handleExport = () => {
    exportApplicationsCSV(selectedJobs, t);
    trackApplicationsExported(selectedJobs.length);
  };

  const handleBulkOutcome = (ids: string[], outcome: string | null) => {
    void setManyOutcome(ids, outcome).then((done) => {
      if (done) setRowSelection({});
    });
  };

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <Header />

      {/* Nothing to switch between until the first application */}
      {hasJobs && (
        <StatusTabs
          activeTab={effectiveTab}
          tabStatuses={tabStatuses}
          counts={tabCounts}
          onChange={setActiveTab}
        />
      )}

      {!hasJobs && (
        // md:pb-12 is pb-7 plus the count's row (mt-3 h-5 -mb-3), so the frame ends where the list's does
        <div className="flex min-h-0 flex-1 flex-col px-4 pt-4 pb-7 sm:px-7 md:pb-12">
          <EmptyState
            framed
            className="flex-1"
            icon={Briefcase}
            title={t('empty.title')}
            hint={t('empty.subtitle')}
            action={{
              label: t('list.newApplication'),
              icon: Plus,
              onClick: () => navigate(ROUTES.jobsCreate)
            }}
          />
        </div>
      )}

      {hasJobs && (
        <>
          <div className="flex min-h-0 flex-1 flex-col px-4 pb-7 sm:px-7">
            {/* shadcn's data-table toolbar: filters left, view controls right, one 8px gap, sized by the container */}
            <div className="@container flex flex-wrap items-center gap-2 py-4">
              <Filters
                values={filterValues}
                onChange={setFilter}
                onClearAll={clearFilters}
                roleOptions={roleOptions}
                typeOptions={typeOptions}
                employmentTypeOptions={employmentTypeOptions}
                contractTypeOptions={contractTypeOptions}
                levelOptions={levelOptions}
                outcomeOptions={outcomeOptions}
              />

              <ListToolbar
                table={table}
                hiddenColumnCount={hiddenColumnCount}
                onResetColumns={resetLayout}
                scope={filterValues.scope}
                scopeOptions={scopeOptions}
                onScopeChange={(scope) => setFilter('scope', scope)}
              />

              <MatchingCount
                placement="toolbar"
                filteredCount={filteredJobs.length}
                totalCount={scopedJobs.length}
              />
            </div>

            {!isMobile && (
              <div className="relative flex min-h-0 flex-1 flex-col">
                <DataTable
                  table={table}
                  hasActionBar={selectedJobs.length > 0}
                  empty={
                    <EmptyResult className="flex-1" action={emptyAction} />
                  }
                  renderGroupHeader={renderGroupHeader}
                />

                {selectedJobs.length > 0 && (
                  <BulkActionBar
                    selectedCount={selectedJobs.length}
                    closableCount={closableIds.length}
                    reopenableCount={reopenableIds.length}
                    isPending={isBulkPending}
                    onCloseAs={(outcome) =>
                      handleBulkOutcome(closableIds, outcome)
                    }
                    onReopen={() => handleBulkOutcome(reopenableIds, null)}
                    onExport={handleExport}
                    onClear={() => setRowSelection({})}
                  />
                )}
              </div>
            )}

            <MatchingCount
              placement="footer"
              filteredCount={filteredJobs.length}
              totalCount={scopedJobs.length}
            />

            {isMobile && (
              // A block, so the column neither shrinks the list nor stretches its empty state
              <div>
                <JobsCardList
                  jobs={sortedJobs}
                  busyJobId={deletingJobId}
                  onPickStatus={pickStatus}
                  onEdit={onEdit}
                  onBlacklistCompany={requestRowBlacklist}
                  onDelete={requestDelete}
                  emptyAction={emptyAction}
                />
              </div>
            )}
          </div>
        </>
      )}

      <Modal
        open={jobPendingDeletion !== null}
        tone="danger"
        title={t('list.deleteDialog.title', {
          company:
            jobPendingDeletion?.company.trim() || t('list.table.noCompany')
        })}
        description={t('list.deleteDialog.body')}
        confirmLabel={t('list.deleteDialog.confirm')}
        cancelLabel={t('list.deleteDialog.cancel')}
        confirmPending={deletingJobId !== null}
        onConfirm={() => void confirmDelete()}
        onCancel={cancelDelete}
      />

      <BlacklistDialog
        company={companyPendingBlacklist}
        isPending={isBlacklisting}
        onConfirm={(reason) => void confirmBlacklist(reason)}
        onCancel={cancelBlacklist}
      />
    </main>
  );
}
