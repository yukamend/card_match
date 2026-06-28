import * as migration_20260620_165808_initial from './20260620_165808_initial';
import * as migration_20260621_000439_lifecycle_status_active from './20260621_000439_lifecycle_status_active';
import * as migration_20260621_153413_cashback_programs from './20260621_153413_cashback_programs';
import * as migration_20260628_012736 from './20260628_012736';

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
    up: migration_20260628_012736.up,
    down: migration_20260628_012736.down,
    name: '20260628_012736'
  },
];
