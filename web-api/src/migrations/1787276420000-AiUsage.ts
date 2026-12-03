import { MigrationInterface, QueryRunner } from 'typeorm';

/** AI spend is counted in money per call, so the per-day call counter on users goes. */
export class AiUsage1787276420000 implements MigrationInterface {
  name = 'AiUsage1787276420000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "ai_usage" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "user_id" text NOT NULL,
        "feature" text NOT NULL,
        "model" text NOT NULL,
        "input_tokens" integer,
        "output_tokens" integer,
        "cost_micros" integer NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_ai_usage" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_ai_usage_cost" CHECK ("cost_micros" >= 0),
        CONSTRAINT "FK_ai_usage_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ai_usage_user_created" ON "ai_usage" ("user_id", "created_at")`
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "ai_call_count"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "ai_call_date"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD "ai_call_date" text`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD "ai_call_count" integer NOT NULL DEFAULT '0'`
    );
    await queryRunner.query(`DROP TABLE "ai_usage"`);
  }
}
