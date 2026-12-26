import { type ComponentProps, type ReactNode } from 'react';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@job-tracker/ui/components/select';
import { cn } from '@job-tracker/ui/lib/utils';

export type OptionGroup<Option extends string> = {
  label: string;
  options: readonly Option[];
};

export type OptionSelectProps<Option extends string> = Omit<
  ComponentProps<typeof SelectTrigger>,
  'children' | 'defaultValue' | 'onChange' | 'value'
> & {
  options: readonly (Option | OptionGroup<Option>)[];
  /** A value that is not among the options shows the placeholder. */
  value: string | null;
  onChange: (option: Option) => void;
  /** Draws an option in the list and as the picked value; without it the option is its own text. */
  renderOption?: (option: Option) => ReactNode;
  placeholder?: string;
};

/** A select drawn from a list of values; the other props go to its trigger. */
export function OptionSelect<Option extends string>({
  options,
  value,
  onChange,
  renderOption = (option) => option,
  placeholder,
  disabled,
  className,
  ...triggerProps
}: OptionSelectProps<Option>) {
  const listed = options.flatMap((entry) =>
    typeof entry === 'string' ? [entry] : entry.options
  );
  const picked = listed.find((option) => option === value);

  function handleChange(next: string | null) {
    const option = listed.find((option) => option === next);
    if (option !== undefined) {
      onChange(option);
    }
  }

  const drawItem = (option: Option) => (
    // `pr-7` keeps the text clear of the absolutely placed tick; the rest centres an icon on its text.
    <SelectItem
      key={option}
      value={option}
      className="pr-7 *:first:items-center"
    >
      {renderOption(option)}
    </SelectItem>
  );

  return (
    <Select<string>
      // Base UI would print a value that is not listed instead of the placeholder.
      value={picked ?? ''}
      onValueChange={handleChange}
      disabled={disabled}
    >
      <SelectTrigger className={cn('w-full', className)} {...triggerProps}>
        <SelectValue placeholder={placeholder}>
          {picked === undefined ? undefined : renderOption(picked)}
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="start" alignItemWithTrigger={false}>
        {options.map((entry) =>
          typeof entry === 'string' ? (
            drawItem(entry)
          ) : (
            <SelectGroup key={entry.label}>
              <SelectLabel>{entry.label}</SelectLabel>
              {entry.options.map(drawItem)}
            </SelectGroup>
          )
        )}
      </SelectContent>
    </Select>
  );
}
