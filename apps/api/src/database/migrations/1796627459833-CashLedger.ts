import { MigrationInterface, QueryRunner } from "typeorm";

export class CashLedger1796627459833 implements MigrationInterface {
    name = 'CashLedger1796627459833'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "cash_receipts" ("id" uuid NOT NULL, "bookingId" uuid, "amount" integer NOT NULL, "description" text NOT NULL, "recordedById" uuid NOT NULL, "recordedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "CHK_077d192e6be90faf0914896b9d" CHECK ("amount" > 0), CONSTRAINT "PK_7eea20f4ca01c7acbea74cdaf3a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_f67588c30623e4c919c282880f" ON "cash_receipts"  ("bookingId") `);
        await queryRunner.query(`CREATE INDEX "IDX_ad9480c123a26281c7ba040749" ON "cash_receipts"  ("recordedAt") `);
        await queryRunner.query(`ALTER TABLE "cash_receipts" ADD CONSTRAINT "FK_f67588c30623e4c919c282880fd" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "cash_receipts" ADD CONSTRAINT "FK_4cca065931d7bd45ce6cfad3277" FOREIGN KEY ("recordedById") REFERENCES "accounts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cash_receipts" DROP CONSTRAINT "FK_4cca065931d7bd45ce6cfad3277"`);
        await queryRunner.query(`ALTER TABLE "cash_receipts" DROP CONSTRAINT "FK_f67588c30623e4c919c282880fd"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ad9480c123a26281c7ba040749"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f67588c30623e4c919c282880f"`);
        await queryRunner.query(`DROP TABLE "cash_receipts"`);
    }

}
