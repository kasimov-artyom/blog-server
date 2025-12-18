import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsers1713165712258 implements MigrationInterface {
  name = 'CreateUsers1713165712258';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "username" character varying NOT NULL, "password" character varying NOT NULL, "refreshHash" character varying, "email" character varying NOT NULL, "givenName" character varying NOT NULL, "familyName" character varying NOT NULL, "gender" boolean NOT NULL, "city" character varying NOT NULL, "dateOfBirth" TIMESTAMP NOT NULL, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "users"`);
  }

}
