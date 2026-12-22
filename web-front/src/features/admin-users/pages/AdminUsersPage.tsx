import { useState } from 'react';
import { Search, SearchX, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AdminUserSummary } from '@job-tracker/shared';

import { MatchingCount, SCROLLING_FRAME_CLASS } from '@job-tracker/ui/list';
import { Page, PageBody, PageHead } from '@job-tracker/ui/page';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from '@job-tracker/ui/components/input-group';
import {
  AdminUsersTable,
  AdminUsersTableSkeleton
} from '@/features/admin-users/components/AdminUsersTable';
import type { AdminUsersState } from '@/features/admin-users/use-admin-users';
import {
  ACTIVE_WINDOW_DAYS,
  sortByActivity,
  summarizeActivity
} from '@/features/admin-users/user-activity';
import { cn } from '@job-tracker/ui/lib/utils';

export function AdminUsersPage({
  state,
  openingId,
  onOpen
}: {
  state: AdminUsersState;
  openingId: string | null;
  onOpen: (user: AdminUserSummary) => void;
}) {
  const { t } = useTranslation('adminUsers');
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();
  const visible = sortByActivity(
    state.users.filter(
      (user) =>
        !query ||
        user.email.toLowerCase().includes(query) ||
        (user.displayName?.toLowerCase().includes(query) ?? false)
    )
  );
  const summary = summarizeActivity(state.users);
  const ready = !state.isLoading && !state.error;

  return (
    <Page>
      <PageHead
        title={t('page.title')}
        description={
          <span className="num block min-h-5">
            {ready &&
              t('page.summary', {
                active: summary.active,
                count: summary.total,
                days: ACTIVE_WINDOW_DAYS
              })}
          </span>
        }
      />

      {/* Phones scroll this box; on desktop the table frame scrolls instead, as on the applications list */}
      <PageBody className="md:flex md:flex-col md:overflow-visible">
        <div className="flex flex-col gap-4 md:min-h-0 md:flex-1">
          <div className="flex items-center gap-3">
            <InputGroup className="flex-1 sm:w-64 sm:flex-none">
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
            {ready && (
              <MatchingCount
                placement="toolbar"
                filteredCount={visible.length}
                totalCount={state.users.length}
              />
            )}
          </div>

          <div className="md:flex md:min-h-0 md:flex-1 md:flex-col">
            <div
              className={cn(
                'overflow-hidden rounded-xl border border-warm-line bg-card',
                SCROLLING_FRAME_CLASS,
                ready && visible.length === 0 && 'md:flex md:flex-col'
              )}
            >
              {state.error ? (
                <p className="px-5 py-4 text-sm text-destructive">
                  {state.error}
                </p>
              ) : state.isLoading ? (
                <AdminUsersTableSkeleton />
              ) : (
                <AdminUsersTable
                  users={visible}
                  emptyMessage={t(query ? 'list.noMatch' : 'list.empty')}
                  emptyIcon={query ? SearchX : Users}
                  openingId={openingId}
                  onOpen={onOpen}
                />
              )}
            </div>
            {ready && (
              <MatchingCount
                placement="footer"
                columnInset="pl-5"
                filteredCount={visible.length}
                totalCount={state.users.length}
              />
            )}
          </div>
        </div>
      </PageBody>
    </Page>
  );
}
