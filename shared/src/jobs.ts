// Every alias here but `JobCv` is a taxonomy value: sent as its option's label, stored on the job row as its id.
export type JobRole = string;
export type JobLevel = string;
export type JobType = string;
export type JobEmploymentType = string;
export type JobContractType = string;
export type JobCv = string;
export type JobStatus = string;
export type JobOutcome = string;

import type { JobCustomFields } from './job-fields';

export type CreateJobInput = {
  company: string;
  isProductCompany: boolean;
  jobPostLink?: string | null;
  location?: string | null;
  role: JobRole;
  level?: JobLevel | null;
  salaryRange?: string | null;
  salaryExpectations?: string | null;
  appliedAt: string;
  type?: JobType | null;
  employmentType?: JobEmploymentType | null;
  contractType?: JobContractType | null;
  cv?: JobCv | null;
  status?: JobStatus;
  outcome?: JobOutcome | null;
  notes?: string | null;
  applicationQuestions?: string | null;
  /** Values for user-defined fields, keyed by `JobFieldDefinition.key`. */
  customFields?: JobCustomFields;
};

export type UpdateJobInput = Partial<CreateJobInput> & {
  /** Overrides the date a status change sets; Undo sends the one it replaced. */
  statusChangedAt?: string;
};

/** Most ids one `POST /api/jobs/bulk-outcome` accepts; the client sends larger selections in batches. */
export const BULK_OUTCOME_MAX_IDS = 500;

/** `POST /api/jobs/bulk-outcome`: closes the caller's open applications as `outcome`, or reopens the closed ones with null. */
export type BulkOutcomeJobsInput = {
  ids: string[];
  outcome: string | null;
};
