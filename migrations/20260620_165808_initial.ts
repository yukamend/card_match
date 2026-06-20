import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TYPE "public"."enum_cards_top_up_methods" AS ENUM('bank_transfer', 'stablecoins', 'crypto_assets', 'fiat_balance', 'card_transfer', 'other');
  CREATE TYPE "public"."enum_cards_tiers_rewards_category" AS ENUM('general_cashback', 'ai_software', 'airlines_travel', 'dining', 'groceries', 'subscriptions', 'online_shopping', 'atm', 'other');
  CREATE TYPE "public"."enum_cards_tiers_level" AS ENUM('entry', 'mid', 'premium', 'elite');
  CREATE TYPE "public"."enum_cards_tiers_network_tier" AS ENUM('Visa Classic', 'Visa Platinum', 'Visa Signature', 'Visa Infinite', 'Mastercard Standard', 'Mastercard World', 'Mastercard World Elite', 'Other', 'Unknown');
  CREATE TYPE "public"."enum_cards_tiers_requires_token_lockup" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum_cards_tiers_requires_subscription" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum_cards_tiers_physical_card_material" AS ENUM('plastic', 'metal', 'virtual_only', 'unknown');
  CREATE TYPE "public"."enum_cards_tiers_metal_card_available" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum_cards_tiers_metal_card_included" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum_cards_lifecycle_status" AS ENUM('draft', 'published', 'stale', 'archived');
  CREATE TYPE "public"."enum_cards_basics_card_type" AS ENUM('debit', 'credit', 'prepaid', 'hybrid', 'unknown');
  CREATE TYPE "public"."enum_cards_basics_custody_model" AS ENUM('self_custody', 'provider_custody', 'hybrid', 'unknown');
  CREATE TYPE "public"."enum_cards_basics_funding_model" AS ENUM('stablecoin', 'crypto_balance', 'credit_line', 'unknown');
  CREATE TYPE "public"."enum_cards_availability_us_person_support" AS ENUM('supported', 'blocked', 'unknown');
  CREATE TYPE "public"."enum_cards_features_virtual_card" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum_cards_features_physical_card" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum_cards_features_apple_pay" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum_cards_features_google_pay" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum_cards_features_atm_withdrawals" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum_cards_features_lockup_required" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum_cards_editorial_color" AS ENUM('mint', 'blue', 'navy', 'orange', 'purple');
  CREATE TYPE "public"."enum_cards_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__cards_v_version_top_up_methods" AS ENUM('bank_transfer', 'stablecoins', 'crypto_assets', 'fiat_balance', 'card_transfer', 'other');
  CREATE TYPE "public"."enum__cards_v_version_tiers_rewards_category" AS ENUM('general_cashback', 'ai_software', 'airlines_travel', 'dining', 'groceries', 'subscriptions', 'online_shopping', 'atm', 'other');
  CREATE TYPE "public"."enum__cards_v_version_tiers_level" AS ENUM('entry', 'mid', 'premium', 'elite');
  CREATE TYPE "public"."enum__cards_v_version_tiers_network_tier" AS ENUM('Visa Classic', 'Visa Platinum', 'Visa Signature', 'Visa Infinite', 'Mastercard Standard', 'Mastercard World', 'Mastercard World Elite', 'Other', 'Unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_requires_token_lockup" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_requires_subscription" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_physical_card_material" AS ENUM('plastic', 'metal', 'virtual_only', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_metal_card_available" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_tiers_metal_card_included" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_lifecycle_status" AS ENUM('draft', 'published', 'stale', 'archived');
  CREATE TYPE "public"."enum__cards_v_version_basics_card_type" AS ENUM('debit', 'credit', 'prepaid', 'hybrid', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_basics_custody_model" AS ENUM('self_custody', 'provider_custody', 'hybrid', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_basics_funding_model" AS ENUM('stablecoin', 'crypto_balance', 'credit_line', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_availability_us_person_support" AS ENUM('supported', 'blocked', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_features_virtual_card" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_features_physical_card" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_features_apple_pay" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_features_google_pay" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_features_atm_withdrawals" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_features_lockup_required" AS ENUM('yes', 'no', 'unknown');
  CREATE TYPE "public"."enum__cards_v_version_editorial_color" AS ENUM('mint', 'blue', 'navy', 'orange', 'purple');
  CREATE TYPE "public"."enum__cards_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "users_sessions" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "created_at" timestamp(3) with time zone,
    "expires_at" timestamp(3) with time zone NOT NULL
  );

  CREATE TABLE "users" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" varchar NOT NULL,
    "role" "enum_users_role" DEFAULT 'editor' NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "email" varchar NOT NULL,
    "reset_password_token" varchar,
    "reset_password_expiration" timestamp(3) with time zone,
    "salt" varchar,
    "hash" varchar,
    "login_attempts" numeric DEFAULT 0,
    "lock_until" timestamp(3) with time zone
  );

  CREATE TABLE "cards_top_up_methods" (
    "order" integer NOT NULL,
    "parent_id" integer NOT NULL,
    "value" "enum_cards_top_up_methods",
    "id" serial PRIMARY KEY NOT NULL
  );

  CREATE TABLE "cards_tiers_rewards" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "category" "enum_cards_tiers_rewards_category",
    "cashback_percent" numeric,
    "cap_note" varchar,
    "conditions_note" varchar,
    "needs_verification" boolean DEFAULT true
  );

  CREATE TABLE "cards_tiers" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "tier_key" varchar,
    "name" varchar,
    "level" "enum_cards_tiers_level",
    "network_tier" "enum_cards_tiers_network_tier" DEFAULT 'Unknown',
    "monthly_fee" numeric,
    "issuance_fee" numeric,
    "requires_token_lockup" "enum_cards_tiers_requires_token_lockup" DEFAULT 'unknown',
    "requires_subscription" "enum_cards_tiers_requires_subscription" DEFAULT 'unknown',
    "lockup_amount_note" varchar,
    "min_balance_note" varchar,
    "physical_card_material" "enum_cards_tiers_physical_card_material" DEFAULT 'unknown',
    "metal_card_available" "enum_cards_tiers_metal_card_available" DEFAULT 'unknown',
    "metal_card_included" "enum_cards_tiers_metal_card_included" DEFAULT 'unknown',
    "metal_card_extra_issuance_fee" numeric,
    "metal_card_requirement_note" varchar,
    "metal_card_replacement_fee_note" varchar,
    "cashback_base_percent" numeric,
    "cashback_cap_note" varchar,
    "source_url" varchar,
    "last_verified" timestamp(3) with time zone,
    "confidence" numeric,
    "needs_verification" boolean DEFAULT true
  );

  CREATE TABLE "cards_editorial_additional_sources" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar,
    "url" varchar
  );

  CREATE TABLE "cards" (
    "id" serial PRIMARY KEY NOT NULL,
    "external_id" varchar,
    "name" varchar,
    "slug" varchar,
    "lifecycle_status" "enum_cards_lifecycle_status" DEFAULT 'draft',
    "positioning_tagline" varchar,
    "positioning_short_description" varchar,
    "positioning_best_for" varchar,
    "positioning_needs_verification" boolean DEFAULT true,
    "basics_issuer" varchar,
    "basics_network" varchar,
    "basics_card_type" "enum_cards_basics_card_type" DEFAULT 'unknown',
    "basics_custody_model" "enum_cards_basics_custody_model" DEFAULT 'unknown',
    "basics_funding_model" "enum_cards_basics_funding_model" DEFAULT 'unknown',
    "basics_needs_verification" boolean DEFAULT true,
    "availability_us_person_support" "enum_cards_availability_us_person_support" DEFAULT 'unknown',
    "availability_source_url" varchar,
    "availability_last_verified" timestamp(3) with time zone,
    "availability_confidence" numeric,
    "availability_needs_verification" boolean DEFAULT true,
    "top_up_notes" varchar,
    "top_up_source_url" varchar,
    "top_up_last_verified" timestamp(3) with time zone,
    "top_up_confidence" numeric,
    "top_up_needs_verification" boolean DEFAULT true,
    "compatibility_needs_verification" boolean DEFAULT true,
    "fees_monthly" varchar,
    "fees_issuance" varchar,
    "fees_annual" varchar,
    "fees_foreign_exchange" varchar,
    "fees_crypto_conversion" varchar,
    "fees_spending" varchar,
    "fees_atm" varchar,
    "fees_atm_note" varchar,
    "fees_needs_verification" boolean DEFAULT true,
    "features_virtual_card" "enum_cards_features_virtual_card" DEFAULT 'unknown',
    "features_physical_card" "enum_cards_features_physical_card" DEFAULT 'unknown',
    "features_apple_pay" "enum_cards_features_apple_pay" DEFAULT 'unknown',
    "features_google_pay" "enum_cards_features_google_pay" DEFAULT 'unknown',
    "features_atm_withdrawals" "enum_cards_features_atm_withdrawals" DEFAULT 'unknown',
    "features_lockup_required" "enum_cards_features_lockup_required" DEFAULT 'unknown',
    "features_needs_verification" boolean DEFAULT true,
    "card_rewards_summary" varchar,
    "card_rewards_rate" varchar,
    "card_rewards_token" varchar,
    "card_rewards_cap" varchar,
    "card_rewards_needs_verification" boolean DEFAULT true,
    "links_official" varchar,
    "links_referral" varchar,
    "links_fees" varchar,
    "links_eligibility" varchar,
    "links_rewards" varchar,
    "links_terms" varchar,
    "links_needs_verification" boolean DEFAULT true,
    "editorial_source_quality" varchar,
    "editorial_last_full_review" timestamp(3) with time zone,
    "editorial_needs_verification" boolean DEFAULT true,
    "editorial_critical_fields_complete" boolean,
    "editorial_featured" boolean DEFAULT false,
    "editorial_color" "enum_cards_editorial_color" DEFAULT 'blue',
    "editorial_internal_notes" varchar,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "_status" "enum_cards_status" DEFAULT 'draft'
  );

  CREATE TABLE "cards_texts" (
    "id" serial PRIMARY KEY NOT NULL,
    "order" integer NOT NULL,
    "parent_id" integer NOT NULL,
    "path" varchar NOT NULL,
    "text" varchar
  );

  CREATE TABLE "_cards_v_version_top_up_methods" (
    "order" integer NOT NULL,
    "parent_id" integer NOT NULL,
    "value" "enum__cards_v_version_top_up_methods",
    "id" serial PRIMARY KEY NOT NULL
  );

  CREATE TABLE "_cards_v_version_tiers_rewards" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "category" "enum__cards_v_version_tiers_rewards_category",
    "cashback_percent" numeric,
    "cap_note" varchar,
    "conditions_note" varchar,
    "needs_verification" boolean DEFAULT true,
    "_uuid" varchar
  );

  CREATE TABLE "_cards_v_version_tiers" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "tier_key" varchar,
    "name" varchar,
    "level" "enum__cards_v_version_tiers_level",
    "network_tier" "enum__cards_v_version_tiers_network_tier" DEFAULT 'Unknown',
    "monthly_fee" numeric,
    "issuance_fee" numeric,
    "requires_token_lockup" "enum__cards_v_version_tiers_requires_token_lockup" DEFAULT 'unknown',
    "requires_subscription" "enum__cards_v_version_tiers_requires_subscription" DEFAULT 'unknown',
    "lockup_amount_note" varchar,
    "min_balance_note" varchar,
    "physical_card_material" "enum__cards_v_version_tiers_physical_card_material" DEFAULT 'unknown',
    "metal_card_available" "enum__cards_v_version_tiers_metal_card_available" DEFAULT 'unknown',
    "metal_card_included" "enum__cards_v_version_tiers_metal_card_included" DEFAULT 'unknown',
    "metal_card_extra_issuance_fee" numeric,
    "metal_card_requirement_note" varchar,
    "metal_card_replacement_fee_note" varchar,
    "cashback_base_percent" numeric,
    "cashback_cap_note" varchar,
    "source_url" varchar,
    "last_verified" timestamp(3) with time zone,
    "confidence" numeric,
    "needs_verification" boolean DEFAULT true,
    "_uuid" varchar
  );

  CREATE TABLE "_cards_v_version_editorial_additional_sources" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "label" varchar,
    "url" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_cards_v" (
    "id" serial PRIMARY KEY NOT NULL,
    "parent_id" integer,
    "version_external_id" varchar,
    "version_name" varchar,
    "version_slug" varchar,
    "version_lifecycle_status" "enum__cards_v_version_lifecycle_status" DEFAULT 'draft',
    "version_positioning_tagline" varchar,
    "version_positioning_short_description" varchar,
    "version_positioning_best_for" varchar,
    "version_positioning_needs_verification" boolean DEFAULT true,
    "version_basics_issuer" varchar,
    "version_basics_network" varchar,
    "version_basics_card_type" "enum__cards_v_version_basics_card_type" DEFAULT 'unknown',
    "version_basics_custody_model" "enum__cards_v_version_basics_custody_model" DEFAULT 'unknown',
    "version_basics_funding_model" "enum__cards_v_version_basics_funding_model" DEFAULT 'unknown',
    "version_basics_needs_verification" boolean DEFAULT true,
    "version_availability_us_person_support" "enum__cards_v_version_availability_us_person_support" DEFAULT 'unknown',
    "version_availability_source_url" varchar,
    "version_availability_last_verified" timestamp(3) with time zone,
    "version_availability_confidence" numeric,
    "version_availability_needs_verification" boolean DEFAULT true,
    "version_top_up_notes" varchar,
    "version_top_up_source_url" varchar,
    "version_top_up_last_verified" timestamp(3) with time zone,
    "version_top_up_confidence" numeric,
    "version_top_up_needs_verification" boolean DEFAULT true,
    "version_compatibility_needs_verification" boolean DEFAULT true,
    "version_fees_monthly" varchar,
    "version_fees_issuance" varchar,
    "version_fees_annual" varchar,
    "version_fees_foreign_exchange" varchar,
    "version_fees_crypto_conversion" varchar,
    "version_fees_spending" varchar,
    "version_fees_atm" varchar,
    "version_fees_atm_note" varchar,
    "version_fees_needs_verification" boolean DEFAULT true,
    "version_features_virtual_card" "enum__cards_v_version_features_virtual_card" DEFAULT 'unknown',
    "version_features_physical_card" "enum__cards_v_version_features_physical_card" DEFAULT 'unknown',
    "version_features_apple_pay" "enum__cards_v_version_features_apple_pay" DEFAULT 'unknown',
    "version_features_google_pay" "enum__cards_v_version_features_google_pay" DEFAULT 'unknown',
    "version_features_atm_withdrawals" "enum__cards_v_version_features_atm_withdrawals" DEFAULT 'unknown',
    "version_features_lockup_required" "enum__cards_v_version_features_lockup_required" DEFAULT 'unknown',
    "version_features_needs_verification" boolean DEFAULT true,
    "version_card_rewards_summary" varchar,
    "version_card_rewards_rate" varchar,
    "version_card_rewards_token" varchar,
    "version_card_rewards_cap" varchar,
    "version_card_rewards_needs_verification" boolean DEFAULT true,
    "version_links_official" varchar,
    "version_links_referral" varchar,
    "version_links_fees" varchar,
    "version_links_eligibility" varchar,
    "version_links_rewards" varchar,
    "version_links_terms" varchar,
    "version_links_needs_verification" boolean DEFAULT true,
    "version_editorial_source_quality" varchar,
    "version_editorial_last_full_review" timestamp(3) with time zone,
    "version_editorial_needs_verification" boolean DEFAULT true,
    "version_editorial_critical_fields_complete" boolean,
    "version_editorial_featured" boolean DEFAULT false,
    "version_editorial_color" "enum__cards_v_version_editorial_color" DEFAULT 'blue',
    "version_editorial_internal_notes" varchar,
    "version_updated_at" timestamp(3) with time zone,
    "version_created_at" timestamp(3) with time zone,
    "version__status" "enum__cards_v_version_status" DEFAULT 'draft',
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "latest" boolean
  );

  CREATE TABLE "_cards_v_texts" (
    "id" serial PRIMARY KEY NOT NULL,
    "order" integer NOT NULL,
    "parent_id" integer NOT NULL,
    "path" varchar NOT NULL,
    "text" varchar
  );

  CREATE TABLE "payload_kv" (
    "id" serial PRIMARY KEY NOT NULL,
    "key" varchar NOT NULL,
    "data" jsonb NOT NULL
  );

  CREATE TABLE "payload_locked_documents" (
    "id" serial PRIMARY KEY NOT NULL,
    "global_slug" varchar,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_locked_documents_rels" (
    "id" serial PRIMARY KEY NOT NULL,
    "order" integer,
    "parent_id" integer NOT NULL,
    "path" varchar NOT NULL,
    "users_id" integer,
    "cards_id" integer
  );

  CREATE TABLE "payload_preferences" (
    "id" serial PRIMARY KEY NOT NULL,
    "key" varchar,
    "value" jsonb,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_preferences_rels" (
    "id" serial PRIMARY KEY NOT NULL,
    "order" integer,
    "parent_id" integer NOT NULL,
    "path" varchar NOT NULL,
    "users_id" integer
  );

  CREATE TABLE "payload_migrations" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" varchar,
    "batch" numeric,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cards_top_up_methods" ADD CONSTRAINT "cards_top_up_methods_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cards_tiers_rewards" ADD CONSTRAINT "cards_tiers_rewards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cards_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cards_tiers" ADD CONSTRAINT "cards_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cards_editorial_additional_sources" ADD CONSTRAINT "cards_editorial_additional_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cards_texts" ADD CONSTRAINT "cards_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cards_v_version_top_up_methods" ADD CONSTRAINT "_cards_v_version_top_up_methods_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_cards_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cards_v_version_tiers_rewards" ADD CONSTRAINT "_cards_v_version_tiers_rewards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cards_v_version_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cards_v_version_tiers" ADD CONSTRAINT "_cards_v_version_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cards_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cards_v_version_editorial_additional_sources" ADD CONSTRAINT "_cards_v_version_editorial_additional_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cards_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cards_v" ADD CONSTRAINT "_cards_v_parent_id_cards_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cards"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cards_v_texts" ADD CONSTRAINT "_cards_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_cards_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cards_fk" FOREIGN KEY ("cards_id") REFERENCES "public"."cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "cards_top_up_methods_order_idx" ON "cards_top_up_methods" USING btree ("order");
  CREATE INDEX "cards_top_up_methods_parent_idx" ON "cards_top_up_methods" USING btree ("parent_id");
  CREATE INDEX "cards_tiers_rewards_order_idx" ON "cards_tiers_rewards" USING btree ("_order");
  CREATE INDEX "cards_tiers_rewards_parent_id_idx" ON "cards_tiers_rewards" USING btree ("_parent_id");
  CREATE INDEX "cards_tiers_order_idx" ON "cards_tiers" USING btree ("_order");
  CREATE INDEX "cards_tiers_parent_id_idx" ON "cards_tiers" USING btree ("_parent_id");
  CREATE INDEX "cards_editorial_additional_sources_order_idx" ON "cards_editorial_additional_sources" USING btree ("_order");
  CREATE INDEX "cards_editorial_additional_sources_parent_id_idx" ON "cards_editorial_additional_sources" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "cards_external_id_idx" ON "cards" USING btree ("external_id");
  CREATE UNIQUE INDEX "cards_slug_idx" ON "cards" USING btree ("slug");
  CREATE INDEX "cards_updated_at_idx" ON "cards" USING btree ("updated_at");
  CREATE INDEX "cards_created_at_idx" ON "cards" USING btree ("created_at");
  CREATE INDEX "cards__status_idx" ON "cards" USING btree ("_status");
  CREATE INDEX "cards_texts_order_parent" ON "cards_texts" USING btree ("order","parent_id");
  CREATE INDEX "_cards_v_version_top_up_methods_order_idx" ON "_cards_v_version_top_up_methods" USING btree ("order");
  CREATE INDEX "_cards_v_version_top_up_methods_parent_idx" ON "_cards_v_version_top_up_methods" USING btree ("parent_id");
  CREATE INDEX "_cards_v_version_tiers_rewards_order_idx" ON "_cards_v_version_tiers_rewards" USING btree ("_order");
  CREATE INDEX "_cards_v_version_tiers_rewards_parent_id_idx" ON "_cards_v_version_tiers_rewards" USING btree ("_parent_id");
  CREATE INDEX "_cards_v_version_tiers_order_idx" ON "_cards_v_version_tiers" USING btree ("_order");
  CREATE INDEX "_cards_v_version_tiers_parent_id_idx" ON "_cards_v_version_tiers" USING btree ("_parent_id");
  CREATE INDEX "_cards_v_version_editorial_additional_sources_order_idx" ON "_cards_v_version_editorial_additional_sources" USING btree ("_order");
  CREATE INDEX "_cards_v_version_editorial_additional_sources_parent_id_idx" ON "_cards_v_version_editorial_additional_sources" USING btree ("_parent_id");
  CREATE INDEX "_cards_v_parent_idx" ON "_cards_v" USING btree ("parent_id");
  CREATE INDEX "_cards_v_version_version_external_id_idx" ON "_cards_v" USING btree ("version_external_id");
  CREATE INDEX "_cards_v_version_version_slug_idx" ON "_cards_v" USING btree ("version_slug");
  CREATE INDEX "_cards_v_version_version_updated_at_idx" ON "_cards_v" USING btree ("version_updated_at");
  CREATE INDEX "_cards_v_version_version_created_at_idx" ON "_cards_v" USING btree ("version_created_at");
  CREATE INDEX "_cards_v_version_version__status_idx" ON "_cards_v" USING btree ("version__status");
  CREATE INDEX "_cards_v_created_at_idx" ON "_cards_v" USING btree ("created_at");
  CREATE INDEX "_cards_v_updated_at_idx" ON "_cards_v" USING btree ("updated_at");
  CREATE INDEX "_cards_v_latest_idx" ON "_cards_v" USING btree ("latest");
  CREATE INDEX "_cards_v_texts_order_parent" ON "_cards_v_texts" USING btree ("order","parent_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_cards_id_idx" ON "payload_locked_documents_rels" USING btree ("cards_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "cards_top_up_methods" CASCADE;
  DROP TABLE "cards_tiers_rewards" CASCADE;
  DROP TABLE "cards_tiers" CASCADE;
  DROP TABLE "cards_editorial_additional_sources" CASCADE;
  DROP TABLE "cards" CASCADE;
  DROP TABLE "cards_texts" CASCADE;
  DROP TABLE "_cards_v_version_top_up_methods" CASCADE;
  DROP TABLE "_cards_v_version_tiers_rewards" CASCADE;
  DROP TABLE "_cards_v_version_tiers" CASCADE;
  DROP TABLE "_cards_v_version_editorial_additional_sources" CASCADE;
  DROP TABLE "_cards_v" CASCADE;
  DROP TABLE "_cards_v_texts" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_cards_top_up_methods";
  DROP TYPE "public"."enum_cards_tiers_rewards_category";
  DROP TYPE "public"."enum_cards_tiers_level";
  DROP TYPE "public"."enum_cards_tiers_network_tier";
  DROP TYPE "public"."enum_cards_tiers_requires_token_lockup";
  DROP TYPE "public"."enum_cards_tiers_requires_subscription";
  DROP TYPE "public"."enum_cards_tiers_physical_card_material";
  DROP TYPE "public"."enum_cards_tiers_metal_card_available";
  DROP TYPE "public"."enum_cards_tiers_metal_card_included";
  DROP TYPE "public"."enum_cards_lifecycle_status";
  DROP TYPE "public"."enum_cards_basics_card_type";
  DROP TYPE "public"."enum_cards_basics_custody_model";
  DROP TYPE "public"."enum_cards_basics_funding_model";
  DROP TYPE "public"."enum_cards_availability_us_person_support";
  DROP TYPE "public"."enum_cards_features_virtual_card";
  DROP TYPE "public"."enum_cards_features_physical_card";
  DROP TYPE "public"."enum_cards_features_apple_pay";
  DROP TYPE "public"."enum_cards_features_google_pay";
  DROP TYPE "public"."enum_cards_features_atm_withdrawals";
  DROP TYPE "public"."enum_cards_features_lockup_required";
  DROP TYPE "public"."enum_cards_editorial_color";
  DROP TYPE "public"."enum_cards_status";
  DROP TYPE "public"."enum__cards_v_version_top_up_methods";
  DROP TYPE "public"."enum__cards_v_version_tiers_rewards_category";
  DROP TYPE "public"."enum__cards_v_version_tiers_level";
  DROP TYPE "public"."enum__cards_v_version_tiers_network_tier";
  DROP TYPE "public"."enum__cards_v_version_tiers_requires_token_lockup";
  DROP TYPE "public"."enum__cards_v_version_tiers_requires_subscription";
  DROP TYPE "public"."enum__cards_v_version_tiers_physical_card_material";
  DROP TYPE "public"."enum__cards_v_version_tiers_metal_card_available";
  DROP TYPE "public"."enum__cards_v_version_tiers_metal_card_included";
  DROP TYPE "public"."enum__cards_v_version_lifecycle_status";
  DROP TYPE "public"."enum__cards_v_version_basics_card_type";
  DROP TYPE "public"."enum__cards_v_version_basics_custody_model";
  DROP TYPE "public"."enum__cards_v_version_basics_funding_model";
  DROP TYPE "public"."enum__cards_v_version_availability_us_person_support";
  DROP TYPE "public"."enum__cards_v_version_features_virtual_card";
  DROP TYPE "public"."enum__cards_v_version_features_physical_card";
  DROP TYPE "public"."enum__cards_v_version_features_apple_pay";
  DROP TYPE "public"."enum__cards_v_version_features_google_pay";
  DROP TYPE "public"."enum__cards_v_version_features_atm_withdrawals";
  DROP TYPE "public"."enum__cards_v_version_features_lockup_required";
  DROP TYPE "public"."enum__cards_v_version_editorial_color";
  DROP TYPE "public"."enum__cards_v_version_status";`)
}
