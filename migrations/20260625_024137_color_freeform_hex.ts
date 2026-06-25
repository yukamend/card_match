import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cards" ALTER COLUMN "editorial_color" SET DATA TYPE varchar;
  ALTER TABLE "cards" ALTER COLUMN "editorial_color" SET DEFAULT '#5694ff';
  ALTER TABLE "_cards_v" ALTER COLUMN "version_editorial_color" SET DATA TYPE varchar;
  ALTER TABLE "_cards_v" ALTER COLUMN "version_editorial_color" SET DEFAULT '#5694ff';
  DROP TYPE "public"."enum_cards_editorial_color";
  DROP TYPE "public"."enum__cards_v_version_editorial_color";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_cards_editorial_color" AS ENUM('mint', 'blue', 'navy', 'orange', 'purple');
  CREATE TYPE "public"."enum__cards_v_version_editorial_color" AS ENUM('mint', 'blue', 'navy', 'orange', 'purple');
  ALTER TABLE "cards" ALTER COLUMN "editorial_color" SET DEFAULT 'blue'::"public"."enum_cards_editorial_color";
  ALTER TABLE "cards" ALTER COLUMN "editorial_color" SET DATA TYPE "public"."enum_cards_editorial_color" USING "editorial_color"::"public"."enum_cards_editorial_color";
  ALTER TABLE "_cards_v" ALTER COLUMN "version_editorial_color" SET DEFAULT 'blue'::"public"."enum__cards_v_version_editorial_color";
  ALTER TABLE "_cards_v" ALTER COLUMN "version_editorial_color" SET DATA TYPE "public"."enum__cards_v_version_editorial_color" USING "version_editorial_color"::"public"."enum__cards_v_version_editorial_color";`)
}
