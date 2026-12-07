import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1796593955992 implements MigrationInterface {
    name = 'InitialSchema1796593955992'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."accounts_role_enum" AS ENUM('customer', 'admin')`);
        await queryRunner.query(`CREATE TABLE "accounts" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "login" text NOT NULL, "name" text NOT NULL, "phone" text NOT NULL DEFAULT '', "password" text NOT NULL, "role" "public"."accounts_role_enum" NOT NULL DEFAULT 'customer', CONSTRAINT "UQ_2b995c673f59534efe164ced42d" UNIQUE ("login"), CONSTRAINT "PK_5a7a02c20412299d198e097a8fe" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "sessions" ("token" text NOT NULL, "accountId" uuid NOT NULL, "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_e9f62f5dcb8a54b84234c9e7a06" PRIMARY KEY ("token"))`);
        await queryRunner.query(`CREATE TABLE "slots" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "startsAt" TIMESTAMP WITH TIME ZONE NOT NULL, "endsAt" TIMESTAMP WITH TIME ZONE NOT NULL, "price" integer, "enabled" boolean NOT NULL DEFAULT true, CONSTRAINT "CHK_14468751228eb4c2d8a1890567" CHECK ("endsAt" > "startsAt" AND ("price" IS NULL OR "price" > 0)), CONSTRAINT "XCL_89dacb8e82b53d8b73152f6e04" EXCLUDE USING gist (tstzrange("startsAt", "endsAt", '[)') WITH &&), CONSTRAINT "PK_8b553bb1941663b63fd38405e42" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_f8cd7e4a29186f0f0052183c56" ON "slots"  ("startsAt") `);
        await queryRunner.query(`CREATE TABLE "payments" ("bookingId" uuid NOT NULL, "method" text NOT NULL, "sender" text NOT NULL, "reference" text NOT NULL, "amount" integer NOT NULL, "submittedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "reviewedAt" TIMESTAMP WITH TIME ZONE, "reviewerId" uuid, CONSTRAINT "UQ_2252fcc0350acc76ca10690be66" UNIQUE ("method", "reference"), CONSTRAINT "CHK_3ced2a23005e13d7a988b92a17" CHECK ("amount" > 0), CONSTRAINT "PK_1ead3dc5d71db0ea822706e389d" PRIMARY KEY ("bookingId"))`);
        await queryRunner.query(`CREATE TYPE "public"."bookings_status_enum" AS ENUM('held', 'pending', 'accepted', 'rejected', 'expired')`);
        await queryRunner.query(`CREATE TABLE "bookings" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "slotId" uuid NOT NULL, "accountId" uuid NOT NULL, "price" integer NOT NULL, "advance" integer NOT NULL, "method" text NOT NULL, "recipient" text NOT NULL, "status" "public"."bookings_status_enum" NOT NULL DEFAULT 'held', "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "CHK_fafaa3c8d38c796a7bde039d46" CHECK ("price" > 0 AND "advance" BETWEEN 1 AND "price"), CONSTRAINT "PK_bee6805982cc1e248e94ce94957" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_9b8d54355a2ee90af8cdb23310" ON "bookings"  ("accountId", "createdAt") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_b71a7c687ceaef732b86ba5f1a" ON "bookings"  ("slotId") WHERE "status" IN ('held','pending','accepted')`);
        await queryRunner.query(`CREATE TABLE "settings" ("id" integer NOT NULL, "price" integer NOT NULL, "advance" integer NOT NULL, "duration" integer NOT NULL, "method" text NOT NULL, "recipient" text NOT NULL, CONSTRAINT "CHK_9c2f84a5fb50f7cab2d24b23f8" CHECK ("id" = 1 AND "price" > 0 AND "advance" BETWEEN 1 AND "price" AND "duration" BETWEEN 15 AND 480), CONSTRAINT "PK_0669fe20e252eb692bf4d344975" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "sessions" ADD CONSTRAINT "FK_6fee377066ebeed22567e4390ee" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_1ead3dc5d71db0ea822706e389d" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_446745a8e852d58a89b049a0bf3" FOREIGN KEY ("reviewerId") REFERENCES "accounts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_bb2c09a19d48380aca836adf7d9" FOREIGN KEY ("slotId") REFERENCES "slots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_2a8b47bfae3349a1869e6ed7264" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_2a8b47bfae3349a1869e6ed7264"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_bb2c09a19d48380aca836adf7d9"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_446745a8e852d58a89b049a0bf3"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_1ead3dc5d71db0ea822706e389d"`);
        await queryRunner.query(`ALTER TABLE "sessions" DROP CONSTRAINT "FK_6fee377066ebeed22567e4390ee"`);
        await queryRunner.query(`DROP TABLE "settings"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_b71a7c687ceaef732b86ba5f1a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9b8d54355a2ee90af8cdb23310"`);
        await queryRunner.query(`DROP TABLE "bookings"`);
        await queryRunner.query(`DROP TYPE "public"."bookings_status_enum"`);
        await queryRunner.query(`DROP TABLE "payments"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f8cd7e4a29186f0f0052183c56"`);
        await queryRunner.query(`DROP TABLE "slots"`);
        await queryRunner.query(`DROP TABLE "sessions"`);
        await queryRunner.query(`DROP TABLE "accounts"`);
        await queryRunner.query(`DROP TYPE "public"."accounts_role_enum"`);
    }

}
