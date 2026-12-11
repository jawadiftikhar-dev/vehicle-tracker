import { usePageMeta } from '../hooks/usePageMeta.js';
import CodeBlock from '../components/ui/CodeBlock.jsx';
import PageHero from '../components/ui/PageHero.jsx';

const CURL = `# The default API origin in development
curl http://localhost:4000/api/vehicles

# Server-side filters are optional
curl "http://localhost:4000/api/vehicles?status=active&region=North"

# Aggregated counters
curl http://localhost:4000/api/fleet/summary`;

const QUICK_START = `npm install
npm run dev

# UI   http://localhost:5173
# API  http://localhost:4000/api/health
# WS   ws://localhost:4000/positions`;

const REST_SAMPLE = `const response = await fetch('/api/fleet/summary');
if (!response.ok) throw new Error(response.status);
const summary = await response.json();

// {
//   total: 400,
//   byStatus: { active, idle, maintenance, offline },
//   byRegion: { North, South, East, West, Central },
//   averageSpeed: 58.4,
//   updatedAt: "2026-12-11T09:14:22.000Z"
// }`;

const SOCKET_SAMPLE = `const socket = new WebSocket('ws://localhost:4000/positions');

socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);

  if (message.type === 'hello') {
    console.log(message.fleetSize);   // 400
    console.log(message.cadenceMs);   // 2000
  }

  if (message.type === 'positions') {
    for (const vehicle of message.vehicles) {
      console.log(vehicle.id, vehicle.lat, vehicle.lng, vehicle.speed);
    }
  }
});`;

const CONTACT_SAMPLE = `await fetch('/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Sam Carter',
    email: 'sam@example.com',
    company: 'Northline Freight',
    topic: 'platform',
    message: 'We run 80 vans across two depots.',
  }),
});

// 201 { ok: true, topic, receivedAt }
// 422 { ok: false, errors: { email: 'Enter a valid email address.' } }`;

const FIELDS = [
  ['id', 'string', 'Stable vehicle identifier, e.g. VH-0047.'],
  ['plate', 'string', 'Display plate, e.g. FT-4821.'],
  ['model', 'string', 'Vehicle make and model.'],
  ['type', 'string', 'Van, Truck, Car, Bus, Bike or Pickup.'],
  ['driver', 'string', 'Assigned driver display name.'],
  ['status', 'string', 'active · idle · maintenance · offline.'],
  ['region', 'string', 'North, South, East, West or Central.'],
  ['lat / lng', 'number', 'WGS84 coordinates, 6 decimal places.'],
  ['heading', 'number', 'Bearing in degrees, 0–359.'],
  ['speed', 'number', 'Current speed in km/h.'],
  ['odometer', 'number', 'Kilometres travelled in the demo.'],
  ['fuel', 'number', 'Fuel level percentage, 0–100.'],
  ['lastSeen', 'ISO string', 'Time of the last position update.'],
];

