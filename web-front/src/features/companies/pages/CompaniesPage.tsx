import { useMemo, useState } from 'react';
import { Ban, Building2, Plus, Search, SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { normalizeCompanyName, type CompanySummary } from '@job-tracker/shared';

import { ROUTES } from '@/app/routes';

import { EmptyState } from '@/components/EmptyState';
import { MatchingCount } from '@/components/MatchingCount';
import { Modal } from '@/components/Modal';
import { PageTabs } from '@/components/PageTabs';
import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from '@/components/ui/input-group';
import { BlacklistDialog } from '@/features/companies/components/BlacklistDialog';
import { BlacklistPanel } from '@/features/companies/components/BlacklistPanel';
import { CompaniesTable } from '@/features/companies/components/CompaniesTable';
import { ReasonDialog } from '@/features/companies/components/ReasonDialog';
import {
  canDelete,
  type CompanyPageState
} from '@/features/companies/company-paths';
import type { CompaniesTab } from '@/features/companies/types';
import type { CompaniesState } from '@/features/companies/use-companies';
import { useCompanyBlacklisting } from '@/features/companies/use-company-blacklisting';
import { notify } from '@/lib/notifications';
import { SCROLLING_FRAME_CLASS } from '@/lib/scrolling-table';
import { cn } from '@/lib/utils';

export function CompaniesPage({
  state,
  tab,
  onTabChange,
  onDelete,
  onUpdateReason,
  onRemoveFromBlacklist,
  onBlacklisted
}: {
  state: CompaniesState;
  tab: CompaniesTab;
  onTabChange: (tab: CompaniesTab) => void;
  onDelete: (company: CompanySummary & { id: string }) => Promise<void>;
  onUpdateReason: (id: string, reason: string | null) => Promise<void>;
  onRemoveFromBlacklist: (company: CompanySummary) => Promise<void>;
  onBlacklisted: () => void;
}) {
  const { t } = useTranslation('companies');
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');
  // Kept after the dialog closes so its title survives the exit animation.
  const [pendingRemoval, setPendingRemoval] = useState<CompanySummary | null>(
    null
  );
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const requestRemoval = (company: CompanySummary) => {
    setPendingRemoval(company);
    setIsRemoveOpen(true);
  };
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

  const requestDelete = (company: CompanySummary) => {
    if (!canDelete(company)) return;
    setPendingDelete(company);
    setIsDeleteOpen(true);
  };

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
      back: `${location.pathname}${location.search}`,
      avoid: tab === 'blacklisted'
    };
    navigate(ROUTES.companyCreate, { state });
  };

  const query = normalizeCompanyName(search);
  const listed = tab === 'blacklisted' ? blacklisted : state.companies;
  const visible = listed.filter(
    (company) => !query || normalizeCompanyName(company.name).includes(query)
  );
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
            'min-h-0 flex-1 overflow-y-auto px-4 pt-4 sm:px-7 md:flex md:flex-col md:overflow-visible md:pb-7',
            fillsPage ? 'flex flex-col pb-7' : 'pb-20'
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
                    onBlacklist={(company) => requestBlacklist(company.name)}
                    onUnblacklist={requestRemoval}
                    onDelete={requestDelete}
                  />
                )}
              </div>
              {!state.error && (
                <MatchingCount
                  placement="footer"
                  columnInset="pl-5"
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
