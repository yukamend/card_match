import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cards" ALTER COLUMN "lifecycle_status" SET DATA TYPE text;
  ALTER TABLE "cards" ALTER COLUMN "lifecycle_status" SET DEFAULT 'active'::text;
  UPDATE "cards" SET "lifecycle_status" = 'active' WHERE "lifecycle_status" IN ('draft', 'published');
  DROP TYPE "public"."enum_cards_lifecycle_status";
  CREATE TYPE "public"."enum_cards_lifecycle_status" AS ENUM('active', 'stale', 'archived');
  ALTER TABLE "cards" ALTER COLUMN "lifecycle_status" SET DEFAULT 'active'::"public"."enum_cards_lifecycle_status";
  ALTER TABLE "cards" ALTER COLUMN "lifecycle_status" SET DATA TYPE "public"."enum_cards_lifecycle_status" USING "lifecycle_status"::"public"."enum_cards_lifecycle_status";
  ALTER TABLE "_cards_v" ALTER COLUMN "version_lifecycle_status" SET DATA TYPE text;
  ALTER TABLE "_cards_v" ALTER COLUMN "version_lifecycle_status" SET DEFAULT 'active'::text;
  UPDATE "_cards_v" SET "version_lifecycle_status" = 'active' WHERE "version_lifecycle_status" IN ('draft', 'published');
  DROP TYPE "public"."enum__cards_v_version_lifecycle_status";
  CREATE TYPE "public"."enum__cards_v_version_lifecycle_status" AS ENUM('active', 'stale', 'archived');
  ALTER TABLE "_cards_v" ALTER COLUMN "version_lifecycle_status" SET DEFAULT 'active'::"public"."enum__cards_v_version_lifecycle_status";
  ALTER TABLE "_cards_v" ALTER COLUMN "version_lifecycle_status" SET DATA TYPE "public"."enum__cards_v_version_lifecycle_status" USING "version_lifecycle_status"::"public"."enum__cards_v_version_lifecycle_status";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cards" ALTER COLUMN "lifecycle_status" SET DATA TYPE text;
  ALTER TABLE "cards" ALTER COLUMN "lifecycle_status" SET DEFAULT 'draft'::text;
  UPDATE "cards"
  SET "lifecycle_status" = CASE WHEN "_status" = 'published' THEN 'published' ELSE 'draft' END
  WHERE "lifecycle_status" = 'active';
  DROP TYPE "public"."enum_cards_lifecycle_status";
  CREATE TYPE "public"."enum_cards_lifecycle_status" AS ENUM('draft', 'published', 'stale', 'archived');
  ALTER TABLE "cards" ALTER COLUMN "lifecycle_status" SET DEFAULT 'draft'::"public"."enum_cards_lifecycle_status";
  ALTER TABLE "cards" ALTER COLUMN "lifecycle_status" SET DATA TYPE "public"."enum_cards_lifecycle_status" USING "lifecycle_status"::"public"."enum_cards_lifecycle_status";
  ALTER TABLE "_cards_v" ALTER COLUMN "version_lifecycle_status" SET DATA TYPE text;
  ALTER TABLE "_cards_v" ALTER COLUMN "version_lifecycle_status" SET DEFAULT 'draft'::text;
  UPDATE "_cards_v"
  SET "version_lifecycle_status" = CASE WHEN "version__status" = 'published' THEN 'published' ELSE 'draft' END
  WHERE "version_lifecycle_status" = 'active';
  DROP TYPE "public"."enum__cards_v_version_lifecycle_status";
  CREATE TYPE "public"."enum__cards_v_version_lifecycle_status" AS ENUM('draft', 'published', 'stale', 'archived');
  ALTER TABLE "_cards_v" ALTER COLUMN "version_lifecycle_status" SET DEFAULT 'draft'::"public"."enum__cards_v_version_lifecycle_status";
  ALTER TABLE "_cards_v" ALTER COLUMN "version_lifecycle_status" SET DATA TYPE "public"."enum__cards_v_version_lifecycle_status" USING "version_lifecycle_status"::"public"."enum__cards_v_version_lifecycle_status";`)
}
