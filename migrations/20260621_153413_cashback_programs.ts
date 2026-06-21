import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_cards_tiers_cashback_programs_bands_period" AS ENUM('transaction', 'daily', 'weekly', 'monthly', 'annual', 'lifetime', 'unknown');
  CREATE TYPE "public"."enum_cards_tiers_cashback_programs_bands_cap_period" AS ENUM('transaction', 'daily', 'weekly', 'monthly', 'annual', 'lifetime', 'unknown');
  CREATE TYPE "public"."enum_cards_tiers_cashback_programs_category" AS ENUM('general', 'travel', 'airlines', 'hotels', 'ai_software', 'subscriptions', 'dining', 'groceries', 'online_shopping', 'atm', 'other');
  CREATE TYPE "public"."enum_cards_tiers_cashback_programs_reward_asset" AS ENUM('fiat', 'stablecoin', 'card_token', 'platform_token', 'points', 'miles', 'crypto', 'other', 'unknown');
  CREATE TYPE "public"."enum_cards_tiers_cashback_programs_confidence" AS ENUM('high', 'medium', 'low', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_cashback_programs_bands_period" AS ENUM('transaction', 'daily', 'weekly', 'monthly', 'annual', 'lifetime', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_cashback_programs_bands_cap_period" AS ENUM('transaction', 'daily', 'weekly', 'monthly', 'annual', 'lifetime', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_cashback_programs_category" AS ENUM('general', 'travel', 'airlines', 'hotels', 'ai_software', 'subscriptions', 'dining', 'groceries', 'online_shopping', 'atm', 'other');
  CREATE TYPE "public"."enum__cards_v_version_tiers_cashback_programs_reward_asset" AS ENUM('fiat', 'stablecoin', 'card_token', 'platform_token', 'points', 'miles', 'crypto', 'other', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_cashback_programs_confidence" AS ENUM('high', 'medium', 'low', 'unknown');
  CREATE TABLE "cards_tiers_cashback_programs_bands" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"band_key" varchar,
  	"label" varchar,
  	"cashback_percent" numeric,
  	"applies_from_spend" numeric,
  	"applies_to_spend" numeric,
  	"spend_currency" varchar,
  	"period" "enum_cards_tiers_cashback_programs_bands_period" DEFAULT 'unknown',
  	"cap_amount" numeric,
  	"cap_currency" varchar,
  	"cap_period" "enum_cards_tiers_cashback_programs_bands_cap_period" DEFAULT 'unknown',
  	"conditions_note" varchar,
  	"needs_verification" boolean DEFAULT true
  );
  
  CREATE TABLE "cards_tiers_cashback_programs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"program_key" varchar,
  	"name" varchar,
  	"category" "enum_cards_tiers_cashback_programs_category" DEFAULT 'general',
  	"reward_asset" "enum_cards_tiers_cashback_programs_reward_asset" DEFAULT 'unknown',
  	"reward_asset_symbol" varchar,
  	"is_default" boolean DEFAULT false,
  	"merchant_category_note" varchar,
  	"eligible_spend_note" varchar,
  	"exclusion_note" varchar,
  	"cap_note" varchar,
  	"conditions_note" varchar,
  	"source_url" varchar,
  	"last_verified" timestamp(3) with time zone,
  	"confidence" "enum_cards_tiers_cashback_programs_confidence" DEFAULT 'unknown',
  	"needs_verification" boolean DEFAULT true
  );
  
  CREATE TABLE "_cards_v_version_tiers_cashback_programs_bands" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"band_key" varchar,
  	"label" varchar,
  	"cashback_percent" numeric,
  	"applies_from_spend" numeric,
  	"applies_to_spend" numeric,
  	"spend_currency" varchar,
  	"period" "enum__cards_v_version_tiers_cashback_programs_bands_period" DEFAULT 'unknown',
  	"cap_amount" numeric,
  	"cap_currency" varchar,
  	"cap_period" "enum__cards_v_version_tiers_cashback_programs_bands_cap_period" DEFAULT 'unknown',
  	"conditions_note" varchar,
  	"needs_verification" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_cards_v_version_tiers_cashback_programs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"program_key" varchar,
  	"name" varchar,
  	"category" "enum__cards_v_version_tiers_cashback_programs_category" DEFAULT 'general',
  	"reward_asset" "enum__cards_v_version_tiers_cashback_programs_reward_asset" DEFAULT 'unknown',
  	"reward_asset_symbol" varchar,
  	"is_default" boolean DEFAULT false,
  	"merchant_category_note" varchar,
  	"eligible_spend_note" varchar,
  	"exclusion_note" varchar,
  	"cap_note" varchar,
  	"conditions_note" varchar,
  	"source_url" varchar,
  	"last_verified" timestamp(3) with time zone,
  	"confidence" "enum__cards_v_version_tiers_cashback_programs_confidence" DEFAULT 'unknown',
  	"needs_verification" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  ALTER TABLE "cards_tiers_cashback_programs_bands" ADD CONSTRAINT "cards_tiers_cashback_programs_bands_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cards_tiers_cashback_programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cards_tiers_cashback_programs" ADD CONSTRAINT "cards_tiers_cashback_programs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cards_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cards_v_version_tiers_cashback_programs_bands" ADD CONSTRAINT "_cards_v_version_tiers_cashback_programs_bands_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cards_v_version_tiers_cashback_programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cards_v_version_tiers_cashback_programs" ADD CONSTRAINT "_cards_v_version_tiers_cashback_programs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cards_v_version_tiers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "cards_tiers_cashback_programs_bands_order_idx" ON "cards_tiers_cashback_programs_bands" USING btree ("_order");
  CREATE INDEX "cards_tiers_cashback_programs_bands_parent_id_idx" ON "cards_tiers_cashback_programs_bands" USING btree ("_parent_id");
  CREATE INDEX "cards_tiers_cashback_programs_order_idx" ON "cards_tiers_cashback_programs" USING btree ("_order");
  CREATE INDEX "cards_tiers_cashback_programs_parent_id_idx" ON "cards_tiers_cashback_programs" USING btree ("_parent_id");
  CREATE INDEX "_cards_v_version_tiers_cashback_programs_bands_order_idx" ON "_cards_v_version_tiers_cashback_programs_bands" USING btree ("_order");
  CREATE INDEX "_cards_v_version_tiers_cashback_programs_bands_parent_id_idx" ON "_cards_v_version_tiers_cashback_programs_bands" USING btree ("_parent_id");
  CREATE INDEX "_cards_v_version_tiers_cashback_programs_order_idx" ON "_cards_v_version_tiers_cashback_programs" USING btree ("_order");
  CREATE INDEX "_cards_v_version_tiers_cashback_programs_parent_id_idx" ON "_cards_v_version_tiers_cashback_programs" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "cards_tiers_cashback_programs_bands" CASCADE;
  DROP TABLE "cards_tiers_cashback_programs" CASCADE;
  DROP TABLE "_cards_v_version_tiers_cashback_programs_bands" CASCADE;
  DROP TABLE "_cards_v_version_tiers_cashback_programs" CASCADE;
  DROP TYPE "public"."enum_cards_tiers_cashback_programs_bands_period";
  DROP TYPE "public"."enum_cards_tiers_cashback_programs_bands_cap_period";
  DROP TYPE "public"."enum_cards_tiers_cashback_programs_category";
  DROP TYPE "public"."enum_cards_tiers_cashback_programs_reward_asset";
  DROP TYPE "public"."enum_cards_tiers_cashback_programs_confidence";
  DROP TYPE "public"."enum__cards_v_version_tiers_cashback_programs_bands_period";
  DROP TYPE "public"."enum__cards_v_version_tiers_cashback_programs_bands_cap_period";
  DROP TYPE "public"."enum__cards_v_version_tiers_cashback_programs_category";
  DROP TYPE "public"."enum__cards_v_version_tiers_cashback_programs_reward_asset";
  DROP TYPE "public"."enum__cards_v_version_tiers_cashback_programs_confidence";`)
}
