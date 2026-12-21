import { ChevronDown, CircleCheck, Download, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { SelectionBar } from '@/components/SelectionBar';
import { Button } from '@job-tracker/ui/components/button';
import { buttonVariants } from '@job-tracker/ui/components/button-variants';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@job-tracker/ui/components/dropdown-menu';
import { cn } from '@job-tracker/ui/lib/utils';

import { OutcomeItems } from './TableCells/CloseAs';

/** Close as takes only the open rows, and Reopen shows once every selected row is closed. */
export function BulkActionBar({
  selectedCount,
  closableCount,
  reopenableCount,
  isPending,
  onCloseAs,
  onReopen,
  onExport,
  onClear
}: {
  selectedCount: number;
  closableCount: number;
  reopenableCount: number;
  isPending: boolean;
  onCloseAs: (outcome: string) => void;
  onReopen: () => void;
  onExport: () => void;
  onClear: () => void;
}) {
  const { t } = useTranslation('jobs');

  return (
    <SelectionBar
      label={t('list.bulk.toolbar')}
      count={t('list.bulk.selected', { count: selectedCount })}
      clearLabel={t('list.bulk.clear')}
      isPending={isPending}
      onClear={onClear}
    >
      {closableCount > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger
            // The primary button's look over the trigger's outline icon one
            className={cn(
              buttonVariants(),
              'w-auto gap-1.5 aria-expanded:bg-primary/80 aria-expanded:text-primary-foreground dark:bg-primary'
            )}
            disabled={isPending}
          >
            <CircleCheck className="size-3.5" aria-hidden="true" />
            {t('list.bulk.closeAs')}
            <ChevronDown className="size-3.5" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" sideOffset={8}>
            <OutcomeItems onPick={onCloseAs} />
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {closableCount === 0 && reopenableCount > 0 && (
        <Button
          type="button"
          className="gap-1.5"
          disabled={isPending}
          onClick={onReopen}
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          {t('list.bulk.reopen')}
        </Button>
      )}

      <Button
        type="button"
        variant="outline"
        className="gap-1.5"
        disabled={isPending}
        onClick={onExport}
      >
        <Download className="size-3.5" aria-hidden="true" />
        {t('list.bulk.export')}
      </Button>
    </SelectionBar>
  );
}
