import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Sheet, SheetTrigger } from '@job-tracker/ui/components/sheet';
import type { JobRow } from '@/features/jobs/types';

import { useStatusChoices, useStatusPillLabel } from '../use-status-choices';
import type { StatusPick } from '../use-status-change';
import { PickList, PickSheetContent } from './PickSheet';
import { StatusBadge } from '@/components/StatusBadge';

/** The phone's status menu: the pill opens a bottom sheet of the statuses. */
export function StatusSheet({
  row,
  onPick
}: {
  row: JobRow;
  onPick: (row: JobRow, pick: StatusPick) => void;
}) {
  const [open, setOpen] = useState(false);
  const label = useStatusPillLabel(row);
  if (!row.status) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        // The tap area reaches past the pill to about 44px tall, so a tap beside it does not open the card
        className="relative inline-flex max-w-full cursor-pointer rounded-full outline-none after:absolute after:-inset-x-1.5 after:-inset-y-2 focus-visible:ring-2 focus-visible:ring-ring/30"
        aria-label={label}
      >
        <StatusBadge
          status={row.status}
          color={row.statusColor}
          className="min-w-0"
        />
      </SheetTrigger>
      <PickSheetContent row={row}>
        <StatusPickList
          row={row}
          onPick={(pick) => {
            setOpen(false);
            onPick(row, pick);
          }}
        />
      </PickSheetContent>
    </Sheet>
  );
}

/** Mounted only while the sheet is open, so a closed pill subscribes to no option list. */
function StatusPickList({
  row,
  onPick
}: {
  row: JobRow;
  onPick: (pick: StatusPick) => void;
}) {
  const { t } = useTranslation('jobs');
  const choices = useStatusChoices();

  return (
    <PickList
      label={t('list.statusMenu.statusGroup')}
      choices={choices.map((choice) => ({
        value: choice.status,
        color: choice.statusColor
      }))}
      current={row.status}
      onPick={(value) => {
        const choice = choices.find((item) => item.status === value);
        if (choice) onPick(choice);
      }}
    />
  );
}
