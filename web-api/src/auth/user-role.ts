import { DEFAULT_USER_ROLE, type UserRole } from '@job-tracker/shared';

function adminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

export function resolveRole(email: string): UserRole {
  return adminEmails().has(email.toLowerCase()) ? 'admin' : DEFAULT_USER_ROLE;
}
