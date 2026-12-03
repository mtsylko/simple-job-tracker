// One row in width shares when wide; count column and default on line 2 at @md; count in words on phones.
export const TAXONOMY_GRID_CLASS =
  'grid-cols-[24px_minmax(0,1fr)_72px] @md:grid-cols-[24px_minmax(0,1fr)_64px_72px] @xl:grid-cols-[24px_minmax(0,1.5fr)_minmax(0,1fr)_auto_72px]';

// In rem, not px: a px container query is emitted before @md and loses to it.
export const STATUS_GRID_CLASS =
  'grid-cols-[24px_minmax(0,1fr)_72px] @md:grid-cols-[24px_minmax(0,1fr)_64px_72px] @min-[47.5rem]:grid-cols-[24px_minmax(0,1.5fr)_minmax(0,0.5fr)_minmax(0,1.25fr)_minmax(0,0.75fr)_auto_72px]';
