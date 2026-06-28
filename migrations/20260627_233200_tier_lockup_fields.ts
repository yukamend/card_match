import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cards_tiers" ADD COLUMN "lockup_amount" numeric;
  ALTER TABLE "cards_tiers" ADD COLUMN "lockup_currency" varchar;
  ALTER TABLE "_cards_v_version_tiers" ADD COLUMN "lockup_amount" numeric;
  ALTER TABLE "_cards_v_version_tiers" ADD COLUMN "lockup_currency" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cards_tiers" DROP COLUMN "lockup_amount";
  ALTER TABLE "cards_tiers" DROP COLUMN "lockup_currency";
  ALTER TABLE "_cards_v_version_tiers" DROP COLUMN "lockup_amount";
  ALTER TABLE "_cards_v_version_tiers" DROP COLUMN "lockup_currency";`)
}
