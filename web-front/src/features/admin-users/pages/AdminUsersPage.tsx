import { useState } from 'react';
import { Search, SearchX, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AdminUserSummary } from '@job-tracker/shared';

import { MatchingCount } from '@/components/MatchingCount';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from '@/components/ui/input-group';
import {
  AdminUsersTable,
  AdminUsersTableSkeleton
} from '@/features/admin-users/components/AdminUsersTable';
import type { AdminUsersState } from '@/features/admin-users/use-admin-users';
import {
  ACTIVE_WINDOW_DAYS,
  formatUsd,
  sortByActivity,
  summarizeActivity
} from '@/features/admin-users/user-activity';
import { SCROLLING_FRAME_CLASS } from '@/lib/scrolling-table';
import { cn } from '@/lib/utils';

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
    <main className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-1 px-4 pb-4 pt-5 sm:px-7 sm:pb-5 sm:pt-7">
        <div className="flex min-h-9 items-center">
          <h1 className="m-0 text-2xl font-medium leading-tight tracking-display text-foreground [text-box:cap_alphabetic]">
            {t('page.title')}
          </h1>
        </div>
        <p className="num min-h-5 text-sm text-muted-foreground">
          {ready &&
            t('page.summary', {
              active: summary.active,
              count: summary.total,
              days: ACTIVE_WINDOW_DAYS,
              ai: formatUsd(summary.aiCostThisMonth)
            })}
        </p>
      </div>

      {/* Phones scroll this box; on desktop the table frame scrolls instead, as on the applications list */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-7 sm:px-7 md:flex md:flex-col md:overflow-visible">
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
      </div>
    </main>
  );
}
