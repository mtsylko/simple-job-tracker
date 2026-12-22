import { MessageSquareText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AdminFeedback } from '@job-tracker/shared';

import {
  EmptyState,
  Page,
  PageBody,
  PageHead,
  PageTabs
} from '@job-tracker/ui/page';
import { Skeleton } from '@job-tracker/ui/components/skeleton';
import { FeedbackItem } from '@/features/admin-feedback/components/FeedbackItem';
import type { AdminFeedbackState } from '@/features/admin-feedback/use-admin-feedback';
import { pageTabParser, usePageTab } from '@/hooks/use-page-tab';

const TAB_PARSER = pageTabParser(['open', 'resolved'], 'open');

const SKELETON_ITEMS = 3;

export function AdminFeedbackPage({
  state,
  pendingIds,
  onToggleResolved
}: {
  state: AdminFeedbackState;
  pendingIds: ReadonlySet<string>;
  onToggleResolved: (item: AdminFeedback) => void;
}) {
  const { t } = useTranslation('adminFeedback');
  const [tab, setTab] = usePageTab(TAB_PARSER);

  const open = state.items.filter((item) => item.resolvedAt === null);
  const resolved = state.items.filter((item) => item.resolvedAt !== null);
  const visible = tab === 'open' ? open : resolved;
  const ready = !state.isLoading && !state.error;

  return (
    <Page>
      <PageHead
        title={t('page.title')}
        description={
          <span className="num block min-h-5">
            {ready &&
              t('page.summary', {
                open: open.length,
                count: state.items.length
              })}
          </span>
        }
      />

      <PageTabs
        tabs={[
          {
            key: 'open',
            label: t('tabs.open'),
            count: ready ? open.length : undefined
          },
          {
            key: 'resolved',
            label: t('tabs.resolved'),
            count: ready ? resolved.length : undefined
          }
        ]}
        value={tab}
        onChange={setTab}
      />

      <PageBody className="pt-4">
        <div className="overflow-hidden rounded-xl border border-warm-line bg-card">
          {state.error ? (
            <p className="px-5 py-4 text-sm text-destructive">{state.error}</p>
          ) : state.isLoading ? (
            <ul aria-busy="true" className="divide-y divide-warm-line">
              {Array.from({ length: SKELETON_ITEMS }, (_, index) => (
                <li key={index} className="flex flex-col gap-2.5 px-5 py-4">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </li>
              ))}
            </ul>
          ) : visible.length === 0 ? (
            <EmptyState
              icon={MessageSquareText}
              title={t(
                tab === 'open' ? 'list.emptyOpen' : 'list.emptyResolved'
              )}
            />
          ) : (
            <ul className="divide-y divide-warm-line">
              {visible.map((item) => (
                <FeedbackItem
                  key={item.id}
                  item={item}
                  isPending={pendingIds.has(item.id)}
                  onToggleResolved={onToggleResolved}
                />
              ))}
            </ul>
          )}
        </div>
      </PageBody>
    </Page>
  );
}
