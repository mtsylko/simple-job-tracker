import type { JobCustomFieldValue, JobFieldType } from '@job-tracker/shared';

// The date picker stores `YYYY-MM-DD`; `new Date('42')` alone would read a year out of any number.
const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;
const NUMBER = /^-?\d+(?:[.,]\d+)?$/;

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

/** The option a value names, matched without case, in the option's own spelling. */
function matchOption(value: string, options: string[]): string | undefined {
  const wanted = value.trim().toLowerCase();
  return options.find((option) => option.toLowerCase() === wanted);
}

function matchOptions(values: string[], options: string[]): string[] {
  const matched = values
    .map((value) => matchOption(value, options))
    .filter((value): value is string => value !== undefined);
  return Array.from(new Set(matched));
}

/** A stored value under a field's new type: itself if it fits, a clear conversion, or `undefined` when nothing fits. */
export function convertFieldValue(
  value: unknown,
  type: JobFieldType,
  options: string[] | null
): Exclude<JobCustomFieldValue, null> | undefined {
  switch (type) {
    case 'text':
    case 'textarea':
      if (typeof value === 'string') return value;
      if (typeof value === 'number' && Number.isFinite(value)) {
        return String(value);
      }
      if (isStringArray(value) && value.length > 0) return value.join(', ');
      return undefined;

    case 'number':
      if (typeof value === 'number' && Number.isFinite(value)) return value;
      if (typeof value === 'string' && NUMBER.test(value.trim())) {
        return Number(value.trim().replace(',', '.'));
      }
      return undefined;

    case 'date':
      return typeof value === 'string' &&
        ISO_DATE.test(value.trim()) &&
        !Number.isNaN(new Date(value).getTime())
        ? value
        : undefined;

    case 'boolean':
      return typeof value === 'boolean' ? value : undefined;

    case 'select': {
      const single =
        typeof value === 'string'
          ? value
          : isStringArray(value) && value.length === 1
            ? value[0]
            : undefined;
      return single === undefined
        ? undefined
        : matchOption(single, options ?? []);
    }

    case 'multiselect': {
      let matched: string[] = [];
      if (isStringArray(value)) {
        matched = matchOptions(value, options ?? []);
      } else if (typeof value === 'string') {
        // "A, B" is what a multiple choice becomes as text, so it splits back
        const whole = matchOption(value, options ?? []);
        matched = whole
          ? [whole]
          : matchOptions(value.split(','), options ?? []);
      }
      return matched.length > 0 ? matched : undefined;
    }
  }
}
