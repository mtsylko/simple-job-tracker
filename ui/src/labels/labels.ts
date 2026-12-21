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

/** Every word the package's own components show, by component; an app passes its language through `UiLabelsProvider`. */
export type UiLabels = {
  dataTable: DataTableLabels;
  columnPicker: ColumnPickerLabels;
  groupByPicker: GroupByPickerLabels;
  matchingCount: MatchingCountLabels;
  selectionBar: SelectionBarLabels;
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
  }
};

export const UiLabelsContext = createContext<UiLabels>(UI_LABELS);

export function useUiLabels(): UiLabels {
  return useContext(UiLabelsContext);
}
