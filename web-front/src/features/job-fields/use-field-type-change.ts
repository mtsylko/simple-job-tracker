import { useState } from 'react';
import type { JobFieldType, UpdateJobFieldInput } from '@job-tracker/shared';

import { ApiError } from '@/lib/api-client';
import { notifyActionError } from '@/lib/notifications';

export type FieldTypeChange = Pick<
  UpdateJobFieldInput,
  'type' | 'options' | 'discardIncompatibleValues'
>;

type Pending = { type: JobFieldType; options?: string[]; count: number };

/** Changes a field's type, holding a change that would clear stored values until the user confirms it. */
export function useFieldTypeChange(
  onTypeChange: (change: FieldTypeChange) => Promise<void>
) {
  const [pending, setPending] = useState<Pending | null>(null);
  const [isChanging, setIsChanging] = useState(false);

  // Resolves once the change is made or held for the confirm; any other failure is thrown
  const request = async (type: JobFieldType, options?: string[]) => {
    setIsChanging(true);
    try {
      await onTypeChange({ type, options });
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === 'JOB_FIELD_TYPE_CHANGE_CLEARS_VALUES'
      ) {
        setPending({ type, options, count: Number(error.params?.count ?? 0) });
        return;
      }
      throw error;
    } finally {
      setIsChanging(false);
    }
  };

  const confirm = async () => {
    if (!pending) return;
    setIsChanging(true);
    try {
      await onTypeChange({
        type: pending.type,
        options: pending.options,
        discardIncompatibleValues: true
      });
    } catch (error) {
      notifyActionError('updated', 'jobField', error);
    } finally {
      setPending(null);
      setIsChanging(false);
    }
  };

  return {
    pending,
    isChanging,
    request,
    confirm,
    cancel: () => setPending(null)
  };
}
