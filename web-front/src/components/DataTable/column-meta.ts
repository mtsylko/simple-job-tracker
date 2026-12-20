import type { RowData } from '@tanstack/react-table';

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- merging needs TanStack's own parameters
  interface ColumnMeta<TData extends RowData, TValue> {
    /** The cell is one control, such as a pill or a menu: a click anywhere in it goes to that control (`ROW_CELL`), not to the row. */
    ownsCell?: boolean;
    /** Figures sit centred under a centred header. */
    align?: 'center';
    /** Takes the width the fixed columns leave, never less than its own size. */
    fill?: boolean;
  }
}
