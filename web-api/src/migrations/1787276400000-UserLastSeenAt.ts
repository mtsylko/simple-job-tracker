import { MigrationInterface, QueryRunner } from 'typeorm';

/** When the user last made a signed-in request; existing accounts start unknown. */
export class UserLastSeenAt1787276400000 implements MigrationInterface {
  name = 'UserLastSeenAt1787276400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "last_seen_at" TIMESTAMP WITH TIME ZONE`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "last_seen_at"`);
  }
}
