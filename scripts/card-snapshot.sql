-- One-call read + verify for the card-verified-fill workflow.
-- Replaces the half-dozen ad-hoc psql queries (select *, -x dumps) with a single
-- scoped snapshot. Run it BEFORE authoring (to grab leads + child-row ids to
-- reuse) and AFTER applying the draft (to verify the version row + leak check).
--
-- Usage: psql card_match -v slug=avici -f scripts/card-snapshot.sql
\set ON_ERROR_STOP on

\echo '=== scalar leads (existing values you may override) ==='
SELECT id, name, _status, lifecycle_status,
       basics_card_type, basics_funding_model, basics_custody_model,
       availability_us_person_support, fees_monthly, card_rewards_rate,
       editorial_source_quality, editorial_last_full_review
FROM cards WHERE slug = :'slug' \gx

\echo '=== child-row ids to REUSE (tiers + editorial sources) ==='
SELECT 'tier' AS kind, id, tier_key AS label
  FROM cards_tiers
 WHERE _parent_id = (SELECT id FROM cards WHERE slug = :'slug')
UNION ALL
SELECT 'source', id, label
  FROM cards_editorial_additional_sources
 WHERE _parent_id = (SELECT id FROM cards WHERE slug = :'slug');

\echo '=== top-up methods ==='
SELECT "order", value FROM cards_top_up_methods
 WHERE parent_id = (SELECT id FROM cards WHERE slug = :'slug') ORDER BY "order";

\echo '=== public text paths (counts) ==='
SELECT path, count(*) FROM cards_texts
 WHERE parent_id = (SELECT id FROM cards WHERE slug = :'slug')
 GROUP BY path ORDER BY path;

-- --------- post-apply verification (latest draft version row) ----------
\echo '=== latest version row (after apply = enriched; before = old) ==='
SELECT id AS vid, version__status, latest,
       version_basics_card_type, version_basics_funding_model,
       version_availability_us_person_support, version_fees_monthly,
       version_editorial_source_quality
FROM _cards_v
WHERE parent_id = (SELECT id FROM cards WHERE slug = :'slug') AND latest = true \gx

\echo '=== version tiers ==='
SELECT tier_key, name, level, network_tier, monthly_fee, issuance_fee
FROM _cards_v_version_tiers
WHERE _parent_id = (SELECT id FROM _cards_v
                     WHERE parent_id = (SELECT id FROM cards WHERE slug = :'slug') AND latest = true)
ORDER BY _order;

\echo '=== internalNotes leak check (MUST be 0) ==='
SELECT count(*) AS internal_leak
FROM _cards_v_texts
WHERE parent_id = (SELECT id FROM _cards_v
                    WHERE parent_id = (SELECT id FROM cards WHERE slug = :'slug') AND latest = true)
  AND (text ILIKE '%VERIFIED-FILL%' OR text ILIKE '%admin-only%' OR path ILIKE '%internal%');

\echo '=== public published+active count (baseline; must not change) ==='
SELECT count(*) AS public_active FROM cards WHERE _status = 'published' AND lifecycle_status = 'active';
