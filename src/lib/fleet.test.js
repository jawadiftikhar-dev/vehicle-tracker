import { describe, expect, it } from 'vitest';
import {
  filterVehicles,
  formatRelativeTime,
  mergeVehicleUpdates,
  paginate,
  sortVehicles,
  summarizeFleet,
} from './fleet.js';

const FLEET = [
  {
    id: 'VH-0001',
    plate: 'FT-1001',
    driver: 'A. Rahman',
    model: 'Ford Transit',
    status: 'active',
    region: 'North',
    speed: 42,
  },
  {
    id: 'VH-0002',
    plate: 'FT-2002',
    driver: 'S. Malik',
    model: 'Volvo FH16',
    status: 'idle',
    region: 'South',
    speed: 0,
  },
  {
    id: 'VH-0003',
    plate: 'FT-3003',
    driver: 'N. Iqbal',
    model: 'Toyota Hilux',
    status: 'active',
    region: 'North',
    speed: 88,
  },
];

describe('filterVehicles', () => {
  it('matches a case-insensitive query across plate, driver and model', () => {
    expect(filterVehicles(FLEET, { query: 'volvo' })).toHaveLength(1);
    expect(filterVehicles(FLEET, { query: 's. malik' })[0].id).toBe('VH-0002');
    expect(filterVehicles(FLEET, { query: 'ft-3003' })[0].id).toBe('VH-0003');
  });

  it('combines status and region filters', () => {
    const result = filterVehicles(FLEET, { status: 'active', region: 'North' });
    expect(result.map((vehicle) => vehicle.id)).toEqual(['VH-0001', 'VH-0003']);
  });

  it('returns the whole list when filters are empty', () => {
    expect(filterVehicles(FLEET)).toHaveLength(3);
  });
});

describe('sortVehicles', () => {
  it('sorts by speed without mutating the source array', () => {
    const sorted = sortVehicles(FLEET, 'speed-desc');
    expect(sorted.map((vehicle) => vehicle.speed)).toEqual([88, 42, 0]);
    expect(FLEET[0].id).toBe('VH-0001');
  });

  it('sorts by ID by default', () => {
    const shuffled = [FLEET[2], FLEET[0], FLEET[1]];
    expect(sortVehicles(shuffled).map((vehicle) => vehicle.id)).toEqual([
      'VH-0001',
      'VH-0002',
      'VH-0003',
    ]);
  });
});

describe('paginate', () => {
  it('splits into pages and clamps out-of-range pages', () => {
    expect(paginate(FLEET, 2, 2).items).toHaveLength(1);
    expect(paginate(FLEET, 99, 2).page).toBe(2);
    expect(paginate(FLEET, 0, 2).page).toBe(1);
    expect(paginate([], 3, 2).pageCount).toBe(1);
  });
});

describe('mergeVehicleUpdates', () => {
  it('updates by ID while preserving the original order', () => {
    const merged = mergeVehicleUpdates(FLEET, [
      { ...FLEET[1], speed: 21, status: 'active' },
    ]);
    expect(merged.map((vehicle) => vehicle.id)).toEqual(['VH-0001', 'VH-0002', 'VH-0003']);
    expect(merged[1].speed).toBe(21);
  });

  it('returns the same array when there is nothing to merge', () => {
    expect(mergeVehicleUpdates(FLEET, [])).toBe(FLEET);
  });
});

describe('summarizeFleet', () => {
  it('counts statuses and averages only moving vehicles', () => {
    const summary = summarizeFleet(FLEET);
    expect(summary.total).toBe(3);
    expect(summary.byStatus.active).toBe(2);
    expect(summary.byStatus.idle).toBe(1);
    expect(summary.averageSpeed).toBe(65);
    expect(summary.byRegion.North).toBe(2);
  });
});

describe('formatRelativeTime', () => {
  it('describes recent timestamps', () => {
    const now = Date.parse('2026-12-11T10:00:00.000Z');
    expect(formatRelativeTime('2026-12-11T09:59:58.000Z', now)).toBe('just now');
    expect(formatRelativeTime('2026-12-11T09:59:20.000Z', now)).toBe('40s ago');
    expect(formatRelativeTime('2026-12-11T09:55:00.000Z', now)).toBe('5m ago');
    expect(formatRelativeTime(null, now)).toBe('unknown');
  });
});
