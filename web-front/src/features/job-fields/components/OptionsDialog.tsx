import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Modal } from '@job-tracker/ui/modal';
import { FieldError } from '@job-tracker/ui/components/field';

import { OptionsEditor } from './OptionsEditor';

/** Edits a choice field's options: the one part of a field that does not fit in its row. */
export function OptionsDialog({
  open,
  label,
  options,
  onSave,
  onClose
}: {
  open: boolean;
  label: string;
  options: string[];
  onSave: (options: string[]) => Promise<void>;
  onClose: () => void;
}) {
  const { t } = useTranslation('jobFields');
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(options);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setDraft(options);
    setError(null);
    onClose();
  };

  const save = async () => {
    if (draft.length === 0) {
      setError(t('validation.optionsRequired'));
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      await onSave(draft);
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : t('form.saveError')
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={t('optionsDialog.title', { label })}
      confirmLabel={t('form.save')}
      cancelLabel={t('form.cancel')}
      confirmPending={isSaving}
      initialFocus={inputRef}
      onConfirm={() => void save()}
      onCancel={close}
    >
      {/* The title already names the list on screen */}
      <label htmlFor={`${id}-options`} className="sr-only">
        {t('form.optionsLabel')}
      </label>
      <OptionsEditor
        inputId={`${id}-options`}
        inputRef={inputRef}
        options={draft}
        onChange={(next) => {
          setDraft(next);
          setError(null);
        }}
      />
      <FieldError className="mt-1.5">{error}</FieldError>
    </Modal>
  );
}
