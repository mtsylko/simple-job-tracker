import { useRef } from 'react';

import { ClearableSelectField } from '@job-tracker/ui/form';

import { NewOptionInput } from './NewOptionInput';
import { useJobFieldOptions } from './use-job-field-options';

export function EditableSelectField({
  id,
  value,
  onChange,
  values,
  onPersist,
  addNewOptionLabel,
  newOptionPlaceholder,
  placeholder,
  clearLabel
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  values: string[];
  onPersist: (value: string) => Promise<void>;
  addNewOptionLabel: string;
  newOptionPlaceholder: string;
  placeholder: string;
  /** Without it the field cannot be emptied, as Role cannot. */
  clearLabel?: string;
}) {
  const fieldState = useJobFieldOptions({
    values,
    currentValue: value,
    onPersist
  });

  // Cancelling "add new" puts back what was selected before it.
  const valueBeforeAdding = useRef('');

  return (
    <>
      {fieldState.isAddingNew ? (
        <NewOptionInput
          id={id}
          value={value}
          onChange={onChange}
          onAccept={() => fieldState.handleAccept(onChange)}
          onCancel={() => {
            fieldState.setIsAddingNew(false);
            onChange(valueBeforeAdding.current);
          }}
          placeholder={newOptionPlaceholder}
        />
      ) : (
        <ClearableSelectField
          id={id}
          options={fieldState.mergedOptions}
          value={value.trim()}
          onChange={onChange}
          addNew={{
            label: addNewOptionLabel,
            onPick: () => {
              valueBeforeAdding.current = value;
              fieldState.setIsAddingNew(true);
              onChange('');
            }
          }}
          placeholder={placeholder}
          clearLabel={clearLabel}
        />
      )}
      {fieldState.error && (
        <p className="mt-1 text-xs text-destructive">{fieldState.error}</p>
      )}
    </>
  );
}
