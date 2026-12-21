import { useState } from 'react';
import {
  Ban,
  CircleCheck,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@job-tracker/ui/components/dropdown-menu';
import { isClosed, type JobRow } from '@/features/jobs/types.ts';
import { ROW_OPENER } from '@job-tracker/ui/list';
import { cn } from '@job-tracker/ui/lib/utils';

import type { OutcomePick } from '../use-status-change';
import { CloseAsSheet, CloseAsSubmenu } from './CloseAs';

export function RowMenu({
  row,
  disabled,
  onEdit,
  onBlacklistCompany,
  onDelete,
  onPickOutcome,
  isCellOpener = false,
  closeInSheet = false,
  triggerClassName
}: {
  row: JobRow;
  disabled: boolean;
  onEdit: (id: string) => void;
  onBlacklistCompany: (row: JobRow) => void;
  onDelete: (row: JobRow) => void;
  /** "Close as" an outcome, or "Reopen" with ''. */
  onPickOutcome: (row: JobRow, pick: OutcomePick) => void;
  /** Opens on a click anywhere in its table cell (`ROW_CELL`). */
  isCellOpener?: boolean;
  /** On a phone, "Close as" opens a bottom sheet in place of a submenu. */
  closeInSheet?: boolean;
  triggerClassName?: string;
}) {
  const { t } = useTranslation('jobs');
  const canBlacklist = row.company.trim().length > 0;
  const [closeSheetOpen, setCloseSheetOpen] = useState(false);

  return (
    <div className="flex h-full items-center justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          {...(isCellOpener ? ROW_OPENER : {})}
          // Borderless at rest: an outlined box on every row was the loudest mark in the list.
          className={cn(
            'size-8 border-transparent text-muted-foreground hover:text-foreground dark:bg-transparent',
            isCellOpener &&
              'group-hover/cell:bg-input/50 group-hover/cell:text-foreground',
            triggerClassName
          )}
          aria-label={t('list.table.rowMenu', { company: row.company })}
          disabled={disabled}
          onClick={(e) => e.stopPropagation()}
        >
          {/* 32px to click, as the other row controls; the primitive defaults to 24 */}
          <MoreHorizontal className="size-4" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem className="gap-2" onClick={() => onEdit(row.id)}>
            <Pencil className="size-3.5" aria-hidden="true" />
            {t('list.table.menuEdit')}
          </DropdownMenuItem>
          {isClosed(row) ? (
            <DropdownMenuItem
              className="gap-2"
              onClick={() => onPickOutcome(row, { outcome: '' })}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {t('list.table.menuReopen')}
            </DropdownMenuItem>
          ) : closeInSheet ? (
            <DropdownMenuItem
              className="gap-2"
              onClick={() => setCloseSheetOpen(true)}
            >
              <CircleCheck className="size-3.5" aria-hidden="true" />
              {t('list.table.menuCloseAs')}
            </DropdownMenuItem>
          ) : (
            <CloseAsSubmenu row={row} onPick={onPickOutcome} />
          )}
          {canBlacklist && (
            <DropdownMenuItem
              className="gap-2"
              onClick={() => onBlacklistCompany(row)}
            >
              <Ban className="size-3.5" aria-hidden="true" />
              {t('list.table.menuBlacklist')}
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="gap-2 text-destructive"
            onClick={() => onDelete(row)}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            {t('list.table.menuDelete')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {closeInSheet && (
        <CloseAsSheet
          row={row}
          open={closeSheetOpen}
          onOpenChange={setCloseSheetOpen}
          onPick={onPickOutcome}
        />
      )}
    </div>
  );
}
