export type JobTaxonomyOption = {
  id: string;
  value: string;
  sortOrder: number;
  isDefault: boolean;
  usageCount: number;
};

export type CreateJobTaxonomyOptionInput = {
  value: string;
};

export type UpdateJobTaxonomyOptionInput = {
  value: string;
};

export type ReorderJobTaxonomyOptionsInput = {
  orderedIds: string[];
};

// --- Status taxonomy ---------------------------------------------------------

/** A `#rrggbb` badge accent (`HEX_COLOR_PATTERN`); the web app derives fill, border and text from it. */
export type JobStatusColor = string;

/** Validates a `#rrggbb` hex colour (the form the picker emits). */
export const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

/** Quick-pick presets shown in the colour picker and used to seed built-ins. */
export const STATUS_COLOR_PRESETS = [
  '#4a6088',
  '#2a6fb5',
  '#1f7c88',
  '#2c8552',
  '#a8801f',
  '#6259a8',
  '#b23a48',
  '#6b6b6b'
] as const;

export type JobStatusOption = JobTaxonomyOption & {
  color: JobStatusColor;
  /** Whether the status gets its own filter tab on the applications list. */
  showAsTab: boolean;
};

export type CreateJobStatusOptionInput = {
  value: string;
  color: JobStatusColor;
  showAsTab?: boolean;
};

export type UpdateJobStatusOptionInput = Partial<CreateJobStatusOptionInput>;

/** Seeded at sign-up; the migration keeps its own copy, so an edit here reaches new users only. */
export const BUILT_IN_JOB_STATUSES = [
  { value: 'Applied', color: '#4a6088', showAsTab: true },
  { value: 'HR', color: '#2a6fb5', showAsTab: true },
  { value: 'Technical', color: '#a8801f', showAsTab: true },
  { value: 'Contacted me', color: '#6259a8', showAsTab: false },
  { value: 'Test task', color: '#1f7c88', showAsTab: false },
  { value: 'Offer', color: '#2c8552', showAsTab: true }
] as const satisfies ReadonlyArray<
  Omit<CreateJobStatusOptionInput, 'showAsTab'> & { showAsTab: boolean }
>;

// --- Outcome taxonomy: why the application ended -----------------------------

/** Seeded at sign-up; the migration keeps its own copy, so an edit here reaches new users only. */
export enum BuiltInJobOutcome {
  Rejected = 'Rejected',
  Withdrawn = 'Withdrawn',
  Ghosted = 'Ghosted',
  PositionClosed = 'Position closed'
}

/** The built-in outcomes as a seed-ordered list. */
export const BUILT_IN_JOB_OUTCOMES: BuiltInJobOutcome[] =
  Object.values(BuiltInJobOutcome);

// --- Work-type taxonomy ------------------------------------------------------

/** The work types (remoteness) seeded for every user, the same for every field. */
export const BUILT_IN_WORK_TYPES = ['Remote', 'Hybrid', 'On-site'] as const;

// --- Employment-type taxonomy: the working time ------------------------------

/** Seeded at sign-up; the migration keeps its own copy, so an edit here reaches new users only. */
export const BUILT_IN_EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Internship',
  'Temporary'
] as const;

// --- Contract-type taxonomy: the legal form ----------------------------------

/** Seeded at sign-up; the migration keeps its own copy, so an edit here reaches new users only. */
export const BUILT_IN_CONTRACT_TYPES = [
  'Contract of Employment',
  'B2B',
  'Contract of Mandate',
  'Contract for Specific Work'
] as const;
