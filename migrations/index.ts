import * as migration_20260620_165808_initial from './20260620_165808_initial';

export const migrations = [
  {
    up: migration_20260620_165808_initial.up,
    down: migration_20260620_165808_initial.down,
    name: '20260620_165808_initial'
  },
];
