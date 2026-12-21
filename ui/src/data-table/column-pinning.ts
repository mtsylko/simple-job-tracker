import type { CSSProperties } from 'react';
import type { Column } from '@tanstack/react-table';

export const SELECT_COLUMN_ID = 'select';

export const SELECT_COLUMN_WIDTH = 44;

/** Sticky offsets only: the caller gives the cell an opaque background, or scrolled columns show through. */
export function pinnedCellStyle<T>(
  column: Column<T, unknown>
): CSSProperties | undefined {
  if (column.getIsPinned() !== 'left') return undefined;
  return { insetInlineStart: column.getStart('left') };
}

/** Only the last pinned column carries the divider against the scrolling rest. */
export function pinnedCellClass<T>(
  column: Column<T, unknown>,
  headerZ = false
): string {
  if (column.getIsPinned() !== 'left') return '';
  const z = headerZ ? 'z-30' : 'z-10';
  const divider = column.getIsLastColumn('left')
    ? ' border-r border-warm-line'
    : '';
  return `sticky ${z}${divider}`;
}
