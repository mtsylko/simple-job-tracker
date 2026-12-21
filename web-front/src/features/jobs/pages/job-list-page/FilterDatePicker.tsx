import { X } from 'lucide-react';

import { Button } from '@job-tracker/ui/components/button';
import { LocalizedDatePicker } from '@/components/LocalizedDatePicker';

type FilterDatePickerProps = {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  displayFormat: string;
  placeholder: string;
  clearLabel: string;
};

/** Shows a clear button while a date is set, so the filter resets without opening the calendar. */
export function FilterDatePicker({
  id,
  value,
  onValueChange,
  displayFormat,
  placeholder,
  clearLabel
}: FilterDatePickerProps) {
  const isSet = Boolean(value);

  return (
    <div className="relative">
      <LocalizedDatePicker
        id={id}
        value={value}
        onValueChange={onValueChange}
        displayFormat={displayFormat}
        placeholder={placeholder}
      />
      {isSet ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onValueChange('')}
          aria-label={clearLabel}
          className="absolute top-1/2 right-7 -translate-y-1/2 text-muted-foreground"
        >
          <X className="size-3.5" aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
