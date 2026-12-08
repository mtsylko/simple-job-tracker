import { MigrationInterface, QueryRunner } from 'typeorm';

/** Archiving is gone: an archived application with no outcome is closed as "Archived", then the flag goes. */
export class CloseArchivedApplications1787276500000 implements MigrationInterface {
  name = 'CloseArchivedApplications1787276500000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Only for users who have such rows; an option of that name they made is reused, and revived if archived.
    await queryRunner.query(`
      INSERT INTO "job_outcomes" ("id", "user_id", "value", "sort_order", "is_default", "archived_at", "created_at", "updated_at")
      SELECT gen_random_uuid()::text, owners."user_id", 'Archived',
        COALESCE((SELECT max(o."sort_order") + 1 FROM "job_outcomes" o WHERE o."user_id" = owners."user_id"), 0),
        false, NULL, now(), now()
      FROM (
        SELECT DISTINCT "user_id" FROM "jobs"
        WHERE "archived_at" IS NOT NULL AND "outcome_option_id" IS NULL AND "user_id" IS NOT NULL
      ) owners
      ON CONFLICT ("user_id", "value") DO UPDATE
        SET "archived_at" = NULL, "updated_at" = now()
        WHERE "job_outcomes"."archived_at" IS NOT NULL
    `);

    await queryRunner.query(`
      UPDATE "jobs" j
      SET "outcome_option_id" = o."id"
      FROM "job_outcomes" o
      WHERE o."user_id" = j."user_id"
        AND o."value" = 'Archived'
        AND j."archived_at" IS NOT NULL
        AND j."outcome_option_id" IS NULL
    `);

    await queryRunner.query(`ALTER TABLE "jobs" DROP COLUMN "archived_at"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Lossy: every application comes back unarchived, and the "Archived" outcomes stay.
    await queryRunner.query(
      `ALTER TABLE "jobs" ADD "archived_at" TIMESTAMP WITH TIME ZONE`
    );
  }
}
