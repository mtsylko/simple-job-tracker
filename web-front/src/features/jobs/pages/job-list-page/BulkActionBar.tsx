import { ChevronDown, CircleCheck, Download, RotateCcw, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/button-variants';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

import { OutcomeItems } from './TableCells/CloseAs';

/** Floats over the table's foot, so it never shifts the list; Close as takes only the open rows, and Reopen shows once every selected row is closed. */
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

  // Same surface as the app's popovers and menus; 10px above and below the 32px buttons, the toast's height
  return (
    <div
      role="toolbar"
      aria-label={t('list.bulk.toolbar')}
      className="absolute bottom-8 left-1/2 z-40 flex w-max -translate-x-1/2 items-center gap-1.5 rounded-lg bg-popover px-2 py-2.5 text-popover-foreground shadow-md ring-1 ring-foreground/10"
    >
      <span className="num px-2 text-sm font-medium whitespace-nowrap">
        {t('list.bulk.selected', { count: selectedCount })}
      </span>

      {/* Equal columns, so every action button takes the widest one's width */}
      <div className="grid auto-cols-fr grid-flow-col gap-1.5">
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
      </div>

      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label={t('list.bulk.clear')}
        disabled={isPending}
        onClick={onClear}
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  );
}
