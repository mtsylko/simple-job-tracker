import { memo, type Ref } from 'react';

import { formatDisplayDate } from '@/lib/format-date';
import type { JobRow } from '@/features/jobs/types';
import { rowOpenHandlers, ROW_OPEN_CLASS } from '@/lib/row-open';
import { cn } from '@/lib/utils';

import { CompanyCell } from './TableCells/CompanyCell';
import { RowMenu } from './TableCells/RowMenu';
import { StatusSheet } from './TableCells/StatusSheet';
import type { StatusPick } from './use-status-change';

/** One application in the phone list; memoized, so cards already on screen skip the render each time the page scrolls. */
export const JobCard = memo(function JobCard({
  job,
  index,
  total,
  cardRef,
  showArchivedMarker,
  busy,
  onPickStatus,
  onEdit,
  onToggleArchive,
  onBlacklistCompany,
  onDelete
}: {
  job: JobRow;
  /** The card's place in the whole list, not among the rendered cards. */
  index: number;
  total: number;
  cardRef: Ref<HTMLLIElement>;
  showArchivedMarker: boolean;
  busy: boolean;
  onPickStatus: (row: JobRow, pick: StatusPick) => void;
  onEdit: (id: string) => void;
  onToggleArchive: (row: JobRow) => void;
  onBlacklistCompany: (row: JobRow) => void;
  onDelete: (row: JobRow) => void;
}) {
  return (
    <li
      ref={cardRef}
      // The virtualizer reads data-index to measure the card; the set size counts the cards not in the DOM.
      data-index={index}
      aria-posinset={index + 1}
      aria-setsize={total}
    >
      {/* The company name opens the card; a tap anywhere else is forwarded to it, the menu and markers keep their own */}
      <div {...rowOpenHandlers} className={cn('p-3.5', ROW_OPEN_CLASS)}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <CompanyCell row={job} showArchivedMarker={showArchivedMarker} />
          </div>
          <div className="-mt-2.5 -mr-3 shrink-0">
            <RowMenu
              row={job}
              disabled={busy}
              // A thumb-sized target; the margins keep the dots where they were
              triggerClassName="size-9"
              onEdit={onEdit}
              onToggleArchive={onToggleArchive}
              onBlacklistCompany={onBlacklistCompany}
              onDelete={onDelete}
            />
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
          {job.status && <StatusSheet row={job} onPick={onPickStatus} />}
          {job.appliedAt && (
            <span className="num">{formatDisplayDate(job.appliedAt)}</span>
          )}
          {job.role && <span className="truncate">{job.role}</span>}
        </div>
      </div>
    </li>
  );
});
