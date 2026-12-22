import { Combobox as ComboboxPrimitive } from '@base-ui/react';
import { X } from 'lucide-react';

import { Button } from '@job-tracker/ui/components/button';
import { ComboboxChip } from '@job-tracker/ui/components/combobox';
import { useUiLabels } from '@job-tracker/ui/labels';

/** A chip whose remove button reads out its name. */
export function RemovableChip({ label }: { label: string }) {
  const text = useUiLabels().removableChip;

  return (
    <ComboboxChip showRemove={false}>
      {label}
      {/* The vendored chip's own remove button has no name to read out. */}
      <ComboboxPrimitive.ChipRemove
        render={<Button variant="ghost" size="icon-xs" />}
        className="-ml-1 opacity-50 hover:opacity-100"
        data-slot="combobox-chip-remove"
        aria-label={text.remove(label)}
      >
        <X className="pointer-events-none" aria-hidden="true" />
      </ComboboxPrimitive.ChipRemove>
    </ComboboxChip>
  );
}
