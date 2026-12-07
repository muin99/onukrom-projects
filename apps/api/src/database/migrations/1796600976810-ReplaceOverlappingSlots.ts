import { MigrationInterface, QueryRunner } from "typeorm";

export class ReplaceOverlappingSlots1796600976810 implements MigrationInterface {
    name = 'ReplaceOverlappingSlots1796600976810'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "slots" DROP CONSTRAINT "XCL_89dacb8e82b53d8b73152f6e04"`);
        await queryRunner.query(`ALTER TABLE "slots" ADD "removedAt" TIMESTAMP WITH TIME ZONE`);
        await queryRunner.query(`ALTER TABLE "slots" ADD CONSTRAINT "XCL_slots_active_time" EXCLUDE USING gist (tstzrange("startsAt", "endsAt", '[)') WITH &&) WHERE ("removedAt" IS NULL)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "slots" DROP CONSTRAINT "XCL_slots_active_time"`);
        await queryRunner.query(`ALTER TABLE "slots" DROP COLUMN "removedAt"`);
        await queryRunner.query(`ALTER TABLE "slots" ADD CONSTRAINT "XCL_89dacb8e82b53d8b73152f6e04" EXCLUDE USING gist (tstzrange("startsAt", "endsAt", '[)'::text) WITH &&)`);
    }

}
