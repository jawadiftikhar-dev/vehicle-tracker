export const STATUS_META = {
  active: { label: 'Active' },
  idle: { label: 'Idle' },
  maintenance: { label: 'Maintenance' },
  offline: { label: 'Offline' },
};

export const STATUS_OPTIONS = ['all', 'active', 'idle', 'maintenance', 'offline'];

export const REGION_OPTIONS = ['all', 'North', 'South', 'East', 'West', 'Central'];

export const SORT_OPTIONS = [
  { value: 'id', label: 'Vehicle ID' },
  { value: 'speed-desc', label: 'Fastest first' },
  { value: 'speed-asc', label: 'Slowest first' },
  { value: 'status', label: 'Status' },
  { value: 'region', label: 'Region' },
];

const normalise = (value) => String(value ?? '').toLowerCase();

/**
 * Filter the fleet by free text, status and region.
 * @param {Array<object>} vehicles
 * @param {{query?: string, status?: string, region?: string}} filters
 */
export function filterVehicles(vehicles, { query = '', status = 'all', region = 'all' } = {}) {
  const needle = normalise(query).trim();
  return vehicles.filter((vehicle) => {
    if (status !== 'all' && vehicle.status !== status) return false;
    if (region !== 'all' && vehicle.region !== region) return false;
    if (!needle) return true;
    return [vehicle.id, vehicle.plate, vehicle.driver, vehicle.model, vehicle.region, vehicle.status]
      .some((field) => normalise(field).includes(needle));
  });
}

/** Sort a copy of the fleet. The ID sort is stable and numeric. */
export function sortVehicles(vehicles, sort = 'id') {
  const copy = [...vehicles];
  switch (sort) {
    case 'speed-desc':
      return copy.sort((a, b) => b.speed - a.speed);
    case 'speed-asc':
      return copy.sort((a, b) => a.speed - b.speed);
    case 'status':
      return copy.sort((a, b) => a.status.localeCompare(b.status) || a.id.localeCompare(b.id));
    case 'region':
      return copy.sort((a, b) => a.region.localeCompare(b.region) || a.id.localeCompare(b.id));
    default:
      return copy.sort((a, b) => a.id.localeCompare(b.id));
  }
}

/** One-based pagination that always returns a valid page. */
export function paginate(items, page = 1, pageSize = 12) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    pageCount,
    total: items.length,
  };
}

/** Aggregate the fleet the same way the API summary endpoint does. */
export function summarizeFleet(vehicles) {
  const byStatus = { active: 0, idle: 0, maintenance: 0, offline: 0 };
  const byRegion = { North: 0, South: 0, East: 0, West: 0, Central: 0 };
  let speedTotal = 0;
  let moving = 0;

  for (const vehicle of vehicles) {
    byStatus[vehicle.status] = (byStatus[vehicle.status] ?? 0) + 1;
    byRegion[vehicle.region] = (byRegion[vehicle.region] ?? 0) + 1;
    if (vehicle.status === 'active') {
      speedTotal += vehicle.speed;
      moving += 1;
    }
  }

  return {
    total: vehicles.length,
    byStatus,
    byRegion,
    averageSpeed: moving ? Number((speedTotal / moving).toFixed(1)) : 0,
  };
}

/** Merge WebSocket updates into the fleet array while keeping its order. */
export function mergeVehicleUpdates(vehicles, updates) {
  if (!Array.isArray(updates) || updates.length === 0) return vehicles;
  const byId = new Map(updates.map((vehicle) => [vehicle.id, vehicle]));
  return vehicles.map((vehicle) => byId.get(vehicle.id) ?? vehicle);
}

export function formatSpeed(speed) {
  return `${Number(speed).toFixed(0)} km/h`;
}

export function formatClock(iso) {
  if (!iso) return '—';
  const date = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toISOString().slice(11, 19);
}

export function formatRelativeTime(iso, now = Date.now()) {
  if (!iso) return 'unknown';
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return `${hours}h ago`;
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en').format(value);
}
