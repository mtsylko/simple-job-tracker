import { useCallback, useMemo, useState } from 'react';
import { Ban, Building2, Merge, Plus, Search, SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import type { OnChangeFn, SortingState } from '@tanstack/react-table';
import {
  MERGE_COMPANIES_MAX,
  normalizeCompanyName,
  type CompanySummary
} from '@job-tracker/shared';

import { ROUTES } from '@/app/routes';

import { EmptyState } from '@/components/EmptyState';
import { MatchingCount } from '@/components/MatchingCount';
import { Modal } from '@/components/Modal';
import { PageTabs } from '@/components/PageTabs';
import { SelectionBar } from '@/components/SelectionBar';
import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from '@/components/ui/input-group';
import { BlacklistDialog } from '@/features/companies/components/BlacklistDialog';
import { BlacklistPanel } from '@/features/companies/components/BlacklistPanel';
import { CompaniesDataTable } from '@/features/companies/components/CompaniesDataTable';
import { CompaniesTable } from '@/features/companies/components/CompaniesTable';
import { MergeCompaniesDialog } from '@/features/companies/components/MergeCompaniesDialog';
import { ReasonDialog } from '@/features/companies/components/ReasonDialog';
import {
  canDelete,
  type CompanyPageState
} from '@/features/companies/company-paths';
import { sortCompanies } from '@/features/companies/sort-companies';
import type { CompaniesTab } from '@/features/companies/types';
import type { CompaniesState } from '@/features/companies/use-companies';
import { useCompanyBlacklisting } from '@/features/companies/use-company-blacklisting';
import { useIsMobile } from '@/hooks/use-mobile';
import { notify } from '@/lib/notifications';
import { SCROLLING_FRAME_CLASS } from '@/lib/scrolling-table';
import { cn } from '@/lib/utils';

export function CompaniesPage({
  state,
  tab,
  onTabChange,
  sorting,
  onSortingChange,
  onMerge,
  onDelete,
  onUpdateReason,
  onRemoveFromBlacklist,
  onBlacklisted
}: {
  state: CompaniesState;
  tab: CompaniesTab;
  onTabChange: (tab: CompaniesTab) => void;
  /** The All tab's sort; the Blacklisted tab lists the newest first. */
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  onMerge: (companies: CompanySummary[], into: CompanySummary) => Promise<void>;
  onDelete: (company: CompanySummary & { id: string }) => Promise<void>;
  onUpdateReason: (id: string, reason: string | null) => Promise<void>;
  onRemoveFromBlacklist: (company: CompanySummary) => Promise<void>;
  onBlacklisted: () => void;
}) {
  const { t } = useTranslation('companies');
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [search, setSearch] = useState('');
  // Kept after the dialog closes so its title survives the exit animation.
  const [pendingRemoval, setPendingRemoval] = useState<CompanySummary | null>(
    null
  );
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const requestRemoval = useCallback((company: CompanySummary) => {
    setPendingRemoval(company);
    setIsRemoveOpen(true);
  }, []);
  // Kept after closing for the same reason as the removal above.
  const [reasonCompany, setReasonCompany] = useState<CompanySummary | null>(
    null
  );
  const [isReasonOpen, setIsReasonOpen] = useState(false);
  const [isSavingReason, setIsSavingReason] = useState(false);

  const requestReasonEdit = (company: CompanySummary) => {
    setReasonCompany(company);
    setIsReasonOpen(true);
  };
  const {
    companyPendingBlacklist,
    isBlacklisting,
    requestBlacklist,
    cancelBlacklist,
    confirmBlacklist
  } = useCompanyBlacklisting(onBlacklisted);
  const blacklistCompany = useCallback(
    (company: CompanySummary) => requestBlacklist(company.name),
    [requestBlacklist]
  );

  // Most recently blacklisted first, as the standalone page listed them.
  const blacklisted = useMemo(
    () =>
      state.companies
        .filter((company) => company.blacklist)
        .sort((a, b) =>
          (b.blacklist?.blacklistedAt ?? '').localeCompare(
            a.blacklist?.blacklistedAt ?? ''
          )
        ),
    [state.companies]
  );

  // Kept after closing for the same reason as the removal above.
  const [pendingDelete, setPendingDelete] = useState<
    (CompanySummary & { id: string }) | null
  >(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const requestDelete = useCallback((company: CompanySummary) => {
    if (!canDelete(company)) return;
    setPendingDelete(company);
    setIsDeleteOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(pendingDelete);
      setIsDeleteOpen(false);
    } catch {
      // The toast says why; the dialog stays for another try or Cancel
    } finally {
      setIsDeleting(false);
    }
  };

  // From the Blacklisted tab a new company starts ticked to avoid
  const openNewCompany = () => {
    const state: CompanyPageState = {
      back: `${window.location.pathname}${window.location.search}`,
      avoid: tab === 'blacklisted'
    };
    navigate(ROUTES.companyCreate, { state });
  };

  const query = normalizeCompanyName(search);
  const listed = tab === 'blacklisted' ? blacklisted : state.companies;
  const visible = useMemo(() => {
    const matching = listed.filter(
      (company) => !query || normalizeCompanyName(company.name).includes(query)
    );
    return tab === 'all' ? sortCompanies(matching, sorting) : matching;
  }, [listed, query, sorting, tab]);

  // Normalized names, so a row keeps its tick through a reload of the list
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  // A new tab or search starts a new selection, so a merge never takes rows out of view
  const viewKey = `${tab}|${query}`;
  const [selectionViewKey, setSelectionViewKey] = useState(viewKey);
  if (selectionViewKey !== viewKey) {
    setSelectionViewKey(viewKey);
    setSelected(new Set());
  }
  const selectedCompanies = visible.filter((company) =>
    selected.has(normalizeCompanyName(company.name))
  );
  const canMerge =
    selectedCompanies.length >= 2 &&
    selectedCompanies.length <= MERGE_COMPANIES_MAX;

  const selectCompany = (company: CompanySummary, checked: boolean) => {
    setSelected((current) => {
      const next = new Set(current);
      const key = normalizeCompanyName(company.name);
      if (checked) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const selectAll = (checked: boolean) => {
    setSelected(
      checked
        ? new Set(visible.map((company) => normalizeCompanyName(company.name)))
        : new Set()
    );
  };

  // The dialog keeps the companies it opened with while the list reloads under it
  const [mergeTargets, setMergeTargets] = useState<CompanySummary[] | null>(
    null
  );
  const [isMerging, setIsMerging] = useState(false);

  const confirmMerge = async (into: CompanySummary) => {
    if (!mergeTargets) return;
    setIsMerging(true);
    try {
      await onMerge(mergeTargets, into);
      setSelected(new Set());
    } catch {
      // The toast says why, and the ticks stay to reopen it on the reloaded list
    } finally {
      setMergeTargets(null);
      setIsMerging(false);
    }
  };
  // On phones the frame fills the page only when nothing is listed; on desktop it always does
  const fillsPage = !state.error && !state.isLoading && visible.length === 0;
  // No company at all: nothing to switch between or search, so tabs and search wait
  const isFirstRun = fillsPage && state.companies.length === 0;
  const showsBlacklist = tab === 'blacklisted' && !isFirstRun;
  const empty =
    query && !isFirstRun ? (
      <EmptyState
        icon={SearchX}
        title={t('list.noMatch')}
        action={{
          label: t('emptyState.clearSearch', { ns: 'common' }),
          onClick: () => setSearch('')
        }}
      />
    ) : (
      <EmptyState
        icon={showsBlacklist ? Ban : Building2}
        title={t(showsBlacklist ? 'blacklisted.empty' : 'list.empty')}
        hint={showsBlacklist ? undefined : t('list.emptyHint')}
        action={{
          label: t('page.newCompany'),
          icon: Plus,
          onClick: openNewCompany
        }}
      />
    );

  const confirmRemoval = async () => {
    if (!pendingRemoval) {
      return;
    }
    setIsRemoving(true);
    try {
      await onRemoveFromBlacklist(pendingRemoval);
      setIsRemoveOpen(false);
    } finally {
      setIsRemoving(false);
    }
  };

  // A failed save keeps the dialog open so the typed reason is not lost.
  const saveReason = async (reason: string | null) => {
    if (!reasonCompany?.id) {
      return;
    }
    setIsSavingReason(true);
    try {
      await onUpdateReason(reasonCompany.id, reason);
      setIsReasonOpen(false);
    } catch (error) {
      notify.error(
        t('blacklist.reasonFailed', { company: reasonCompany.name }),
        error instanceof Error ? error.message : undefined
      );
    } finally {
      setIsSavingReason(false);
    }
  };

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-1 px-4 pb-4 pt-5 sm:px-7 sm:pb-5 sm:pt-7">
        {/* One list, so one way to add to it: the same button on both tabs */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <h1 className="m-0 text-2xl font-medium leading-tight tracking-display text-foreground [text-box:cap_alphabetic]">
            {t('page.title')}
          </h1>
          <Button
            size="lg"
            className="shrink-0 gap-1.5"
            onClick={openNewCompany}
          >
            <Plus className="size-3.5" aria-hidden="true" />
            {t('page.newCompany')}
          </Button>
        </div>
      </div>

      {/* Until the first list arrives only the header shows, so nothing appears only to go */}
      {!state.isLoading && !isFirstRun && (
        <PageTabs
          tabs={[
            {
              key: 'all',
              label: t('tabs.all'),
              count: state.companies.length
            },
            {
              key: 'blacklisted',
              label: t('tabs.blacklisted'),
              count: blacklisted.length
            }
          ]}
          value={tab}
          onChange={onTabChange}
        />
      )}

      {!state.isLoading && (
        <div
          className={cn(
            'min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-7 sm:px-7 md:flex md:flex-col md:overflow-visible',
            fillsPage && 'flex flex-col'
          )}
        >
          <div
            className={cn(
              'flex flex-col gap-4 md:min-h-0 md:flex-1',
              fillsPage && 'flex-1'
            )}
          >
            {!isFirstRun && (
              <div className="flex items-center gap-2">
                <InputGroup className="flex-1 sm:w-56 sm:flex-none">
                  <InputGroupAddon align="inline-start">
                    <Search className="size-3.5" aria-hidden="true" />
                  </InputGroupAddon>
                  <InputGroupInput
                    aria-label={t('page.searchLabel')}
                    placeholder={t('page.searchPlaceholder')}
                    value={search}
                    onChange={(event) => setSearch(event.currentTarget.value)}
                  />
                </InputGroup>
                {!state.error && (
                  <MatchingCount
                    placement="toolbar"
                    filteredCount={visible.length}
                    totalCount={listed.length}
                  />
                )}
              </div>
            )}

            <div
              className={cn(
                'md:flex md:min-h-0 md:flex-1 md:flex-col',
                fillsPage && 'flex flex-1 flex-col'
              )}
            >
              {/* The frame alone, as in the applications list, so the bar floats at the same height over its foot */}
              <div
                className={cn(
                  'relative md:flex md:min-h-0 md:flex-1 md:flex-col',
                  fillsPage && 'flex flex-1 flex-col'
                )}
              >
                {tab === 'all' && !state.error && !isMobile && !isFirstRun ? (
                  <CompaniesDataTable
                    companies={visible}
                    empty={empty}
                    selected={selected}
                    onSelectedChange={setSelected}
                    sorting={sorting}
                    onSortingChange={onSortingChange}
                    onBlacklist={blacklistCompany}
                    onUnblacklist={requestRemoval}
                    onDelete={requestDelete}
                  />
                ) : (
                  <div
                    className={cn(
                      'overflow-hidden rounded-xl border border-warm-line bg-card',
                      SCROLLING_FRAME_CLASS,
                      fillsPage && 'flex flex-1 flex-col'
                    )}
                  >
                    {state.error ? (
                      <p className="px-5 py-4 text-sm text-destructive">
                        {state.error}
                      </p>
                    ) : tab === 'blacklisted' ? (
                      <BlacklistPanel
                        companies={visible}
                        empty={empty}
                        onEditReason={requestReasonEdit}
                        onRemove={requestRemoval}
                        onDelete={requestDelete}
                      />
                    ) : (
                      <CompaniesTable
                        companies={visible}
                        empty={empty}
                        selected={selected}
                        onSelect={selectCompany}
                        onSelectAll={selectAll}
                        onBlacklist={blacklistCompany}
                        onUnblacklist={requestRemoval}
                        onDelete={requestDelete}
                      />
                    )}
                  </div>
                )}
                {!isMobile && selectedCompanies.length > 0 && (
                  <SelectionBar
                    label={t('list.selection.toolbar')}
                    count={t('list.selection.selected', {
                      count: selectedCompanies.length
                    })}
                    clearLabel={t('list.selection.clear')}
                    isPending={isMerging}
                    onClear={() => setSelected(new Set())}
                  >
                    <Button
                      type="button"
                      className="gap-1.5"
                      disabled={!canMerge || isMerging}
                      onClick={() => setMergeTargets(selectedCompanies)}
                    >
                      <Merge className="size-3.5" aria-hidden="true" />
                      {t('list.selection.merge')}
                    </Button>
                  </SelectionBar>
                )}
              </div>
              {!state.error && (
                <MatchingCount
                  placement="footer"
                  columnInset={tab === 'all' ? 'px-3.5' : 'pl-5'}
                  filteredCount={visible.length}
                  totalCount={listed.length}
                />
              )}
            </div>
          </div>
        </div>
      )}

      <BlacklistDialog
        company={companyPendingBlacklist}
        isPending={isBlacklisting}
        onConfirm={(reason) => void confirmBlacklist(reason)}
        onCancel={cancelBlacklist}
      />

      <MergeCompaniesDialog
        companies={mergeTargets}
        isPending={isMerging}
        onConfirm={(into) => void confirmMerge(into)}
        onCancel={() => setMergeTargets(null)}
      />

      <ReasonDialog
        open={isReasonOpen}
        company={reasonCompany}
        isPending={isSavingReason}
        onConfirm={(reason) => void saveReason(reason)}
        onCancel={() => setIsReasonOpen(false)}
      />

      <Modal
        open={isRemoveOpen}
        tone="danger"
        title={t('removeDialog.title', { company: pendingRemoval?.name ?? '' })}
        description={t('removeDialog.body')}
        confirmLabel={t('removeDialog.confirm')}
        cancelLabel={t('form.cancel')}
        confirmPending={isRemoving}
        onConfirm={() => void confirmRemoval()}
        onCancel={() => setIsRemoveOpen(false)}
      />

      <Modal
        open={isDeleteOpen}
        tone="danger"
        title={t('deleteDialog.title', { company: pendingDelete?.name ?? '' })}
        description={t('deleteDialog.body')}
        confirmLabel={t('deleteDialog.confirm')}
        cancelLabel={t('form.cancel')}
        confirmPending={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </main>
  );
}
