import { useUiLabels } from '@job-tracker/ui/labels';

import { Modal } from './Modal';

type Props = {
  open: boolean;
  dirtyFieldLabels: string[];
  onKeepEditing: () => void;
  onDiscard: () => void;
};

export function UnsavedChangesDialog({
  open,
  dirtyFieldLabels,
  onKeepEditing,
  onDiscard
}: Props) {
  const text = useUiLabels().unsavedChanges;

  return (
    <Modal
      open={open}
      tone="danger"
      title={text.title}
      description={text.body}
      cancelLabel={text.keepEditing}
      confirmLabel={text.discard}
      onConfirm={onDiscard}
      onCancel={onKeepEditing}
    >
      {dirtyFieldLabels.length > 0 && (
        <ul className="list-none rounded-md bg-secondary px-3.5 py-3 text-xs">
          {dirtyFieldLabels.map((label) => (
            <li
              key={label}
              className="flex items-center gap-2 py-[3px] before:size-[5px] before:shrink-0 before:rounded-full before:[background:var(--clay)]"
            >
              <span className="font-medium text-foreground">{label}</span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
