import { useQuery } from '@tanstack/react-query';
import type { UserRole } from '@job-tracker/shared';

import { useTaxonomyStore } from '@/features/taxonomies/taxonomy-store';

export type CurrentUser = {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: UserRole;
  /** ISO timestamp; null until the user picks a preset or skips onboarding. */
  onboardedAt: string | null;
};

/**
 * Cap on the session probe. Without it, an unreachable API leaves the whole app
 * gated behind whatever nginx decides to do with a dead upstream — on prod that
 * was a 502 after ~3s, and a hung upstream has no bound at all.
 */
const SESSION_REQUEST_TIMEOUT_MS = 5000;

/** The signed-in user, or null for no session, a failed probe or one past its time limit. */
async function fetchCurrentUser(): Promise<CurrentUser | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    SESSION_REQUEST_TIMEOUT_MS
  );

  try {
    const res = await fetch('/auth/me', {
      credentials: 'include',
      signal: controller.signal
    });
    const user = res.ok ? ((await res.json()) as CurrentUser) : null;
    if (user) {
      useTaxonomyStore.getState().bindUser(user.id);
    }
    return user;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

// One probe shared by every gate, so entering a guarded section does not check the session again on screen
export function useCurrentUser() {
  const { data, isPending } = useQuery({
    queryKey: ['current-user'],
    queryFn: fetchCurrentUser
  });

  return { user: data ?? null, isLoading: isPending };
}
