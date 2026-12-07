import { MigrationInterface, QueryRunner } from "typeorm";

export class PlayerProfile1796602290758 implements MigrationInterface {
    name = 'PlayerProfile1796602290758'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "accounts" ADD "area" text`);
        await queryRunner.query(`ALTER TABLE "accounts" ADD "bloodGroup" text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "accounts" DROP COLUMN "bloodGroup"`);
        await queryRunner.query(`ALTER TABLE "accounts" DROP COLUMN "area"`);
    }

}
