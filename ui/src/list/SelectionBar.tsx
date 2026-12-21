import type { ReactNode } from 'react';
import { X } from 'lucide-react';

import { Button } from '@job-tracker/ui/components/button';
import { useUiLabels } from '@job-tracker/ui/labels';

/** Floats over a table's foot, so it never shifts the list: the selected count, the actions, and Clear. */
export function SelectionBar({
  label,
  count,
  isPending,
  onClear,
  children
}: {
  label: string;
  /** The worded count, such as "2 selected". */
  count: string;
  isPending: boolean;
  onClear: () => void;
  children: ReactNode;
}) {
  const text = useUiLabels().selectionBar;

  // Same surface as the app's popovers and menus; 10px above and below the 32px buttons, the toast's height
  return (
    <div
      role="toolbar"
      aria-label={label}
      className="absolute bottom-8 left-1/2 z-40 flex w-max -translate-x-1/2 items-center gap-1.5 rounded-lg bg-popover px-2 py-2.5 text-popover-foreground shadow-md ring-1 ring-foreground/10"
    >
      <span className="num px-2 text-sm font-medium whitespace-nowrap">
        {count}
      </span>

      {/* Equal columns, each at least as wide as the widest action label in English */}
      <div className="grid auto-cols-fr grid-flow-col gap-1.5 *:min-w-27">
        {children}
      </div>

      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label={text.clear}
        disabled={isPending}
        onClick={onClear}
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  );
}
