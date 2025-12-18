import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePostsCreateViewsCreateLikes1714116116004 implements MigrationInterface {
  name = 'CreatePostsCreateViewsCreateLikes1714116116004';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "likes" ("postId" uuid NOT NULL, "userId" uuid NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_74b9b8cd79a1014e50135f266fe" PRIMARY KEY ("postId", "userId"))`);
    await queryRunner.query(`CREATE TABLE "views" ("postId" uuid NOT NULL, "userId" uuid NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_a585a5538f61b45ca12d3c54bbe" PRIMARY KEY ("postId", "userId"))`);
    await queryRunner.query(`CREATE TABLE "posts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL DEFAULT 'New post', "cover" character varying NOT NULL DEFAULT '', "text" character varying NOT NULL DEFAULT '', "tags" character varying array NOT NULL DEFAULT '{}', "views" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "publishedAt" TIMESTAMP, "authorId" uuid, CONSTRAINT "PK_2829ac61eff60fcec60d7274b9e" PRIMARY KEY ("id"))`);
    await queryRunner.query(`CREATE TABLE "co_authors" ("postId" uuid NOT NULL, "userId" uuid NOT NULL, CONSTRAINT "PK_64af193158977904a947d5f2f2b" PRIMARY KEY ("postId", "userId"))`);
    await queryRunner.query(`CREATE INDEX "IDX_5db107118f70e4e71b2497ac2e" ON "co_authors" ("postId") `);
    await queryRunner.query(`CREATE INDEX "IDX_7260ab329f0334b4cac87a9157" ON "co_authors" ("userId") `);
    await queryRunner.query(`ALTER TABLE "likes" ADD CONSTRAINT "FK_e2fe567ad8d305fefc918d44f50" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "likes" ADD CONSTRAINT "FK_cfd8e81fac09d7339a32e57d904" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "views" ADD CONSTRAINT "FK_7b81622e539ab4fdfba3bcf84c6" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "views" ADD CONSTRAINT "FK_1a136367d53567a43ba7aae5a7b" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "posts" ADD CONSTRAINT "FK_c5a322ad12a7bf95460c958e80e" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "co_authors" ADD CONSTRAINT "FK_5db107118f70e4e71b2497ac2e0" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    await queryRunner.query(`ALTER TABLE "co_authors" ADD CONSTRAINT "FK_7260ab329f0334b4cac87a91577" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "co_authors" DROP CONSTRAINT "FK_7260ab329f0334b4cac87a91577"`);
    await queryRunner.query(`ALTER TABLE "co_authors" DROP CONSTRAINT "FK_5db107118f70e4e71b2497ac2e0"`);
    await queryRunner.query(`ALTER TABLE "posts" DROP CONSTRAINT "FK_c5a322ad12a7bf95460c958e80e"`);
    await queryRunner.query(`ALTER TABLE "views" DROP CONSTRAINT "FK_1a136367d53567a43ba7aae5a7b"`);
    await queryRunner.query(`ALTER TABLE "views" DROP CONSTRAINT "FK_7b81622e539ab4fdfba3bcf84c6"`);
    await queryRunner.query(`ALTER TABLE "likes" DROP CONSTRAINT "FK_cfd8e81fac09d7339a32e57d904"`);
    await queryRunner.query(`ALTER TABLE "likes" DROP CONSTRAINT "FK_e2fe567ad8d305fefc918d44f50"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_7260ab329f0334b4cac87a9157"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_5db107118f70e4e71b2497ac2e"`);
    await queryRunner.query(`DROP TABLE "co_authors"`);
    await queryRunner.query(`DROP TABLE "posts"`);
    await queryRunner.query(`DROP TABLE "views"`);
    await queryRunner.query(`DROP TABLE "likes"`);
  }

}
