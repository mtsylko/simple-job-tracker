import { MigrationInterface, QueryRunner } from 'typeorm';

/** Existing rows have no status history, so `status_changed_at` starts from `updated_at`. */
export class JobStatusChangedAt1787276130000 implements MigrationInterface {
  name = 'JobStatusChangedAt1787276130000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "jobs" ADD "status_changed_at" timestamptz`
    );
    await queryRunner.query(
      `UPDATE "jobs" SET "status_changed_at" = "updated_at"`
    );
    await queryRunner.query(
      `ALTER TABLE "jobs" ALTER COLUMN "status_changed_at" SET NOT NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "jobs" DROP COLUMN "status_changed_at"`
    );
  }
}
