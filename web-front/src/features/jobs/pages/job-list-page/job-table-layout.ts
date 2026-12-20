import { SELECT_COLUMN_ID } from '@/components/DataTable/column-pinning';
import type { TableLayoutConfig } from '@/components/DataTable/use-table-layout';

/** The checkbox, the company, then its menu. */
export const JOB_PINNED_COLUMN_IDS = [SELECT_COLUMN_ID, 'company', 'actions'];

/** The data columns in table order; the checkbox, company and actions columns can never be hidden. */
export const HIDEABLE_JOB_COLUMN_IDS = [
  'appliedAt',
  'status',
  'statusChangedAt',
  'outcome',
  'jobPostLink',
  'role',
  'level',
  'type',
  'employmentType',
  'contractType',
  'salaryRange',
  'cv',
  'notes',
  'applicationQuestions'
] as const;

export type HideableJobColumnId = (typeof HIDEABLE_JOB_COLUMN_IDS)[number];

export const JOB_TABLE_LAYOUT: TableLayoutConfig = {
  storageKey: 'job-tracker:jobs-table-layout:v1',
  hideableColumnIds: HIDEABLE_JOB_COLUMN_IDS,
  // `company` resizes too, it just cannot be hidden.
  resizableColumnIds: ['company', ...HIDEABLE_JOB_COLUMN_IDS],
  defaultHiddenColumnIds: [
    'statusChangedAt',
    'outcome',
    'employmentType',
    'contractType',
    'notes',
    'applicationQuestions'
  ] satisfies HideableJobColumnId[]
};
