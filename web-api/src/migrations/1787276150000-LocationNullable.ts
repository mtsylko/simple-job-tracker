import { MigrationInterface, QueryRunner } from 'typeorm';

/** Some databases kept a NOT NULL on `jobs.location` from an old `synchronize` pass. */
export class LocationNullable1787276150000 implements MigrationInterface {
  name = 'LocationNullable1787276150000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "jobs" ALTER COLUMN "location" DROP NOT NULL`
    );
  }

  public async down(): Promise<void> {
    // No-op: NOT NULL would fail on any row without a location.
  }
}
