import * as migration_20260620_165808_initial from './20260620_165808_initial';
import * as migration_20260621_000439_lifecycle_status_active from './20260621_000439_lifecycle_status_active';
import * as migration_20260621_153413_cashback_programs from './20260621_153413_cashback_programs';
import * as migration_20260625_024137_color_freeform_hex from './20260625_024137_color_freeform_hex';
import * as migration_20260627_233200_tier_lockup_fields from './20260627_233200_tier_lockup_fields';
import * as migration_20260628_012736 from './20260628_012736';
import * as migration_20260923_111649_payload_3_90_reset_password_requested_at from './20260923_111649_payload_3_90_reset_password_requested_at';

export const migrations = [
  {
    up: migration_20260620_165808_initial.up,
    down: migration_20260620_165808_initial.down,
    name: '20260620_165808_initial',
  },
  {
    up: migration_20260621_000439_lifecycle_status_active.up,
    down: migration_20260621_000439_lifecycle_status_active.down,
    name: '20260621_000439_lifecycle_status_active',
  },
  {
    up: migration_20260621_153413_cashback_programs.up,
    down: migration_20260621_153413_cashback_programs.down,
    name: '20260621_153413_cashback_programs',
  },
  {
    up: migration_20260625_024137_color_freeform_hex.up,
    down: migration_20260625_024137_color_freeform_hex.down,
    name: '20260625_024137_color_freeform_hex',
  },
  {
    up: migration_20260627_233200_tier_lockup_fields.up,
    down: migration_20260627_233200_tier_lockup_fields.down,
    name: '20260627_233200_tier_lockup_fields',
  },
  {
    up: migration_20260628_012736.up,
    down: migration_20260628_012736.down,
    name: '20260628_012736',
  },
  {
    up: migration_20260923_111649_payload_3_90_reset_password_requested_at.up,
    down: migration_20260923_111649_payload_3_90_reset_password_requested_at.down,
    name: '20260923_111649_payload_3_90_reset_password_requested_at'
  },
];
