import { describe, expect, it } from 'vitest';
import { advanceVehicle, createFleet, DISPATCH_CENTRE, REGIONS, summarizeFleet, VEHICLE_STATUSES } from './fleet.js';

describe('createFleet', () => {
  it('is deterministic for a seed and base time', () => {
    const base = Date.parse('2026-12-11T08:00:00.000Z');
    const first = createFleet(10, 42, base);
    const second = createFleet(10, 42, base);
    expect(first).toEqual(second);
  });

  it('creates the requested number of unique vehicles', () => {
    const fleet = createFleet(400);
    expect(fleet).toHaveLength(400);
    expect(new Set(fleet.map((vehicle) => vehicle.id)).size).toBe(400);
    expect(fleet[0].id).toBe('VH-0001');
    expect(fleet[399].id).toBe('VH-0400');
  });

  it('uses known regions and statuses and sane telemetry', () => {
    const fleet = createFleet(120, 7);
    const regionNames = REGIONS.map((region) => region.name);
    for (const vehicle of fleet) {
      expect(regionNames).toContain(vehicle.region);
      expect(VEHICLE_STATUSES).toContain(vehicle.status);
      expect(vehicle.speed).toBeGreaterThanOrEqual(0);
      expect(vehicle.fuel).toBeGreaterThanOrEqual(0);
      expect(vehicle.fuel).toBeLessThanOrEqual(100);
      expect(Number.isFinite(vehicle.lat)).toBe(true);
      expect(Number.isFinite(vehicle.lng)).toBe(true);
      expect(Math.abs(vehicle.lat - DISPATCH_CENTRE.lat)).toBeLessThan(0.2);
    }
  });

  it('summarizes to the same total it received', () => {
    const fleet = createFleet(40, 3);
    const summary = summarizeFleet(fleet);
    expect(summary.total).toBe(40);
    expect(Object.values(summary.byStatus).reduce((sum, count) => sum + count, 0)).toBe(40);
    expect(Object.values(summary.byRegion).reduce((sum, count) => sum + count, 0)).toBe(40);
    expect(summary.averageSpeed).toBeGreaterThanOrEqual(0);
  });
});

describe('advanceVehicle', () => {
  it('moves an active vehicle and keeps its coordinates finite', () => {
    const vehicle = { ...createFleet(1, 1)[0], status: 'active', speed: 50, heading: 0 };
    const before = { lat: vehicle.lat, lng: vehicle.lng };
    advanceVehicle(vehicle, 2000);
    expect(vehicle.lat).not.toBe(before.lat);
    expect(Number.isFinite(vehicle.lng)).toBe(true);
    expect(vehicle.speed).toBeGreaterThanOrEqual(0);
    expect(vehicle.speed).toBeLessThanOrEqual(118);
    expect(vehicle.lastSeen).toBeTruthy();
  });
});
