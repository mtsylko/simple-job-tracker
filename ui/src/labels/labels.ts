import {
  createContext,
  createElement,
  Fragment,
  useContext,
  type ReactElement,
  type ReactNode
} from 'react';

/** The table head's copy for assistive tech. */
export type DataTableLabels = {
  resizeColumn: (column: string) => string;
  columnWidth: (width: number) => string;
};

export type ColumnPickerLabels = {
  button: string;
  title: string;
  reset: string;
  hiddenCount: (count: number) => string;
  narrower: (column: string) => string;
  wider: (column: string) => string;
};

export type GroupByPickerLabels = {
  button: string;
  none: string;
};

export type MatchingCountLabels = {
  /** "X of N matching": the figures come styled, and the counts are there for plural rules. */
  matching: (
    figures: { filtered: ReactElement; total: ReactElement },
    counts: { filtered: number; total: number }
  ) => ReactNode;
};

export type SelectionBarLabels = {
  clear: string;
};

export type RemovableChipLabels = {
  remove: (value: string) => string;
};

export type MultiSelectFieldLabels = {
  empty: string;
};

export type ModalLabels = {
  close: string;
  cancel: string;
};

export type UnsavedChangesLabels = {
  title: string;
  body: string;
  keepEditing: string;
  discard: string;
};

/** Every word the package's own components show, by component; an app passes its language through `UiLabelsProvider`. */
export type UiLabels = {
  dataTable: DataTableLabels;
  columnPicker: ColumnPickerLabels;
  groupByPicker: GroupByPickerLabels;
  matchingCount: MatchingCountLabels;
  selectionBar: SelectionBarLabels;
  removableChip: RemovableChipLabels;
  multiSelectField: MultiSelectFieldLabels;
  modal: ModalLabels;
  unsavedChanges: UnsavedChangesLabels;
};

export const UI_LABELS: UiLabels = {
  dataTable: {
    resizeColumn: (column) => `Resize ${column}`,
    columnWidth: (width) => `${width} pixels`
  },
  columnPicker: {
    button: 'Columns',
    title: 'Visible columns',
    reset: 'Reset',
    hiddenCount: (count) => `${count} hidden`,
    narrower: (column) => `Make ${column} narrower`,
    wider: (column) => `Make ${column} wider`
  },
  groupByPicker: {
    button: 'Group by',
    none: 'Nothing'
  },
  matchingCount: {
    matching: ({ filtered, total }) =>
      createElement(Fragment, null, filtered, ' of ', total, ' matching')
  },
  selectionBar: {
    clear: 'Clear selection'
  },
  removableChip: {
    remove: (value) => `Remove ${value}`
  },
  multiSelectField: {
    empty: 'No options available'
  },
  modal: {
    close: 'Close',
    cancel: 'Cancel'
  },
  unsavedChanges: {
    title: 'Discard unsaved changes?',
    body: "You have changes that haven't been saved yet. If you leave now, they will be lost",
    keepEditing: 'Keep editing',
    discard: 'Discard changes'
  }
};

export const UiLabelsContext = createContext<UiLabels>(UI_LABELS);

export function useUiLabels(): UiLabels {
  return useContext(UiLabelsContext);
}
