import { useCallback } from 'react';

import type { EmptyStateAction } from '@/components/EmptyState';
import { VirtualSpacerItem } from '@/components/VirtualSpacerItem';
import type { JobRow } from '@/features/jobs/types';
import { useListScroller, useVirtualRows } from '@/hooks/use-virtual-rows';

import { EmptyResult } from './EmptyResult';
import { JobCard } from './JobCard';
import type { StatusPick } from './use-status-change';

// A card with one line of company and one of details; measuring corrects the rest.
const ESTIMATED_CARD_PX = 96;

const OVERSCAN = 6;

/** The phone view of the applications list: one stacked card per application, only those near the viewport rendered. */
export function JobsCardList({
  jobs,
  showArchivedMarker,
  busyJobId,
  onPickStatus,
  onEdit,
  onToggleArchive,
  onBlacklistCompany,
  onDelete,
  emptyAction
}: {
  jobs: JobRow[];
  showArchivedMarker: boolean;
  busyJobId: string | null;
  onPickStatus: (row: JobRow, pick: StatusPick) => void;
  onEdit: (id: string) => void;
  onToggleArchive: (row: JobRow) => void;
  onBlacklistCompany: (row: JobRow) => void;
  onDelete: (row: JobRow) => void;
  /** Undoes what emptied the list. */
  emptyAction?: EmptyStateAction;
}) {
  const { cardRef, getScrollElement } = useListScroller();
  const getItemKey = useCallback((index: number) => jobs[index].id, [jobs]);
  const { bodyRef, items, paddingTop, paddingBottom, measureRow } =
    useVirtualRows<HTMLUListElement>({
      count: jobs.length,
      getItemKey,
      getScrollElement,
      estimateRowPx: ESTIMATED_CARD_PX,
      overscan: OVERSCAN
    });
  // The list is both the card the page scroller is found from and the body the rows start in.
  const listRef = useCallback(
    (node: HTMLUListElement | null) => {
      cardRef(node);
      bodyRef.current = node;
    },
    [cardRef, bodyRef]
  );

  if (jobs.length === 0) {
    return (
      <EmptyResult
        className="mb-4 rounded-xl border border-warm-line bg-warm-surface"
        action={emptyAction}
      />
    );
  }

  return (
    // One panel with hairlines, like the table it replaces, not a box per job
    <ul
      ref={listRef}
      className="mb-4 divide-y divide-warm-line overflow-hidden rounded-xl border border-warm-line bg-warm-surface"
    >
      <VirtualSpacerItem height={paddingTop} />
      {items.map((item) => {
        const job = jobs[item.index];
        return (
          <JobCard
            key={item.key}
            job={job}
            index={item.index}
            total={jobs.length}
            cardRef={measureRow}
            showArchivedMarker={showArchivedMarker}
            busy={busyJobId === job.id}
            onPickStatus={onPickStatus}
            onEdit={onEdit}
            onToggleArchive={onToggleArchive}
            onBlacklistCompany={onBlacklistCompany}
            onDelete={onDelete}
          />
        );
      })}
      <VirtualSpacerItem height={paddingBottom} />
    </ul>
  );
}
