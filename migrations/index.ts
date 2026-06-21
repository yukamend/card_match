import * as migration_20260620_165808_initial from './20260620_165808_initial';
import * as migration_20260621_000439_lifecycle_status_active from './20260621_000439_lifecycle_status_active';

export const migrations = [
  {
    up: migration_20260620_165808_initial.up,
    down: migration_20260620_165808_initial.down,
    name: '20260620_165808_initial',
  },
  {
    up: migration_20260621_000439_lifecycle_status_active.up,
    down: migration_20260621_000439_lifecycle_status_active.down,
    name: '20260621_000439_lifecycle_status_active'
  },
];
