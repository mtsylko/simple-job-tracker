import type { ReactElement } from 'react';
import { DragDropProvider } from '@dnd-kit/react';
import { move } from '@dnd-kit/helpers';

import { FieldGroup } from '@job-tracker/ui/components/field';
import { cn } from '@job-tracker/ui/lib/utils';

import { SortableFormField } from './sortable-form-field';

/** One section's fields as a drag list; its own provider keeps a field from leaving its section. */
export function SortableFieldGroup<T extends string>({
  order,
  onOrderChange,
  renderField,
  reorderLabel,
  className
}: {
  order: readonly T[];
  onOrderChange: (next: T[]) => void;
  /** `ReactElement`, not `ReactNode`, so a field the renderer misses is a compile error, not an empty slot. */
  renderField: (field: T) => ReactElement;
  reorderLabel: string;
  className?: string;
}) {
  return (
    <DragDropProvider
      onDragEnd={(event) => {
        if (event.canceled) {
          return;
        }
        onOrderChange(move([...order], event));
      }}
    >
      {/* Not a size container: Chrome drops the boxes of fields React leaves in place while it reorders their siblings inside one */}
      <FieldGroup className={cn('@container-normal', className)}>
        {order.map((field, index) => (
          <SortableFormField
            key={field}
            id={field}
            index={index}
            reorderLabel={reorderLabel}
          >
            {renderField(field)}
          </SortableFormField>
        ))}
      </FieldGroup>
    </DragDropProvider>
  );
}
