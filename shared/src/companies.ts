// Jobs match a company by normalized name, not by FK.
export type CompanyBlacklist = {
  reason: string | null;
  blacklistedAt: string;
};

/** A stored company row. */
export type Company = {
  id: string;
  name: string;
  blacklist: CompanyBlacklist | null;
};

/** One line of the companies list: applications and stored rows merged by name. */
export type CompanySummary = {
  /** Null for a company known only from applications. */
  id: string | null;
  name: string;
  applicationCount: number;
  lastAppliedAt: string | null;
  /** Taken from the most recent application; null when there is none. */
  isProductCompany: boolean | null;
  /** The most recent application's status; null when there is none. */
  latestStatus: CompanyLatestStatus | null;
  /** Distinct roles applied for, most recent first. */
  roles: string[];
  blacklist: CompanyBlacklist | null;
};

export type CompanyLatestStatus = {
  value: string;
  color: string;
};

/** One application on a company's page, newest first. */
export type CompanyApplication = {
  id: string;
  role: string | null;
  level: string | null;
  status: CompanyLatestStatus | null;
  appliedAt: string;
  /** Set once the application is closed. */
  outcome: string | null;
};

/** A company's page: its stored row, if any, and every application to it. */
export type CompanyDetails = {
  /** Null while nothing is stored for the company beyond its applications. */
  id: string | null;
  name: string;
  website: string | null;
  notes: string | null;
  /** The most recent application's; null when there is none. */
  isProductCompany: boolean | null;
  blacklist: CompanyBlacklist | null;
  applications: CompanyApplication[];
};

/** A company added by hand, before any application to it. */
export type CreateCompanyInput = {
  name: string;
  website?: string | null;
  notes?: string | null;
  blacklisted?: boolean;
  blacklistReason?: string | null;
};

/** Saves a company's page. `company` names it as it is now; the rest are changes. */
export type UpdateCompanyInput = {
  company: string;
  /** Renames the company in every application to it. */
  name?: string;
  website?: string | null;
  notes?: string | null;
  /** Applies to every application to the company. */
  isProductCompany?: boolean;
  blacklisted?: boolean;
  blacklistReason?: string | null;
};

/** Most companies one `POST /api/companies/merge` takes; the Companies page offers Merge only up to it. */
export const MERGE_COMPANIES_MAX = 100;

/** Merges companies into one, named as they are now; `into` is the one whose name they all take. */
export type MergeCompaniesInput = {
  companies: string[];
  into: string;
};

export type BlacklistCompanyInput = {
  company: string;
  reason?: string | null;
};

export type UpdateCompanyBlacklistInput = {
  reason?: string | null;
};

/** The key the API and the web app both match company names on, so the two agree. */
export function normalizeCompanyName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}
