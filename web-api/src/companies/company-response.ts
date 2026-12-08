import type {
  Company,
  CompanyBlacklist,
  CompanyDetails
} from '@job-tracker/shared';
import type { JobEntity } from '../jobs/job.entity';
import type { CompanyEntity } from './company.entity';

export function toBlacklist(entity: CompanyEntity): CompanyBlacklist | null {
  return entity.blacklistedAt
    ? {
        reason: entity.blacklistReason,
        blacklistedAt: entity.blacklistedAt.toISOString()
      }
    : null;
}

/** A company's page from its stored row and its applications, newest first. */
export function toDetails(
  row: CompanyEntity | null,
  jobs: JobEntity[],
  fallbackName: string
): CompanyDetails {
  return {
    id: row?.id ?? null,
    name: row?.name ?? jobs[0]?.company.trim() ?? fallbackName,
    website: row?.website ?? null,
    notes: row?.notes ?? null,
    isProductCompany: jobs[0]?.isProductCompany ?? null,
    blacklist: row ? toBlacklist(row) : null,
    applications: jobs.map((job) => ({
      id: job.id,
      role: job.roleOption?.value ?? null,
      level: job.levelOption?.value ?? null,
      status: job.statusOption
        ? { value: job.statusOption.value, color: job.statusOption.color }
        : null,
      appliedAt: job.appliedAt.toISOString(),
      outcome: job.outcomeOption?.value ?? null
    }))
  };
}

export function toResponse(entity: CompanyEntity): Company {
  return {
    id: entity.id,
    name: entity.name,
    blacklist: toBlacklist(entity)
  };
}
