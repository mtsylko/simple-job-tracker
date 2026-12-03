import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AiUsageEntity } from '../src/ai-usage/ai-usage.entity';
import { AiUsageService } from '../src/ai-usage/ai-usage.service';
import { UserEntity } from '../src/auth/user.entity';
import { createTestDatabase, type TestDatabase } from './support/database';

let db: TestDatabase;
let usage: AiUsageService;

beforeAll(async () => {
  db = await createTestDatabase();
  usage = new AiUsageService(db.dataSource.getRepository(AiUsageEntity));
}, 120_000);

afterAll(async () => {
  await db?.drop();
});

async function newUser(): Promise<string> {
  const id = randomUUID();
  await db.dataSource
    .getRepository(UserEntity)
    .insert({ id, email: `${id}@example.test` });
  return id;
}

const call = (costMicros: number) => ({
  feature: 'job-link-extraction',
  model: 'anthropic/claude-haiku-5.5',
  costMicros
});

describe('AiUsageService', () => {
  it('lets calls through while the month is under its limit, the last one past it', async () => {
    const userId = await newUser();

    await expect(usage.reserve(userId, call(600), 1000)).resolves.toEqual(
      expect.any(String)
    );
    await expect(usage.reserve(userId, call(900), 1000)).resolves.toEqual(
      expect.any(String)
    );
    await expect(usage.reserve(userId, call(1), 1000)).resolves.toBeNull();
    await expect(usage.spentThisMonth(userId)).resolves.toBe(1500);
  });

  it('settles a call at what it cost, which frees the rest of its reservation', async () => {
    const userId = await newUser();
    const id = await usage.reserve(userId, call(900), 1000);

    await usage.settle(id!, {
      inputTokens: 1200,
      outputTokens: 300,
      costMicros: 270
    });

    await expect(usage.spentThisMonth(userId)).resolves.toBe(270);
    await expect(
      db.dataSource.getRepository(AiUsageEntity).findOneBy({ id: id! })
    ).resolves.toMatchObject({
      inputTokens: 1200,
      outputTokens: 300,
      costMicros: 270
    });
    await expect(usage.reserve(userId, call(700), 1000)).resolves.toEqual(
      expect.any(String)
    );
  });

  it('lets parallel calls through only until the budget is spent', async () => {
    const userId = await newUser();

    const ids = await Promise.all(
      Array.from({ length: 10 }, () => usage.reserve(userId, call(300), 1000))
    );

    expect(ids.filter((id) => id !== null)).toHaveLength(4);
    await expect(usage.spentThisMonth(userId)).resolves.toBe(1200);
  });

  it('counts only the current UTC month', async () => {
    const userId = await newUser();
    await db.dataSource.query(
      `INSERT INTO ai_usage (user_id, feature, model, cost_micros, created_at)
       VALUES ($1, 'form-essays', 'anthropic/claude-sonnet-5.5', 5000,
               date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' - interval '1 second')`,
      [userId]
    );

    await expect(usage.spentThisMonth(userId)).resolves.toBe(0);
    await expect(usage.reserve(userId, call(1000), 1000)).resolves.toEqual(
      expect.any(String)
    );
  });

  it('records a call without a limit, as for an admin', async () => {
    const userId = await newUser();

    await expect(usage.reserve(userId, call(5000), null)).resolves.toEqual(
      expect.any(String)
    );
    await expect(usage.spentThisMonth(userId)).resolves.toBe(5000);
  });

  it('goes with the account', async () => {
    const userId = await newUser();
    await usage.reserve(userId, call(100), null);

    await db.dataSource.getRepository(UserEntity).delete({ id: userId });

    await expect(
      db.dataSource.getRepository(AiUsageEntity).countBy({ userId })
    ).resolves.toBe(0);
  });
});
