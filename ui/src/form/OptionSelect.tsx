import { type ComponentProps, type ReactNode } from 'react';
import { Plus } from 'lucide-react';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from '@job-tracker/ui/components/select';
import { cn } from '@job-tracker/ui/lib/utils';

const ADD_NEW = '__option-select-add-new__';

/** `pr-7` keeps the text clear of the absolutely placed tick; the rest centres an icon on its text. */
const ITEM_CLASS = 'pr-7 *:first:items-center';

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
  /** A last row that opens a way to add an option, and picks nothing itself. */
  addNew?: { label: string; onPick: () => void };
};

/** A select drawn from a list of values; the other props go to its trigger. */
export function OptionSelect<Option extends string>({
  options,
  value,
  onChange,
  renderOption = (option) => option,
  placeholder,
  addNew,
  disabled,
  className,
  ...triggerProps
}: OptionSelectProps<Option>) {
  const listed = options.flatMap((entry) =>
    typeof entry === 'string' ? [entry] : entry.options
  );
  const picked = listed.find((option) => option === value);

  function handleChange(next: string | null) {
    if (next === ADD_NEW) {
      addNew?.onPick();
      return;
    }

    const option = listed.find((option) => option === next);
    if (option !== undefined) {
      onChange(option);
    }
  }

  const drawItem = (option: Option) => (
    <SelectItem key={option} value={option} className={ITEM_CLASS}>
      {/* Lines the options up with the text beside the plus. */}
      {addNew && <span className="w-3.5 shrink-0" aria-hidden="true" />}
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
        {addNew && (
          <>
            {listed.length > 0 && <SelectSeparator className="my-0" />}
            <SelectItem value={ADD_NEW} className={ITEM_CLASS}>
              <Plus className="text-muted-foreground" aria-hidden="true" />
              {addNew.label}
            </SelectItem>
          </>
        )}
      </SelectContent>
    </Select>
  );
}
