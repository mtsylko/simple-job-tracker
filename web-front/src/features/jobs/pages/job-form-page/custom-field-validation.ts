import type { TFunction } from 'i18next';
import type {
  JobCustomFields,
  JobCustomFieldValue,
  JobFieldDefinition,
  JobFieldType
} from '@job-tracker/shared';

/** Errors keyed by field `key`; empty when every required field has a value. */
export type CustomFieldErrors = Record<string, string>;

/** Mirrors web-api's `buildCustomFieldsSchema`, so the inline error matches what a submit is rejected for. */
function isMissing(type: JobFieldType, value: JobCustomFieldValue): boolean {
  switch (type) {
    case 'text':
    case 'textarea':
    case 'date':
    case 'select':
      return typeof value !== 'string' || value.trim() === '';
    case 'multiselect':
      return !Array.isArray(value) || value.length === 0;
    case 'number':
      return typeof value !== 'number';
    case 'boolean':
      return typeof value !== 'boolean';
  }
}

/** Checks required fields only; the server also rejects unknown keys and values outside the options. */
export function validateCustomFields(
  definitions: JobFieldDefinition[],
  values: JobCustomFields,
  t: TFunction<'jobs'>
): CustomFieldErrors {
  const errors: CustomFieldErrors = {};

  for (const definition of definitions) {
    if (!definition.required) {
      continue;
    }

    if (isMissing(definition.type, values[definition.key] ?? null)) {
      errors[definition.key] = t('form.validation.customFieldRequired', {
        label: definition.label
      });
    }
  }

  return errors;
}
