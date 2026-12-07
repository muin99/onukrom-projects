import { MigrationInterface, QueryRunner } from "typeorm";

export class BookingCoupons1796602987462 implements MigrationInterface {
    name = 'BookingCoupons1796602987462'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."coupons_type_enum" AS ENUM('fixed', 'percentage')`);
        await queryRunner.query(`CREATE TABLE "coupons" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "code" text NOT NULL, "type" "public"."coupons_type_enum" NOT NULL, "value" integer NOT NULL, "minimumSpend" integer NOT NULL DEFAULT '0', "usageLimit" integer, "startsOn" date, "endsOn" date, "enabled" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_e025109230e82925843f2a14c48" UNIQUE ("code"), CONSTRAINT "CHK_ff9cfb0a6d2ab13f2912782712" CHECK ("startsOn" IS NULL OR "endsOn" IS NULL OR "startsOn" <= "endsOn"), CONSTRAINT "CHK_53ba0327d8dca983bb1b7b2f16" CHECK ("usageLimit" IS NULL OR "usageLimit" > 0), CONSTRAINT "CHK_f854578d9e2926979c62852260" CHECK ("value" > 0 AND ("type" <> 'percentage' OR "value" <= 100) AND "minimumSpend" >= 0), CONSTRAINT "PK_d7ea8864a0150183770f3e9a8cb" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "couponId" uuid`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "couponCode" text`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "discount" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`CREATE INDEX "IDX_3c51320b5ac29057ef23592fd3" ON "bookings"  ("couponId") `);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "CHK_2daff43854cbb5d17f64708bfd" CHECK (("discount" = 0 AND "couponId" IS NULL AND "couponCode" IS NULL) OR ("discount" > 0 AND "couponId" IS NOT NULL AND "couponCode" IS NOT NULL))`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_3c51320b5ac29057ef23592fd3d" FOREIGN KEY ("couponId") REFERENCES "coupons"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_3c51320b5ac29057ef23592fd3d"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "CHK_2daff43854cbb5d17f64708bfd"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3c51320b5ac29057ef23592fd3"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "discount"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "couponCode"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "couponId"`);
        await queryRunner.query(`DROP TABLE "coupons"`);
        await queryRunner.query(`DROP TYPE "public"."coupons_type_enum"`);
    }

}
