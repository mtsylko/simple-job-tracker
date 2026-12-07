import { useState } from 'react';
import type { TFunction } from 'i18next';
import type { JobCustomFields, JobCustomFieldValue } from '@job-tracker/shared';

import {
  validateCustomFields,
  type CustomFieldErrors
} from './custom-field-validation';
import { useJobFieldDefinitions } from './use-job-field-definitions';

/** Definitions, inline errors and handlers for the custom fields; their values stay in the form's state. */
export function useCustomFields({
  customFields,
  setCustomFields,
  t
}: {
  customFields: JobCustomFields;
  setCustomFields: (
    updater: (prev: JobCustomFields) => JobCustomFields
  ) => void;
  t: TFunction<'jobs'>;
}) {
  const { definitions } = useJobFieldDefinitions();
  const [errors, setErrors] = useState<CustomFieldErrors>({});

  function handleChange(key: string, value: JobCustomFieldValue) {
    setCustomFields((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) {
        return prev;
      }

      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function validate(): boolean {
    const nextErrors = validateCustomFields(definitions, customFields, t);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  return { definitions, errors, handleChange, validate };
}
