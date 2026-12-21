import { CircleCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import {
  DropdownMenuContent,
  DropdownMenuItem
} from '@job-tracker/ui/components/dropdown-menu';
import {
  DropdownMenuSub,
  DropdownMenuSubTrigger
} from '@job-tracker/ui/components/dropdown-menu-sub';
import { Sheet } from '@job-tracker/ui/components/sheet';
import type { JobRow } from '@/features/jobs/types';
import { useJobOutcomeOptions } from '@/features/jobs/use-job-outcome-options';

import type { OutcomePick } from '../use-status-change';
import { PickList, PickSheetContent } from './PickSheet';

type CloseAsProps = {
  row: JobRow;
  onPick: (row: JobRow, pick: OutcomePick) => void;
};

/** "Close as" in a row's ⋯ menu: a submenu of the outcomes. */
export function CloseAsSubmenu({ row, onPick }: CloseAsProps) {
  const { t } = useTranslation('jobs');

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="gap-2">
        <CircleCheck className="size-3.5" aria-hidden="true" />
        {t('list.table.menuCloseAs')}
      </DropdownMenuSubTrigger>
      <DropdownMenuContent side="right" align="start" sideOffset={8}>
        <OutcomeItems onPick={(outcome) => onPick(row, { outcome })} />
      </DropdownMenuContent>
    </DropdownMenuSub>
  );
}

/** The outcomes as menu items, mounted only while their menu is open, so a closed menu subscribes to no option list. */
export function OutcomeItems({
  onPick
}: {
  onPick: (outcome: string) => void;
}) {
  const { outcomeOptions } = useJobOutcomeOptions();

  return outcomeOptions.map((outcome) => (
    <DropdownMenuItem key={outcome} onClick={() => onPick(outcome)}>
      <span className="truncate">{outcome}</span>
    </DropdownMenuItem>
  ));
}

/** "Close as" on a phone: the menu item opens a bottom sheet of the outcomes. */
export function CloseAsSheet({
  row,
  open,
  onOpenChange,
  onPick
}: CloseAsProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <PickSheetContent row={row}>
        <CloseAsPickList
          onPick={(outcome) => {
            onOpenChange(false);
            onPick(row, { outcome });
          }}
        />
      </PickSheetContent>
    </Sheet>
  );
}

function CloseAsPickList({ onPick }: { onPick: (outcome: string) => void }) {
  const { t } = useTranslation('jobs');
  const { outcomeOptions } = useJobOutcomeOptions();

  return (
    <PickList
      label={t('list.table.menuCloseAs')}
      choices={outcomeOptions.map((value) => ({ value }))}
      current=""
      onPick={onPick}
    />
  );
}
