import type { Repository } from 'typeorm';
import type { UserEntity } from './user.entity';

/** How stale `lastSeenAt` may get before a request writes it again; the admin list only shows days. */
export const LAST_SEEN_RESOLUTION_MS = 60 * 60 * 1000;

/** Stamps a signed-in request at most once per resolution window, leaving `updated_at` alone. */
export async function markSeen(
  userRepo: Repository<UserEntity>,
  user: UserEntity,
  now = new Date()
): Promise<void> {
  const staleBefore = new Date(now.getTime() - LAST_SEEN_RESOLUTION_MS);

  if (user.lastSeenAt && user.lastSeenAt > staleBefore) {
    return;
  }

  // The WHERE repeats the check so parallel requests write once.
  await userRepo.query(
    `UPDATE "users" SET "last_seen_at" = $2
     WHERE "id" = $1 AND ("last_seen_at" IS NULL OR "last_seen_at" <= $3)`,
    [user.id, now, staleBefore]
  );
  user.lastSeenAt = now;
}
