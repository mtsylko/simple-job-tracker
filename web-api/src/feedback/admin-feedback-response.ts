import type { AdminFeedback, FeedbackKind } from '@job-tracker/shared';

export type AdminFeedbackRow = {
  id: string;
  kind: FeedbackKind;
  message: string;
  page_path: string | null;
  user_agent: string | null;
  created_at: Date;
  resolved_at: Date | null;
  user_id: string;
  email: string;
  display_name: string | null;
};

export function toAdminFeedback(row: AdminFeedbackRow): AdminFeedback {
  return {
    id: row.id,
    kind: row.kind,
    message: row.message,
    pagePath: row.page_path,
    userAgent: row.user_agent,
    createdAt: row.created_at.toISOString(),
    resolvedAt: row.resolved_at?.toISOString() ?? null,
    user: {
      id: row.user_id,
      email: row.email,
      displayName: row.display_name
    }
  };
}