export default function Docs() {
  usePageMeta({
    title: 'Developer docs',
    description:
      'Fleet Tracker API documentation: REST endpoints, the WebSocket position feed, the vehicle data model and error shapes.',
    path: '/docs',
  });

  return (
    <>
      <PageHero
        crumb="Docs"
        title="The fleet, as an API."
        lead="A REST snapshot, a WebSocket stream and one flat vehicle shape. Everything the console does, you can do from a terminal or your own client."
        meta={[
          { label: 'VERSION', value: 'v1 demo' },
          { label: 'TRANSPORT', value: 'HTTP + WS' },
          { label: 'FORMAT', value: 'JSON' },
        ]}
      />

      <div className="container docs-layout">
        <aside className="docs-sidebar">
          <p className="docs-sidebar__title">Contents</p>
          <nav aria-label="Documentation sections">
            <a href="#overview">Overview</a>
            <a href="#quick-start">Quick start</a>
            <a href="#rest">REST API</a>
            <a href="#socket">WebSocket</a>
            <a href="#data-model">Data model</a>
            <a href="#errors">Errors</a>
          </nav>
        </aside>

        <div className="docs-content">
          <section className="docs-section" id="overview">
            <h2>Overview</h2>
            <div className="prose">
              <p>
                The demo API runs on <code>localhost:4000</code> in development and on the
                same origin as the console in production. All responses are JSON. There is
                no authentication in the demo; a production deployment would put the API
                behind the same session as the console.
              </p>
              <p>
                The fleet lives in memory: 400 seeded vehicles across five regions. Every
                two seconds the server advances a batch and broadcasts it over
                <code>/positions</code>. Restart the server and the fleet returns to its
                seeded starting state.
              </p>
            </div>
          </section>

          <section className="docs-section" id="quick-start">
            <h2>Quick start</h2>
            <div className="prose">
              <p>Run the API and the Vite dev server from the project root:</p>
            </div>
            <CodeBlock label="Terminal" code={QUICK_START} />
          </section>

          <section className="docs-section" id="rest">
            <h2>REST API</h2>
            <div className="endpoint-list">
              <div className="endpoint">
                <span className="method method--get">GET</span>
                <span className="endpoint__path">/api/vehicles</span>
                <span className="endpoint__desc">
                  Full fleet array. Optional <code>?status=</code> and <code>?region=</code>{' '}
                  filters.
                </span>
              </div>
              <div className="endpoint">
                <span className="method method--get">GET</span>
                <span className="endpoint__path">/api/vehicles/:id</span>
                <span className="endpoint__desc">One vehicle or a 404 error object.</span>
              </div>
              <div className="endpoint">
                <span className="method method--get">GET</span>
                <span className="endpoint__path">/api/fleet/summary</span>
                <span className="endpoint__desc">
                  Totals by status and region, plus the average speed of active vehicles.
                </span>
              </div>
              <div className="endpoint">
                <span className="method method--get">GET</span>
                <span className="endpoint__path">/api/regions</span>
                <span className="endpoint__desc">Array of the five demo region names.</span>
              </div>
              <div className="endpoint">
                <span className="method method--get">GET</span>
                <span className="endpoint__path">/api/health</span>
                <span className="endpoint__desc">
                  Liveness, fleet size, tick cadence and process uptime.
                </span>
              </div>
              <div className="endpoint">
                <span className="method method--post">POST</span>
                <span className="endpoint__path">/api/contact</span>
                <span className="endpoint__desc">
                  Validates a contact message. It is acknowledged, not stored.
                </span>
              </div>
            </div>

            <h3>Requests</h3>
            <CodeBlock label="Shell" code={CURL} />
            <CodeBlock label="JavaScript" code={REST_SAMPLE} />
          </section>

          <section className="docs-section" id="socket">
            <h2>WebSocket feed</h2>
            <div className="prose">
              <p>
                Connect to <code>/positions</code> on the API origin. The first frame is a
                <code>hello</code> with the fleet size and cadence. After that, each frame
                is a <code>positions</code> batch:
              </p>
            </div>
            <CodeBlock label="Browser" code={SOCKET_SAMPLE} />
            <div className="prose">
              <h3>Message shapes</h3>
              <ul>
                <li>
                  <code>{'{ type: "hello", fleetSize, cadenceMs, at }'}</code>
                </li>
                <li>
                  <code>{'{ type: "positions", at, vehicles: Vehicle[] }'}</code>
                </li>
              </ul>
              <p>
                Clients should treat unknown message types as no-ops, reconnect with
                backoff, and merge vehicles by <code>id</code> rather than replacing the
                whole list.
              </p>
            </div>
            <h3>Contact endpoint</h3>
            <CodeBlock label="JavaScript" code={CONTACT_SAMPLE} />
          </section>

          <section className="docs-section" id="data-model">
            <h2>Vehicle data model</h2>
            <div className="table-wrap">
              <table className="data-table">
                <caption className="visually-hidden">Vehicle object fields</caption>
                <thead>
                  <tr>
                    <th scope="col">Field</th>
                    <th scope="col">Type</th>
                    <th scope="col">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {FIELDS.map(([field, type, notes]) => (
                    <tr key={field}>
                      <td className="mono">{field}</td>
                      <td className="mono">{type}</td>
                      <td>{notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="docs-section" id="errors">
            <h2>Errors</h2>
            <div className="prose">
              <p>
                Errors use a consistent shape: <code>{'{ error: "Not found" }'}</code> for
                missing resources, and{' '}
                <code>{'{ ok: false, errors: { field: message } }'}</code> with a 422 for
                invalid form submissions. The WebSocket closes silently from the client’s
                point of view; the console shows a reconnecting state and retries.
              </p>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
