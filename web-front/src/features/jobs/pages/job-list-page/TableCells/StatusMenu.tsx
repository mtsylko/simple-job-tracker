import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem
} from '@/components/ui/dropdown-menu-radio';
import type { JobRow } from '@/features/jobs/types';
import { ROW_OPENER } from '@/lib/row-open';

import { useStatusChoices, useStatusPillLabel } from '../use-status-choices';
import type { StatusPick } from '../use-status-change';
import { RowStatusBadge } from './StatusBadge';

type StatusMenuItemsProps = {
  row: JobRow;
  onPick: (row: JobRow, pick: StatusPick) => void;
};

/** The status pill opens a menu of the statuses as radio items. */
export function StatusMenu({
  row,
  showOutcome,
  onPick
}: StatusMenuItemsProps & {
  /** A closed row's pill shows its outcome. */
  showOutcome: boolean;
}) {
  const label = useStatusPillLabel(row, showOutcome);
  if (!row.status) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        {...ROW_OPENER}
        // The pill is the control; the primitive's button look is undone here
        className="relative size-auto max-w-full rounded-full border-0 bg-transparent p-0 font-normal text-muted-foreground hover:bg-transparent active:translate-y-0 aria-expanded:bg-transparent dark:bg-transparent"
        aria-label={label}
      >
        <RowStatusBadge
          row={row}
          showOutcome={showOutcome}
          className="min-w-0 transition-shadow group-hover/cell:ring-2 group-hover/cell:ring-warm-line-2 group-hover/cell:ring-offset-1 group-aria-expanded/button:ring-2 group-aria-expanded/button:ring-warm-line-2 group-aria-expanded/button:ring-offset-1"
        />
        {/* Beside the pill, not after it in the row, so a long status keeps the column's width; ml-0.5 keeps it inside the cell's px-3.5 */}
        <ChevronDown
          className="absolute left-full ml-0.5 size-3.5 opacity-0 transition-opacity group-hover/cell:opacity-100 group-focus-visible/button:opacity-100 group-aria-expanded/button:opacity-100"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <StatusMenuItems row={row} onPick={onPick} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Mounted only while the menu is open, so a closed pill subscribes to no option list. */
function StatusMenuItems({ row, onPick }: StatusMenuItemsProps) {
  const { t } = useTranslation('jobs');
  const choices = useStatusChoices();

  return (
    <DropdownMenuRadioGroup
      label={t('list.statusMenu.statusGroup')}
      value={row.status}
      onValueChange={(value: string) => {
        const choice = choices.find((item) => item.status === value);
        if (choice) onPick(row, choice);
      }}
    >
      {choices.map((choice) => (
        <DropdownMenuRadioItem
          key={choice.status}
          value={choice.status}
          closeOnClick
        >
          <span
            className="size-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: choice.statusColor }}
            aria-hidden="true"
          />
          <span className="truncate">{choice.status}</span>
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
}
