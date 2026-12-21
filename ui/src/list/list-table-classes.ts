// One row's chrome: a grid on the frame's padding, with a rule under every row but the last.
export const LIST_TABLE_ROW_CLASS =
  'grid items-center gap-x-3 gap-y-2 border-b border-warm-line px-4 py-2.5 text-sm last:border-b-0 sm:px-5';

// A row's second line, from its second column on; start and end lines, as a span would reset the start line.
export const LIST_TABLE_SECOND_LINE_CLASS =
  'col-start-2 col-end-4 row-start-2 flex flex-wrap items-center gap-x-4 gap-y-2 @md:col-end-5';

// A cell that takes its own clicks fills its row's height, through LIST_TABLE_ROW_CLASS's py-2.5.
export const LIST_TABLE_CELL_CLASS = '-my-2.5 self-stretch py-2.5';
