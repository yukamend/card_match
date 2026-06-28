import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_cards_tiers_cashback_programs_value_basis" AS ENUM('cash_equivalent', 'token_market_value', 'points_estimated', 'unknown');
  CREATE TYPE "public"."enum_cards_tiers_cashback_programs_calculation_mode" AS ENUM('marginal', 'whole_spend_tier');
  CREATE TYPE "public"."enum_cards_tiers_benefits_category" AS ENUM('ai_tools', 'subscription_credit', 'travel_credit', 'other_credit');
  CREATE TYPE "public"."enum_cards_tiers_benefits_period" AS ENUM('monthly', 'annual', 'one_time', 'unknown');
  CREATE TYPE "public"."enum_cards_tiers_benefits_value_basis" AS ENUM('cash_equivalent', 'unknown');
  CREATE TYPE "public"."enum_cards_tiers_benefits_confidence" AS ENUM('high', 'medium', 'low', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_cashback_programs_value_basis" AS ENUM('cash_equivalent', 'token_market_value', 'points_estimated', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_cashback_programs_calculation_mode" AS ENUM('marginal', 'whole_spend_tier');
  CREATE TYPE "public"."enum__cards_v_version_tiers_benefits_category" AS ENUM('ai_tools', 'subscription_credit', 'travel_credit', 'other_credit');
  CREATE TYPE "public"."enum__cards_v_version_tiers_benefits_period" AS ENUM('monthly', 'annual', 'one_time', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_benefits_value_basis" AS ENUM('cash_equivalent', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_benefits_confidence" AS ENUM('high', 'medium', 'low', 'unknown');
  CREATE TABLE "cards_tiers_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"benefit_key" varchar,
  	"name" varchar,
  	"category" "enum_cards_tiers_benefits_category" DEFAULT 'other_credit',
  	"amount" numeric,
  	"currency" varchar,
  	"period" "enum_cards_tiers_benefits_period" DEFAULT 'unknown',
  	"value_basis" "enum_cards_tiers_benefits_value_basis" DEFAULT 'unknown',
  	"conditions_note" varchar,
  	"source_url" varchar,
  	"last_verified" timestamp(3) with time zone,
  	"confidence" "enum_cards_tiers_benefits_confidence" DEFAULT 'unknown',
  	"needs_verification" boolean DEFAULT true
  );
  
  CREATE TABLE "_cards_v_version_tiers_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"benefit_key" varchar,
  	"name" varchar,
  	"category" "enum__cards_v_version_tiers_benefits_category" DEFAULT 'other_credit',
  	"amount" numeric,
  	"currency" varchar,
  	"period" "enum__cards_v_version_tiers_benefits_period" DEFAULT 'unknown',
  	"value_basis" "enum__cards_v_version_tiers_benefits_value_basis" DEFAULT 'unknown',
  	"conditions_note" varchar,
  	"source_url" varchar,
  	"last_verified" timestamp(3) with time zone,
  	"confidence" "enum__cards_v_version_tiers_benefits_confidence" DEFAULT 'unknown',
  	"needs_verification" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  ALTER TABLE "cards_tiers_cashback_programs" ADD COLUMN "value_basis" "enum_cards_tiers_cashback_programs_value_basis" DEFAULT 'unknown';
  ALTER TABLE "cards_tiers_cashback_programs" ADD COLUMN "calculation_mode" "enum_cards_tiers_cashback_programs_calculation_mode" DEFAULT 'marginal';
  ALTER TABLE "_cards_v_version_tiers_cashback_programs" ADD COLUMN "value_basis" "enum__cards_v_version_tiers_cashback_programs_value_basis" DEFAULT 'unknown';
  ALTER TABLE "_cards_v_version_tiers_cashback_programs" ADD COLUMN "calculation_mode" "enum__cards_v_version_tiers_cashback_programs_calculation_mode" DEFAULT 'marginal';
  ALTER TABLE "cards_tiers_benefits" ADD CONSTRAINT "cards_tiers_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cards_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cards_v_version_tiers_benefits" ADD CONSTRAINT "_cards_v_version_tiers_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cards_v_version_tiers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "cards_tiers_benefits_order_idx" ON "cards_tiers_benefits" USING btree ("_order");
  CREATE INDEX "cards_tiers_benefits_parent_id_idx" ON "cards_tiers_benefits" USING btree ("_parent_id");
  CREATE INDEX "_cards_v_version_tiers_benefits_order_idx" ON "_cards_v_version_tiers_benefits" USING btree ("_order");
  CREATE INDEX "_cards_v_version_tiers_benefits_parent_id_idx" ON "_cards_v_version_tiers_benefits" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "cards_tiers_benefits" CASCADE;
  DROP TABLE "_cards_v_version_tiers_benefits" CASCADE;
  ALTER TABLE "cards_tiers_cashback_programs" DROP COLUMN "value_basis";
  ALTER TABLE "cards_tiers_cashback_programs" DROP COLUMN "calculation_mode";
  ALTER TABLE "_cards_v_version_tiers_cashback_programs" DROP COLUMN "value_basis";
  ALTER TABLE "_cards_v_version_tiers_cashback_programs" DROP COLUMN "calculation_mode";
  DROP TYPE "public"."enum_cards_tiers_cashback_programs_value_basis";
  DROP TYPE "public"."enum_cards_tiers_cashback_programs_calculation_mode";
  DROP TYPE "public"."enum_cards_tiers_benefits_category";
  DROP TYPE "public"."enum_cards_tiers_benefits_period";
  DROP TYPE "public"."enum_cards_tiers_benefits_value_basis";
  DROP TYPE "public"."enum_cards_tiers_benefits_confidence";
  DROP TYPE "public"."enum__cards_v_version_tiers_cashback_programs_value_basis";
  DROP TYPE "public"."enum__cards_v_version_tiers_cashback_programs_calculation_mode";
  DROP TYPE "public"."enum__cards_v_version_tiers_benefits_category";
  DROP TYPE "public"."enum__cards_v_version_tiers_benefits_period";
  DROP TYPE "public"."enum__cards_v_version_tiers_benefits_value_basis";
  DROP TYPE "public"."enum__cards_v_version_tiers_benefits_confidence";`)
}
