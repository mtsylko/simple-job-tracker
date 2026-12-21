import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ColumnSizingState, VisibilityState } from '@tanstack/react-table';

/** A list's column layout: a module constant, since the hook reads it on every render. */
export type TableLayoutConfig = {
  storageKey: string;
  /** The data columns the viewer can hide, in table order. */
  hideableColumnIds: readonly string[];
  /** The hideable columns plus any that resize but cannot be hidden. */
  resizableColumnIds: readonly string[];
  /** Rarely read while scanning the list, so they wait in the column picker. */
  defaultHiddenColumnIds: readonly string[];
};

type TableLayoutState = {
  columnVisibility: VisibilityState;
  columnSizing: ColumnSizingState;
};

/** Empty sizing means every column at its declared width. */
function defaultLayout(config: TableLayoutConfig): TableLayoutState {
  return {
    columnVisibility: Object.fromEntries(
      config.defaultHiddenColumnIds.map((id) => [id, false])
    ),
    columnSizing: {}
  };
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/** Keeps only entries for columns this build renders; a layout saved by an older build may name others. */
function reconcileLayout(
  config: TableLayoutConfig,
  payload: unknown
): TableLayoutState {
  const stored = asRecord(payload);
  const storedVisibility = asRecord(stored.columnVisibility);
  const storedSizing = asRecord(stored.columnSizing);

  // A column the viewer never toggled follows the current default.
  const { columnVisibility } = defaultLayout(config);
  for (const id of config.hideableColumnIds) {
    if (typeof storedVisibility[id] === 'boolean') {
      columnVisibility[id] = storedVisibility[id] as boolean;
    }
  }

  const columnSizing: ColumnSizingState = {};
  for (const id of config.resizableColumnIds) {
    const width = storedSizing[id];
    if (typeof width === 'number' && Number.isFinite(width) && width > 0) {
      columnSizing[id] = width;
    }
  }

  return { columnVisibility, columnSizing };
}

function readLayout(config: TableLayoutConfig): TableLayoutState {
  try {
    const raw = window.localStorage.getItem(config.storageKey);
    return raw === null
      ? defaultLayout(config)
      : reconcileLayout(config, JSON.parse(raw));
  } catch {
    // Storage can be unavailable or hold invalid JSON; a default table beats a page that will not mount.
    return defaultLayout(config);
  }
}

export type TableLayout = ReturnType<typeof useTableLayout>;

/** Column visibility and widths, kept in this browser's local storage rather than the account. */
export function useTableLayout(config: TableLayoutConfig) {
  const [layout, setLayout] = useState(() => readLayout(config));

  const { columnVisibility, columnSizing } = layout;

  useEffect(() => {
    try {
      window.localStorage.setItem(config.storageKey, JSON.stringify(layout));
    } catch {
      // A failed write only costs the remembered layout, never the list.
    }
  }, [config.storageKey, layout]);

  const setColumnVisibility = useCallback(
    (
      updater: VisibilityState | ((old: VisibilityState) => VisibilityState)
    ) => {
      setLayout((prev) => ({
        ...prev,
        columnVisibility:
          typeof updater === 'function'
            ? updater(prev.columnVisibility)
            : updater
      }));
    },
    []
  );

  const setColumnSizing = useCallback(
    (
      updater:
        | ColumnSizingState
        | ((old: ColumnSizingState) => ColumnSizingState)
    ) => {
      setLayout((prev) => ({
        ...prev,
        columnSizing:
          typeof updater === 'function' ? updater(prev.columnSizing) : updater
      }));
    },
    []
  );

  const resetLayout = useCallback(
    () => setLayout(defaultLayout(config)),
    [config]
  );

  const hiddenColumnCount = useMemo(
    () =>
      config.hideableColumnIds.filter((id) => columnVisibility[id] === false)
        .length,
    [config, columnVisibility]
  );

  return {
    columnVisibility,
    setColumnVisibility,
    columnSizing,
    setColumnSizing,
    resetLayout,
    hiddenColumnCount
  };
}
