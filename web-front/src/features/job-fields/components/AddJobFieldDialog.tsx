import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  JOB_FIELD_TYPES,
  jobFieldTypeHasOptions,
  type CreateJobFieldInput,
  type JobFieldType
} from '@job-tracker/shared';

import { Modal } from '@job-tracker/ui/modal';
import { CheckboxField } from '@job-tracker/ui/components/checkbox-field';
import {
  Field,
  FieldError,
  FieldLabel
} from '@job-tracker/ui/components/field';
import { Input } from '@job-tracker/ui/components/input';
import { SelectField } from '@job-tracker/ui/components/select-field';

import { OptionsEditor } from './OptionsEditor';

type Values = {
  label: string;
  type: JobFieldType;
  required: boolean;
  options: string[];
};

const EMPTY: Values = { label: '', type: 'text', required: false, options: [] };

/** Adds a field, in the same dialog as a new value on Categories. */
export function AddJobFieldDialog({
  open,
  onAdd,
  onClose
}: {
  open: boolean;
  onAdd: (input: CreateJobFieldInput) => Promise<void>;
  onClose: () => void;
}) {
  const { t } = useTranslation('jobFields');
  const id = useId();
  const labelRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState(EMPTY);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const hasOptions = jobFieldTypeHasOptions(values.type);
  const canSubmit = !isSubmitting && values.label.trim().length > 0;

  const typeOptions = JOB_FIELD_TYPES.map((type) => ({
    value: type,
    label: t(`types.${type}`)
  }));

  const update = (patch: Partial<Values>) =>
    setValues((prev) => ({ ...prev, ...patch }));

  const close = () => {
    setValues(EMPTY);
    setOptionsError(null);
    setSubmitError(null);
    onClose();
  };

  const submit = async () => {
    if (!canSubmit) {
      return;
    }
    if (hasOptions && values.options.length === 0) {
      setOptionsError(t('validation.optionsRequired'));
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await onAdd({
        label: values.label.trim(),
        type: values.type,
        required: values.required,
        options: hasOptions ? values.options : []
      });
      close();
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : t('form.saveError')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={t('addDialog.title')}
      confirmLabel={t('addDialog.confirm')}
      cancelLabel={t('form.cancel')}
      confirmPending={isSubmitting}
      confirmDisabled={!canSubmit}
      initialFocus={labelRef}
      onConfirm={() => void submit()}
      onCancel={close}
    >
      {/* The name on its own line, the type and Required under it */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-4 gap-y-4">
        <Field className="col-span-2 gap-1.5">
          <FieldLabel htmlFor={`${id}-label`}>
            {t('form.labelLabel')}
          </FieldLabel>
          <Input
            ref={labelRef}
            id={`${id}-label`}
            value={values.label}
            placeholder={t('form.labelPlaceholder')}
            disabled={isSubmitting}
            onChange={(event) => update({ label: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void submit();
              }
            }}
          />
        </Field>

        <Field className="gap-1.5">
          <FieldLabel htmlFor={`${id}-type`}>{t('form.typeLabel')}</FieldLabel>
          <SelectField
            id={`${id}-type`}
            options={typeOptions}
            value={values.type}
            disabled={isSubmitting}
            onChange={(next) => update({ type: next as JobFieldType })}
          />
        </Field>

        <CheckboxField
          id={`${id}-required`}
          label={t('form.requiredLabel')}
          checked={values.required}
          disabled={isSubmitting}
          onCheckedChange={(checked) => update({ required: checked })}
        />

        {hasOptions && (
          <Field className="col-span-2 gap-1.5">
            <FieldLabel htmlFor={`${id}-options`}>
              {t('form.optionsLabel')}
            </FieldLabel>
            <OptionsEditor
              inputId={`${id}-options`}
              options={values.options}
              onChange={(next) => {
                update({ options: next });
                setOptionsError(null);
              }}
            />
            <FieldError>{optionsError}</FieldError>
          </Field>
        )}
      </div>
      {submitError && (
        <p className="mt-3 text-xs text-destructive">{submitError}</p>
      )}
    </Modal>
  );
}
