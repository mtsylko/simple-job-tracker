import { useId, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@job-tracker/ui/components/button';
import {
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle
} from '@job-tracker/ui/components/sheet';
import type { JobRow } from '@/features/jobs/types';
import { handleRadioGroupKeyDown, radioTabIndex } from '@/lib/radio-group-keys';

type PickChoice = { value: string; color?: string };

/** A phone's pick for one row: a bottom sheet headed by its company and role, with its own close button so the label follows the UI language. */
export function PickSheetContent({
  row,
  children
}: {
  row: JobRow;
  children: ReactNode;
}) {
  const { t } = useTranslation('jobs');

  return (
    <SheetContent
      side="bottom"
      showCloseButton={false}
      className="max-h-[85dvh] overflow-y-auto"
    >
      <div className="px-4 pt-4 pr-12 pb-1">
        <SheetTitle className="mb-2 truncate">
          {row.company.trim() || t('list.table.noCompany')}
        </SheetTitle>
        {row.role && (
          <SheetDescription className="truncate">{row.role}</SheetDescription>
        )}
      </div>
      <SheetClose
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="absolute top-4 right-4"
          />
        }
      >
        <X aria-hidden="true" />
        <span className="sr-only">{t('common:dialog.close')}</span>
      </SheetClose>
      {children}
    </SheetContent>
  );
}

/** Thumb-sized radio rows whose arrows only move focus, so nothing saves until a row is tapped or pressed. */
export function PickList({
  label,
  choices,
  current,
  onPick
}: {
  label: string;
  choices: PickChoice[];
  /** The value to check; '' checks none. */
  current: string;
  onPick: (value: string) => void;
}) {
  const labelId = useId();
  const hasChecked = choices.some((choice) => choice.value === current);

  return (
    <div role="radiogroup" aria-labelledby={labelId} className="pb-4">
      <div
        id={labelId}
        className="px-4 pt-2 pb-1 text-2xs font-medium text-muted-foreground"
      >
        {label}
      </div>
      {choices.map((choice, index) => {
        const checked = choice.value === current;
        return (
          <button
            key={choice.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={radioTabIndex(checked, index, hasChecked)}
            onClick={() => onPick(choice.value)}
            onKeyDown={(event) => handleRadioGroupKeyDown(event, () => {})}
            className="flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 text-left text-sm text-foreground outline-none focus-visible:bg-accent active:bg-accent"
          >
            {choice.color && (
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: choice.color }}
                aria-hidden="true"
              />
            )}
            <span className="min-w-0 flex-1 truncate">{choice.value}</span>
            {checked && (
              <Check className="size-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        );
      })}
    </div>
  );
}
