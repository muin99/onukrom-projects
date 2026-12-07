import { MigrationInterface, QueryRunner } from "typeorm";

export class CouponKickoffSchedule1796603286893 implements MigrationInterface {
    name = 'CouponKickoffSchedule1796603286893'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "coupons" ADD "kickoffSchedule" jsonb NOT NULL DEFAULT '[]'::jsonb`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "coupons" DROP COLUMN "kickoffSchedule"`);
    }

}
