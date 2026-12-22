import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Modal } from '@job-tracker/ui/modal';
import { Field, FieldLabel } from '@job-tracker/ui/components/field';
import { FileUploadField } from '@job-tracker/ui/components/file-upload-field';
import { Input } from '@job-tracker/ui/components/input';
import { useCvVersionsStore } from '@/features/cv-versions/cv-version-store';
import { emptyCvVersionFormValues } from '@/features/cv-versions/types';
import { useCvAttachmentUpload } from '@/features/cv-versions/use-cv-attachment-upload';
import { notifyActionSuccess } from '@/lib/notifications';
import { useFileUploadLabels } from '@/lib/ui-labels';

/** A CV version made from another form's CV picker: a name and the file, the rest stays default; remount it per open for a blank form. */
export function AddCvVersionDialog({
  open,
  onCreated,
  onClose
}: {
  open: boolean;
  onCreated: (name: string) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation('cvVersions');
  const fileUploadLabels = useFileUploadLabels();
  const cvVersions = useCvVersionsStore((state) => state.cvVersions);
  const createCvVersion = useCvVersionsStore((state) => state.createCvVersion);
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [attachment, setAttachment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    label: attachmentLabel,
    setLabel: setAttachmentLabel,
    uploadPercent,
    upload
  } = useCvAttachmentUpload({ attachment, onAttachmentChange: setAttachment });

  const submit = async () => {
    const value = name.trim();
    if (!value || uploadPercent !== null || isSubmitting) {
      return;
    }

    // The application keeps the CV by name, so two versions must not share one
    const isDuplicate = cvVersions.some(
      (cv) => cv.name.trim().toLowerCase() === value.toLowerCase()
    );
    if (isDuplicate) {
      setError(t('addDialog.duplicate'));
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await createCvVersion({
        ...emptyCvVersionFormValues,
        name: value,
        attachment
      });
      notifyActionSuccess('created', 'cvVersion');
      onCreated(value);
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error && submitError.message.trim().length > 0
          ? submitError.message
          : t('form.validation.failedToSave')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={t('form.newCvVersionTitle')}
      confirmLabel={t('addDialog.confirm')}
      cancelLabel={t('addDialog.cancel')}
      confirmPending={isSubmitting}
      confirmDisabled={name.trim().length === 0 || uploadPercent !== null}
      initialFocus={nameRef}
      onConfirm={() => void submit()}
      onCancel={onClose}
    >
      <div className="flex flex-col gap-4">
        <Field className="gap-1.5">
          <FieldLabel htmlFor="add-cv-version-name">
            {t('form.fields.name')} <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            ref={nameRef}
            id="add-cv-version-name"
            value={name}
            disabled={isSubmitting}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'add-cv-version-error' : undefined}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void submit();
              }
            }}
          />
        </Field>

        <Field className="gap-1.5">
          <FieldLabel htmlFor="add-cv-version-attachment">
            {t('form.fields.attachment')}
          </FieldLabel>
          <FileUploadField
            id="add-cv-version-attachment"
            value={attachmentLabel}
            onValueChange={(nextValue) => {
              setAttachmentLabel(nextValue);
              if (nextValue.length === 0) {
                setAttachment('');
              }
            }}
            onFileSelect={upload}
            accept="application/pdf,.pdf"
            acceptedFormatsLabel="PDF"
            maxSizeMb={10}
            disabled={isSubmitting}
            uploadPercent={uploadPercent}
            progressLabel={t('form.attachmentUpload.label')}
            uploadLabel={t('fileUpload.upload', { ns: 'common' })}
            labels={fileUploadLabels}
          />
        </Field>
      </div>
      {error && (
        <p id="add-cv-version-error" className="mt-3 text-xs text-destructive">
          {error}
        </p>
      )}
    </Modal>
  );
}
