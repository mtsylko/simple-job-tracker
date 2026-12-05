import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropTranslationOverrides1787276440000 implements MigrationInterface {
  name = 'DropTranslationOverrides1787276440000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "translation_overrides"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "translation_overrides" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "language" text NOT NULL,
        "namespace" text NOT NULL,
        "key" text NOT NULL,
        "value" text NOT NULL,
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_translation_overrides" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_translation_overrides_key" UNIQUE ("language", "namespace", "key")
      )`
    );
  }
}
