import { useEffect, type ReactElement } from 'react';
import type { TFunction } from 'i18next';
import type { JobStatusOption } from '@job-tracker/shared';

import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet
} from '@job-tracker/ui/components/field';
import { ClearableSelectField } from '@/components/ClearableSelectField';
import { type JobFormValues } from '@/features/jobs/types';
import { statusBadgeStyle } from '@/features/jobs/status-badge-colors';
import { handleRadioGroupKeyDown, radioTabIndex } from '@/lib/radio-group-keys';

import type { SectionField } from './form-field-order';
import type { JobFormFieldChangeHandler } from './job-form.schema';
import { SortableFieldGroup } from './sortable-field-group';

export function StatusSection({
  values,
  statusOptions,
  outcomeOptions,
  onFieldChange,
  order,
  onOrderChange,
  t
}: {
  values: JobFormValues;
  statusOptions: JobStatusOption[];
  outcomeOptions: string[];
  onFieldChange: JobFormFieldChangeHandler;
  order: readonly SectionField<'status'>[];
  onOrderChange: (next: SectionField<'status'>[]) => void;
  t: TFunction<'jobs'>;
}) {
  // A job with no status gets the user's default once the options load.
  useEffect(() => {
    if (values.status || statusOptions.length === 0) {
      return;
    }
    const fallback =
      statusOptions.find((option) => option.isDefault) ?? statusOptions[0];
    onFieldChange('status', fallback.value);
  }, [values.status, statusOptions, onFieldChange]);

  const hasCheckedStatus = statusOptions.some(
    (option) => option.value === values.status
  );

  const fields = {
    statusPicker: (
      <div
        role="radiogroup"
        aria-label={t('form.fields.status')}
        className="flex flex-wrap gap-2"
      >
        {statusOptions.map((option, index) => {
          const badge = statusBadgeStyle(option.color);
          const isChecked = values.status === option.value;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isChecked}
              tabIndex={radioTabIndex(isChecked, index, hasCheckedStatus)}
              onClick={() => onFieldChange('status', option.value)}
              onKeyDown={(event) =>
                handleRadioGroupKeyDown(event, (next) =>
                  onFieldChange('status', statusOptions[next].value)
                )
              }
              style={badge.badge}
              /* The ring marks the selection: fading the other chips drops their text below 4.5:1 contrast */
              className={`status-badge cursor-pointer transition-shadow ${
                isChecked
                  ? 'ring-2 ring-clay ring-offset-1'
                  : 'hover:ring-2 hover:ring-warm-line-2 hover:ring-offset-1'
              }`}
            >
              <span className="status-badge-dot" style={badge.dot} />
              <span className="truncate">{option.value}</span>
            </button>
          );
        })}
      </div>
    ),

    outcome: (
      <Field className="gap-1.5 md:max-w-80">
        <FieldLabel htmlFor="job-outcome">
          {t('form.fields.outcomeOptional')}
        </FieldLabel>
        <ClearableSelectField
          id="job-outcome"
          options={outcomeOptions.map((value) => ({ value, label: value }))}
          value={values.outcome}
          onChange={(value) =>
            onFieldChange('outcome', value as JobFormValues['outcome'])
          }
          placeholder={t('form.placeholders.noOutcomeYet')}
          clearLabel={t('selectField.clearField', {
            ns: 'common',
            field: t('form.fields.outcome')
          })}
        />
      </Field>
    )
  } satisfies Record<SectionField<'status'>, ReactElement>;

  return (
    <FieldSet className="min-w-0">
      {/* Stays on phones: it is the only label the status chips have */}
      <FieldLegend className="mb-2">
        {t('form.sections.applicationStatus')}
      </FieldLegend>
      {/* Spacing sits on the group: a margin on one field would move with it when fields are reordered */}
      <SortableFieldGroup
        order={order}
        onOrderChange={onOrderChange}
        renderField={(field) => fields[field]}
        reorderLabel={t('form.reorderField')}
        className="gap-8"
      />
    </FieldSet>
  );
}
