import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSubscriptions1715085030053 implements MigrationInterface {
  name = 'CreateSubscriptions1715085030053';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "subscriptions" ("userId" uuid NOT NULL, "authorId" uuid NOT NULL, CONSTRAINT "PK_f28eef784de3f458be40ea2e431" PRIMARY KEY ("userId", "authorId"))`);
    await queryRunner.query(`ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_fbdba4e2ac694cf8c9cecf4dc84" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_d642629acb184012400a250d66b" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_d642629acb184012400a250d66b"`);
    await queryRunner.query(`ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_fbdba4e2ac694cf8c9cecf4dc84"`);
    await queryRunner.query(`DROP TABLE "subscriptions"`);
  }
}
