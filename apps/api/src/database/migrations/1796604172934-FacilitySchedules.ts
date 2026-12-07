import { MigrationInterface, QueryRunner } from "typeorm";

export class FacilitySchedules1796604172934 implements MigrationInterface {
    name = 'FacilitySchedules1796604172934'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS btree_gist`);
        await queryRunner.query(`ALTER TABLE "slots" DROP CONSTRAINT "XCL_slots_active_time"`);
        await queryRunner.query(`CREATE TABLE "facilities" ("slug" text NOT NULL, "name" text NOT NULL, "description" text NOT NULL, "sport" text NOT NULL, "bookable" boolean NOT NULL DEFAULT true, "visible" boolean NOT NULL DEFAULT true, "price" integer, "advance" integer, "duration" integer, CONSTRAINT "CHK_2cec4c45701b1cd4daf62428d8" CHECK (("price" IS NULL OR "price" > 0) AND ("advance" IS NULL OR "advance" > 0) AND ("duration" IS NULL OR "duration" BETWEEN 15 AND 480)), CONSTRAINT "PK_65946dd4d8662fc04318959da9f" PRIMARY KEY ("slug"))`);
        await queryRunner.query(`INSERT INTO "facilities" ("slug", "name", "description", "sport", "duration") VALUES ('futsal', 'Indoor Futsal', 'Bring your team for a match on the covered football turf.', 'futsal', 90)`);
        await queryRunner.query(`ALTER TABLE "slots" ADD "facilitySlug" text NOT NULL DEFAULT 'futsal'`);
        await queryRunner.query(`ALTER TABLE "slots" ALTER COLUMN "facilitySlug" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "slots" ADD CONSTRAINT "XCL_slots_facility_time" EXCLUDE USING gist ("facilitySlug" WITH =, tstzrange("startsAt", "endsAt", '[)') WITH &&) WHERE ("removedAt" IS NULL)`);
        await queryRunner.query(`ALTER TABLE "slots" ADD CONSTRAINT "FK_0c6fc9284d718841fc47a1ced88" FOREIGN KEY ("facilitySlug") REFERENCES "facilities"("slug") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "slots" DROP CONSTRAINT "FK_0c6fc9284d718841fc47a1ced88"`);
        await queryRunner.query(`ALTER TABLE "slots" DROP CONSTRAINT "XCL_slots_facility_time"`);
        await queryRunner.query(`ALTER TABLE "slots" DROP COLUMN "facilitySlug"`);
        await queryRunner.query(`DROP TABLE "facilities"`);
        await queryRunner.query(`ALTER TABLE "slots" ADD CONSTRAINT "XCL_slots_active_time" EXCLUDE USING gist (tstzrange("startsAt", "endsAt", '[)'::text) WITH &&) WHERE (("removedAt" IS NULL))`);
    }

}
