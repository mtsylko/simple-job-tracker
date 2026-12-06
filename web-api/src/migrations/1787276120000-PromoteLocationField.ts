import { MigrationInterface, QueryRunner } from 'typeorm';

/** Moves Location from the `location` custom field to a column of `jobs`, and retires the field. */
export class PromoteLocationField1787276120000 implements MigrationInterface {
  name = 'PromoteLocationField1787276120000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "jobs" ADD "location" text`);

    await queryRunner.query(`
      UPDATE "jobs"
      SET "location" = NULLIF(trim(both from ("custom_fields" ->> 'location')), '')
      WHERE ("custom_fields" ->> 'location') IS NOT NULL
    `);

    // Drop the now-migrated key so the field no longer renders as a custom field.
    await queryRunner.query(`
      UPDATE "jobs"
      SET "custom_fields" = "custom_fields" - 'location'
      WHERE "custom_fields" ? 'location'
    `);

    // Retire the custom-field definitions; the data has moved to the column.
    await queryRunner.query(
      `DELETE FROM "job_field_definitions" WHERE "key" = 'location'`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // The deleted definition rows are not recreated.
    await queryRunner.query(`
      UPDATE "jobs"
      SET "custom_fields" = jsonb_set("custom_fields", '{location}', to_jsonb("location"))
      WHERE "location" IS NOT NULL
    `);
    await queryRunner.query(`ALTER TABLE "jobs" DROP COLUMN "location"`);
  }
}
