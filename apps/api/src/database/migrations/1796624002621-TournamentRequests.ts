import { MigrationInterface, QueryRunner } from "typeorm";

export class TournamentRequests1796624002621 implements MigrationInterface {
    name = 'TournamentRequests1796624002621'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."tournament_requests_status_enum" AS ENUM('pending', 'approved', 'rejected', 'cancelled')`);
        await queryRunner.query(`CREATE TABLE "tournament_requests" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "facilitySlug" text NOT NULL, "title" text NOT NULL, "organizer" text NOT NULL, "phone" text NOT NULL, "teams" integer NOT NULL, "details" text NOT NULL DEFAULT '', "requestedStartsAt" TIMESTAMP WITH TIME ZONE NOT NULL, "requestedEndsAt" TIMESTAMP WITH TIME ZONE NOT NULL, "approvedStartsAt" TIMESTAMP WITH TIME ZONE, "approvedEndsAt" TIMESTAMP WITH TIME ZONE, "status" "public"."tournament_requests_status_enum" NOT NULL DEFAULT 'pending', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "CHK_cb6a892508ec4f9687672c1582" CHECK ("status" <> 'approved' OR "approvedStartsAt" IS NOT NULL), CONSTRAINT "CHK_66cbf5ba42c9c8c037ce64cfdc" CHECK (("approvedStartsAt" IS NULL AND "approvedEndsAt" IS NULL) OR ("approvedStartsAt" IS NOT NULL AND "approvedEndsAt" IS NOT NULL AND "approvedEndsAt" > "approvedStartsAt")), CONSTRAINT "CHK_81490baa9d6adc5f1db99fa043" CHECK ("requestedEndsAt" > "requestedStartsAt"), CONSTRAINT "PK_ea17c7f8f0fd191153c6ad5dae7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_563240705c0cdc02b816fdbaba" ON "tournament_requests"  ("facilitySlug", "status", "approvedStartsAt") `);
        await queryRunner.query(`ALTER TABLE "tournament_requests" ADD CONSTRAINT "XCL_tournament_facility_time" EXCLUDE USING gist ("facilitySlug" WITH =, tstzrange("approvedStartsAt", "approvedEndsAt", '[)') WITH &&) WHERE ("status" = 'approved')`);
        await queryRunner.query(`ALTER TABLE "tournament_requests" ADD CONSTRAINT "FK_0d2053f697ab70021f1197a0813" FOREIGN KEY ("facilitySlug") REFERENCES "facilities"("slug") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tournament_requests" DROP CONSTRAINT "FK_0d2053f697ab70021f1197a0813"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_563240705c0cdc02b816fdbaba"`);
        await queryRunner.query(`DROP TABLE "tournament_requests"`);
        await queryRunner.query(`DROP TYPE "public"."tournament_requests_status_enum"`);
    }

}
