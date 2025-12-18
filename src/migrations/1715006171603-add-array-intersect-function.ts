import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddArrayIntersectFunction1715006171603 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      create function array_intersect(a1 text[], a2 text[]) returns text[] as $$
      declare
        res text[];
      begin
        select array_agg(e) into res
        from (
          select unnest(a1)
          intersect
          select unnest(a2)
        ) as dt(e);
        return res;
      end;
      $$ language plpgsql;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('drop function array_intersect');
  }
}
