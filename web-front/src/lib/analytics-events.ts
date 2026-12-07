// Every event the app sends; no parameter may name a company, title, note or taxonomy value such as a status.
import { trackEvent } from './google-analytics';

// GA4's recommended `login` event, fired before the OAuth redirect, so abandoned sign-ins count too.
export function trackLogin(): void {
  trackEvent('login', { method: 'google' });
}

export function trackJobCreated(): void {
  trackEvent('job_created');
}

export function trackJobUpdated(): void {
  trackEvent('job_updated');
}

export function trackJobArchived(archived: boolean): void {
  trackEvent('job_archived', { archived });
}

export function trackJobsBulkArchived(archived: boolean, count: number): void {
  trackEvent('jobs_bulk_archived', { archived, count });
}

export function trackJobDeleted(): void {
  trackEvent('job_deleted');
}

export function trackApplicationsExported(count: number): void {
  trackEvent('applications_exported', { count });
}

export function trackCvVersionCreated(): void {
  trackEvent('cv_version_created');
}

export function trackCvVersionDeleted(): void {
  trackEvent('cv_version_deleted');
}

export function trackCvAttachmentUploaded(): void {
  trackEvent('cv_attachment_uploaded');
}
