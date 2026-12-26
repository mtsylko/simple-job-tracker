import { useRef } from 'react';
import { X } from 'lucide-react';

import { Button } from '@job-tracker/ui/components/button';
import { cn } from '@job-tracker/ui/lib/utils';

import { OptionSelect, type OptionSelectProps } from './OptionSelect';

type ClearableSelectFieldProps<Option extends string> = Omit<
  OptionSelectProps<Option>,
  'className' | 'onChange'
> & {
  /** Clearing gives an empty string. */
  onChange: (value: Option | '') => void;
  /** Without it the field has no clear button, as a required field should. */
  clearLabel?: string;
};

/** A select with a clear button inside it while a value is picked. */
export function ClearableSelectField<Option extends string>({
  clearLabel,
  ...selectProps
}: ClearableSelectFieldProps<Option>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canClear =
    clearLabel !== undefined &&
    Boolean(selectProps.value) &&
    !selectProps.disabled;

  return (
    <div ref={containerRef} className="relative">
      <OptionSelect
        {...selectProps}
        // Keep the value from running under the clear button while it shows.
        className={cn(canClear && '[&_[data-slot=select-value]]:pr-8')}
      />
      {canClear ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            selectProps.onChange('');
            // The button goes away with the value, so focus stays on the field.
            containerRef.current
              ?.querySelector<HTMLElement>('[data-slot=select-trigger]')
              ?.focus();
          }}
          aria-label={clearLabel}
          className="absolute top-1/2 right-7 -translate-y-1/2 text-muted-foreground"
        >
          <X className="size-3.5" aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
