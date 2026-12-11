/**
 * Deterministic fleet data for the Fleet Tracker demo.
 *
 * The fleet is generated from a seed so the API, the tests and screenshots
 * always agree on the starting state. Coordinates are clustered around a
 * dispatch centre; region names describe the quadrant of the cluster.
 */

export const DISPATCH_CENTRE = { lat: 31.5204, lng: 74.3587 };

export const REGIONS = [
  { name: 'North', latOffset: 0.062, lngOffset: 0.004 },
  { name: 'South', latOffset: -0.058, lngOffset: -0.006 },
  { name: 'East', latOffset: 0.004, lngOffset: 0.068 },
  { name: 'West', latOffset: -0.004, lngOffset: -0.064 },
  { name: 'Central', latOffset: 0.002, lngOffset: 0.002 },
];

export const VEHICLE_STATUSES = ['active', 'idle', 'maintenance', 'offline'];

const MODELS = [
  { model: 'Ford Transit', type: 'Van' },
  { model: 'Mercedes Sprinter', type: 'Van' },
  { model: 'Isuzu NPR', type: 'Truck' },
  { model: 'Volvo FH16', type: 'Truck' },
  { model: 'Toyota Hilux', type: 'Pickup' },
  { model: 'Honda CB500', type: 'Bike' },
  { model: 'BYD K8', type: 'Bus' },
  { model: 'Nissan Leaf', type: 'Car' },
  { model: 'MAN TGS', type: 'Truck' },
  { model: 'Rivian EDV', type: 'Van' },
];

const DRIVERS = [
  'A. Rahman', 'S. Malik', 'N. Iqbal', 'M. Farooq', 'H. Shah', 'Z. Ahmed',
  'R. Khan', 'T. Hussain', 'F. Siddiqui', 'K. Nawaz', 'I. Butt', 'Y. Aslam',
  'D. Qureshi', 'B. Chaudhry', 'O. Mirza', 'E. Baig',
];

const STATUS_WEIGHTS = [
  ['active', 0.62],
  ['idle', 0.18],
  ['maintenance', 0.1],
  ['offline', 0.1],
];

/** Small, fast, seedable PRNG (mulberry32). */
function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}

function weightedStatus(random) {
  const roll = random();
  let cursor = 0;
  for (const [status, weight] of STATUS_WEIGHTS) {
    cursor += weight;
    if (roll <= cursor) return status;
  }
  return 'active';
}

const round = (value, places = 6) => Number(value.toFixed(places));

/**
 * Create the demo fleet.
 * @param {number} count
 * @param {number} seed
 * @param {number} startedAt  epoch ms used for the initial lastSeen values
 * @returns {Array<object>}
 */
export function createFleet(count = 400, seed = 20261211, startedAt = Date.now()) {
  const random = createRandom(seed);

  return Array.from({ length: count }, (_, index) => {
    const region = REGIONS[index % REGIONS.length];
    const vehicleModel = pick(random, MODELS);
    const status = weightedStatus(random);
    const speed =
      status === 'active' ? round(18 + random() * 82, 1) : 0;

    return {
      id: `VH-${String(index + 1).padStart(4, '0')}`,
      plate: `FT-${String(1000 + Math.floor(random() * 8999)).padStart(4, '0')}`,
      model: vehicleModel.model,
      type: vehicleModel.type,
      driver: pick(random, DRIVERS),
      status,
      region: region.name,
      lat: round(DISPATCH_CENTRE.lat + region.latOffset + (random() - 0.5) * 0.05),
      lng: round(DISPATCH_CENTRE.lng + region.lngOffset + (random() - 0.5) * 0.05),
      heading: Math.round(random() * 359),
      speed,
      odometer: Math.round(4200 + random() * 245000),
      fuel: Math.round(18 + random() * 80),
      lastSeen: new Date(startedAt - Math.floor(random() * 6 * 60_000)).toISOString(),
    };
  });
}

/** Aggregate counters used by the dashboard and the marketing pages. */
export function summarizeFleet(fleet) {
  const byStatus = { active: 0, idle: 0, maintenance: 0, offline: 0 };
  const byRegion = Object.fromEntries(REGIONS.map((region) => [region.name, 0]));
  let speedTotal = 0;
  let moving = 0;

  for (const vehicle of fleet) {
    byStatus[vehicle.status] += 1;
    byRegion[vehicle.region] = (byRegion[vehicle.region] ?? 0) + 1;
    if (vehicle.status === 'active') {
      speedTotal += vehicle.speed;
      moving += 1;
    }
  }

  return {
    total: fleet.length,
    byStatus,
    byRegion,
    averageSpeed: moving ? Number((speedTotal / moving).toFixed(1)) : 0,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Small Markov-style status transitions. Chances are per update, not per
 * second; the fleet is balanced so no status becomes absorbing over time.
 */
const STATUS_TRANSITIONS = {
  active: [
    ['idle', 0.02],
    ['maintenance', 0.005],
  ],
  idle: [
    ['active', 0.08],
    ['maintenance', 0.02],
  ],
  maintenance: [['idle', 0.07]],
  offline: [
    ['idle', 0.02],
    ['active', 0.005],
  ],
};

function maybeTransition(vehicle) {
  const options = STATUS_TRANSITIONS[vehicle.status] ?? [];
  const roll = Math.random();
  let cursor = 0;
  for (const [next, chance] of options) {
    cursor += chance;
    if (roll < cursor) {
      vehicle.status = next;
      vehicle.speed = next === 'active' ? round(12 + Math.random() * 40, 1) : 0;
      return;
    }
  }
}

/**
 * Advance one vehicle by a tick. Mutates the vehicle in place and returns it.
 * @param {object} vehicle
 * @param {number} tickMs
 */
export function advanceVehicle(vehicle, tickMs = 2000) {
  maybeTransition(vehicle);

  if (vehicle.status === 'active') {
    const radians = (vehicle.heading * Math.PI) / 180;
    vehicle.lat = round(vehicle.lat + Math.cos(radians) * 0.00045);
    vehicle.lng = round(vehicle.lng + Math.sin(radians) * 0.00055);
    vehicle.heading = Math.round((vehicle.heading + (Math.random() - 0.5) * 22 + 360) % 360);
    vehicle.speed = round(
      Math.min(118, Math.max(0, vehicle.speed + (Math.random() - 0.5) * 9)),
      1,
    );
    vehicle.odometer += round((vehicle.speed / 3600) * (tickMs / 1000), 3);
  }

  vehicle.lastSeen = new Date().toISOString();
  return vehicle;
}
