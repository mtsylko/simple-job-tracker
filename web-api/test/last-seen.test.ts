import { randomUUID } from 'node:crypto';
import type { Repository } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AdminViewSessionEntity } from '../src/admin/admin-view-session.entity';
import { AdminService } from '../src/admin/admin.service';
import { LAST_SEEN_RESOLUTION_MS, markSeen } from '../src/auth/last-seen';
import { UserEntity } from '../src/auth/user.entity';
import { CvVersionEntity } from '../src/cv-versions/cv-version.entity';
import { createTestDatabase, type TestDatabase } from './support/database';

const NOW = new Date('2026-12-01T10:00:00.000Z');

let db: TestDatabase;
let users: Repository<UserEntity>;
let admin: AdminService;

beforeAll(async () => {
  db = await createTestDatabase();
  users = db.dataSource.getRepository(UserEntity);
  admin = new AdminService(
    users,
    db.dataSource.getRepository(AdminViewSessionEntity)
  );
}, 120_000);

afterAll(async () => {
  await db?.drop();
});

async function createUser(): Promise<UserEntity> {
  const id = randomUUID();
  await users.insert({ id, email: `${id}@example.test` });
  return users.findOneByOrFail({ id });
}

async function stored(user: UserEntity): Promise<UserEntity> {
  return users.findOneByOrFail({ id: user.id });
}

async function lastActiveAt(user: UserEntity): Promise<string | null> {
  const row = (await admin.listUsers()).find(({ id }) => id === user.id);
  return row?.lastActiveAt ?? null;
}

describe('markSeen', () => {
  it('stamps the first request and leaves updated_at alone', async () => {
    const user = await createUser();

    await markSeen(users, user, NOW);

    const after = await stored(user);
    expect(after.lastSeenAt).toEqual(NOW);
    expect(after.updatedAt).toEqual(user.updatedAt);
  });

  it('writes again only once the stamp is an hour old', async () => {
    const user = await createUser();
    const later = new Date(NOW.getTime() + LAST_SEEN_RESOLUTION_MS);

    await markSeen(users, user, NOW);
    await markSeen(users, user, new Date(later.getTime() - 1));
    expect((await stored(user)).lastSeenAt).toEqual(NOW);

    await markSeen(users, user, later);
    expect((await stored(user)).lastSeenAt).toEqual(later);
  });

  it('skips the write when a parallel request stamped the user first', async () => {
    const user = await createUser();
    const loadedBefore = await stored(user);

    await markSeen(users, user, NOW);
    await markSeen(users, loadedBefore, new Date(NOW.getTime() + 1000));

    expect((await stored(user)).lastSeenAt).toEqual(NOW);
  });
});

describe('the admin users list', () => {
  it('shows a user with no records as active once they sign in', async () => {
    const user = await createUser();
    expect(await lastActiveAt(user)).toBeNull();

    await markSeen(users, user, NOW);

    expect(await lastActiveAt(user)).toBe(NOW.toISOString());
  });

  it('takes the later of the last request and the last edit', async () => {
    const user = await createUser();
    const edited = new Date(NOW.getTime() + 24 * 60 * 60 * 1000);
    await markSeen(users, user, NOW);
    await db.dataSource.getRepository(CvVersionEntity).insert({
      id: randomUUID(),
      userId: user.id,
      name: 'Default',
      createdAt: NOW,
      updatedAt: edited
    });

    expect(await lastActiveAt(user)).toBe(edited.toISOString());
  });
});
