import { useRef, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  jobFieldTypeHasOptions,
  type JobFieldDefinition,
  type JobFieldType
} from '@job-tracker/shared';

import { ListTableCell } from '@/components/ListTable/ListTableCell';
import { ListTableRow } from '@/components/ListTable/ListTableRow';
import { Modal } from '@/components/Modal';
import { Button } from '@job-tracker/ui/components/button';
import { Checkbox } from '@job-tracker/ui/components/checkbox';
import { Input } from '@job-tracker/ui/components/input';
import { JOB_FIELD_GRID_CLASS } from '@/features/job-fields/job-field-grid';
import {
  useFieldTypeChange,
  type FieldTypeChange
} from '@/features/job-fields/use-field-type-change';
import { notifyActionError } from '@/lib/notifications';
import { ROW_OPENER } from '@/lib/row-open';

import { FieldTypeMenu } from './FieldTypeMenu';
import { OptionsDialog } from './OptionsDialog';

/** One field, edited in place as a status is on Categories: rename, type, Required, options. */
export function JobFieldRow({
  definition,
  isEditing,
  onEditingChange,
  onRename,
  onTypeChange,
  onRequiredChange,
  onOptionsChange,
  onDelete
}: {
  definition: JobFieldDefinition;
  /** Held by the page, so one rename is open at a time. */
  isEditing: boolean;
  onEditingChange: (open: boolean) => void;
  onRename: (label: string) => Promise<void>;
  onTypeChange: (change: FieldTypeChange) => Promise<void>;
  onRequiredChange: (required: boolean) => Promise<void>;
  onOptionsChange: (options: string[]) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const { t } = useTranslation('jobFields');
  const [draft, setDraft] = useState(definition.label);
  const [isSavingRename, setIsSavingRename] = useState(false);
  // Enter and the blur it causes both reach saveRename; the ref lets one through
  const savingRef = useRef(false);
  const [renameError, setRenameError] = useState<string | null>(null);
  const [isTogglingRequired, setIsTogglingRequired] = useState(false);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  // The type the options dialog is for: this field's own, or a choice type it is moving to
  const [optionsFor, setOptionsFor] = useState<JobFieldType>(definition.type);
  const typeChange = useFieldTypeChange(onTypeChange);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const startEditing = () => {
    setDraft(definition.label);
    setRenameError(null);
    onEditingChange(true);
  };

  const saveRename = async () => {
    if (savingRef.current) return;

    const label = draft.trim();
    if (!label || label === definition.label) {
      onEditingChange(false);
      return;
    }

    savingRef.current = true;
    setIsSavingRename(true);
    setRenameError(null);
    try {
      await onRename(label);
      onEditingChange(false);
    } catch (error) {
      setRenameError(
        error instanceof Error ? error.message : t('form.saveError')
      );
    } finally {
      savingRef.current = false;
      setIsSavingRename(false);
    }
  };

  // No inline error slot next to the checkbox, so a failure is a toast
  const toggleRequired = async (required: boolean) => {
    setIsTogglingRequired(true);
    try {
      await onRequiredChange(required);
    } catch (error) {
      notifyActionError('updated', 'jobField', error);
    } finally {
      setIsTogglingRequired(false);
    }
  };

  const openOptions = (type: JobFieldType) => {
    setOptionsFor(type);
    setIsOptionsOpen(true);
  };

  // A choice type needs its options first; the others change at once
  const pickType = (type: JobFieldType) => {
    if (type === definition.type) return;
    if (jobFieldTypeHasOptions(type)) {
      openOptions(type);
      return;
    }
    typeChange
      .request(type)
      .catch((error: unknown) =>
        notifyActionError('updated', 'jobField', error)
      );
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete();
      setIsDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const options = definition.options ?? [];

  // The options read as text and open their dialog, as a status's swatch opens its picker
  const optionsButton = options.length > 0 && (
    <button
      type="button"
      className="block max-w-full cursor-pointer truncate text-left text-xs text-ink-3 underline decoration-dotted underline-offset-2 transition-colors hover:text-foreground hover:decoration-solid"
      title={options.join(', ')}
      aria-label={t('list.optionsButton', { options: options.join(', ') })}
      onClick={() => openOptions(definition.type)}
    >
      {options.join(', ')}
    </button>
  );

  // Only the wide columns' copies are openers: the narrow ones sit under the name, whose clicks rename
  const typeMenu = (isCellOpener: boolean) => (
    <FieldTypeMenu
      type={definition.type}
      disabled={typeChange.isChanging}
      isCellOpener={isCellOpener}
      onPick={pickType}
    />
  );

  const requiredCheckbox = (isCellOpener: boolean) => (
    <Checkbox
      {...(isCellOpener ? ROW_OPENER : {})}
      checked={definition.required}
      disabled={isTogglingRequired}
      onCheckedChange={(next) => void toggleRequired(next === true)}
      aria-label={t('form.requiredLabel')}
    />
  );

  return (
    <ListTableRow opens={!isEditing} className={JOB_FIELD_GRID_CLASS}>
      <div className="min-w-0">
        {isEditing ? (
          // Enter and leaving the field save, Escape cancels, as a rename on Categories
          <Input
            autoFocus
            aria-label={t('list.renameLabel', { label: definition.label })}
            value={draft}
            disabled={isSavingRename}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => void saveRename()}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void saveRename();
              }
              if (event.key === 'Escape') {
                event.preventDefault();
                onEditingChange(false);
              }
            }}
          />
        ) : (
          <span className="break-words font-medium text-foreground">
            {definition.label}
          </span>
        )}
        {renameError && (
          <p className="mt-1 text-xs text-destructive">{renameError}</p>
        )}

        {/* Narrow frames: the type, its options and Required under the name */}
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 @md:hidden">
          <span className="min-w-0 text-xs">{typeMenu(false)}</span>
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
            {requiredCheckbox(false)}
            <span aria-hidden="true">{t('form.requiredLabel')}</span>
          </label>
          {optionsButton && (
            <div className="min-w-0 basis-full">{optionsButton}</div>
          )}
        </div>
      </div>

      {/* Wide frames: a click anywhere in a column edits that column, the rest of the row renames */}
      <ListTableCell className="hidden @md:flex">
        <div>{typeMenu(true)}</div>
        {optionsButton && <div className="mt-0.5">{optionsButton}</div>}
      </ListTableCell>

      <ListTableCell
        fitLabel={t('list.requiredBadge')}
        className="hidden @md:grid"
      >
        {requiredCheckbox(true)}
      </ListTableCell>

      <div className="flex items-center justify-end gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="text-muted-foreground"
          {...ROW_OPENER}
          onClick={startEditing}
          disabled={isEditing}
          aria-label={t('form.edit')}
        >
          <Pencil aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="text-muted-foreground"
          onClick={() => setIsDeleteOpen(true)}
          aria-label={t('form.delete')}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>

      <OptionsDialog
        // A fresh list per target type, so a cancelled change leaves nothing behind
        key={optionsFor}
        open={isOptionsOpen}
        label={definition.label}
        options={jobFieldTypeHasOptions(definition.type) ? options : []}
        onSave={(next) =>
          optionsFor === definition.type
            ? onOptionsChange(next)
            : typeChange.request(optionsFor, next)
        }
        onClose={() => setIsOptionsOpen(false)}
      />

      {typeChange.pending && (
        <Modal
          open
          tone="danger"
          title={t('typeChangeDialog.title', {
            type: t(`types.${typeChange.pending.type}`)
          })}
          description={t('typeChangeDialog.body', {
            count: typeChange.pending.count
          })}
          confirmLabel={t('typeChangeDialog.confirm')}
          cancelLabel={t('form.cancel')}
          confirmPending={typeChange.isChanging}
          onConfirm={() => void typeChange.confirm()}
          onCancel={typeChange.cancel}
        />
      )}

      <Modal
        open={isDeleteOpen}
        tone="danger"
        title={t('deleteDialog.title', { label: definition.label })}
        description={t('deleteDialog.body')}
        confirmLabel={t('form.delete')}
        cancelLabel={t('form.cancel')}
        confirmPending={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </ListTableRow>
  );
}
