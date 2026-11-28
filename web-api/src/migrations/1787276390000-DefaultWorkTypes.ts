import { MigrationInterface, QueryRunner } from 'typeorm';

/** The preset screen is off: accounts still waiting on it get the built-in work types and skip it. */
export class DefaultWorkTypes1787276390000 implements MigrationInterface {
  name = 'DefaultWorkTypes1787276390000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // The values must match `BUILT_IN_WORK_TYPES` in shared.
    await queryRunner.query(`
      INSERT INTO "job_types" ("id", "user_id", "value", "sort_order", "is_default", "archived_at", "created_at", "updated_at")
      SELECT gen_random_uuid()::text, u."id", s.value, s.sort_order, s.is_default, NULL, now(), now()
      FROM "users" u
      CROSS JOIN (VALUES
        ('Remote', 0, true),
        ('Hybrid', 1, false),
        ('On-site', 2, false)
      ) AS s(value, sort_order, is_default)
      WHERE u."onboarded_at" IS NULL
      ON CONFLICT ("user_id", "value") DO NOTHING
    `);
    await queryRunner.query(
      `UPDATE "users" SET "onboarded_at" = now() WHERE "onboarded_at" IS NULL`
    );
  }

  public async down(): Promise<void> {
    // One-way data fix: the seeded values may be in use by then.
  }
}
