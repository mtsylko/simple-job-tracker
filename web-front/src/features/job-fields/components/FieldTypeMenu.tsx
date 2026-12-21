import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { JOB_FIELD_TYPES, type JobFieldType } from '@job-tracker/shared';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@job-tracker/ui/components/dropdown-menu';
import { ROW_OPENER } from '@job-tracker/ui/list';

/** The field's type as text that opens the list of types, as its options open their dialog. */
export function FieldTypeMenu({
  type,
  disabled,
  isCellOpener = false,
  onPick
}: {
  type: JobFieldType;
  disabled: boolean;
  /** Opens on a click anywhere in its column (`ROW_CELL`). */
  isCellOpener?: boolean;
  onPick: (type: JobFieldType) => void;
}) {
  const { t } = useTranslation('jobFields');
  const label = t(`types.${type}`);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        {...(isCellOpener ? ROW_OPENER : {})}
        // Text at rest, underlined as the options under it; the primitive's button look is undone here
        className="size-auto max-w-full justify-start rounded-sm border-0 bg-transparent p-0 text-left text-sm font-normal whitespace-normal text-muted-foreground underline decoration-dotted underline-offset-2 hover:bg-transparent hover:text-foreground hover:decoration-solid active:translate-y-0 aria-expanded:bg-transparent aria-expanded:text-foreground dark:bg-transparent"
        aria-label={t('list.typeButton', { type: label })}
        disabled={disabled}
      >
        {label}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {JOB_FIELD_TYPES.map((option) => (
          <DropdownMenuItem
            key={option}
            className="justify-between gap-2"
            onClick={() => onPick(option)}
          >
            {t(`types.${option}`)}
            {option === type && (
              <Check className="size-3.5" aria-hidden="true" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
