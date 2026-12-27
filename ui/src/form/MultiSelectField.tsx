import { Fragment } from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@job-tracker/ui/components/select';
import { useUiLabels } from '@job-tracker/ui/labels';
import { cn } from '@job-tracker/ui/lib/utils';

import { OPTION_ITEM_CLASS, OPTION_LIST_CLASS } from './option-item-class';
import type { SelectFieldProps } from './SelectField';

export type MultiSelectFieldProps<Option extends string> = Omit<
  SelectFieldProps<Option>,
  'addNew' | 'onChange' | 'options' | 'value'
> & {
  options: readonly Option[];
  /** Values that are not among the options are left out. */
  values: readonly string[];
  /** Gets the picks in the order of the options, so the same set is always the same list. */
  onChange: (picked: Option[]) => void;
};

/** A `SelectField` that picks several options; its list stays open between picks. */
export function MultiSelectField<Option extends string>({
  options,
  values,
  onChange,
  renderOption = (option) => option,
  placeholder,
  disabled,
  className,
  ...triggerProps
}: MultiSelectFieldProps<Option>) {
  const labels = useUiLabels().multiSelectField;
  const picked = options.filter((option) => values.includes(option));

  return (
    <Select<string, true>
      multiple
      // The list stays open, so a click on Save or another field has to reach it at once.
      modal={false}
      value={picked}
      onValueChange={(next) =>
        onChange(options.filter((option) => next.includes(option)))
      }
      disabled={disabled}
    >
      <SelectTrigger className={cn('w-full', className)} {...triggerProps}>
        <SelectValue placeholder={placeholder}>
          {picked.length > 0 ? (
            // `w-0` keeps a long list of picks from widening the form on a phone.
            <span className="w-0 flex-1 truncate">
              {picked.map((option, index) => (
                <Fragment key={option}>
                  {index > 0 && ', '}
                  {renderOption(option)}
                </Fragment>
              ))}
            </span>
          ) : undefined}
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger={false}
        className={OPTION_LIST_CLASS}
      >
        {options.map((option) => (
          <SelectItem key={option} value={option} className={OPTION_ITEM_CLASS}>
            {renderOption(option)}
          </SelectItem>
        ))}
        {options.length === 0 && (
          <p className="px-2 py-1.5 text-xs text-muted-foreground">
            {labels.empty}
          </p>
        )}
      </SelectContent>
    </Select>
  );
}
