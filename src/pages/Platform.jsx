import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta.js';
import Icon from '../components/ui/Icon.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import CodeBlock from '../components/ui/CodeBlock.jsx';

const SURFACES = [
  {
    icon: 'pin',
    title: 'Live map',
    body: 'Leaflet circle markers coloured by status, focused on the vehicle you opened, with a dark basemap and a legend that does not depend on colour alone.',
  },
  {
    icon: 'layers',
    title: 'Fleet table',
    body: 'A semantic table with status, region, speed and a details action per row. Search, filter, sort and paginate without losing the URL state.',
  },
  {
    icon: 'gauge',
    title: 'Telemetry drawer',
    body: 'A native dialog with a focus trap for free: plate, driver, model, odometer, fuel, last seen and a speed-history sparkline.',
  },
  {
    icon: 'signal',
    title: 'Live connection',
    body: 'A WebSocket feed with exponential backoff, a visible connection chip and an offline state. Updates merge by ID instead of refetching the fleet.',
  },
];

const PRINCIPLES = [
  ['Legibility over decoration', 'Every surface answers a fleet question. If a widget does not change a decision, it leaves.'],
  ['One state, many views', 'Map, table and drawer read the same fleet store. No duplicate sources of truth.'],
  ['Access is a feature', 'Keyboard paths, visible focus, semantic table markup and reduced-motion support ship with the product.'],
  ['Honest by default', 'The demo says it is a demo. Simulated data is labelled, and no customer claims are invented.'],
];

const ARCHITECTURE = `BROWSER
  React 19 console
  ├── Fleet map        Leaflet + CARTO dark tiles
  ├── Fleet table      filter · sort · paginate
  └── Telemetry drawer native <dialog>

        │  GET /api/vehicles        snapshot
        │  WS  /positions           position batches
        ▼

NODE API
  Express 5
  ├── REST   /api/vehicles · /api/fleet/summary · /api/regions
  ├── WS     /positions · heartbeat · 2s tick
  └── Fleet  in-memory · seeded · 400 vehicles`;

export default function Platform() {
  usePageMeta({
    title: 'Platform',
    description:
      'The Fleet Tracker platform: a live map, a fleet table, a telemetry drawer and a WebSocket feed sharing one state.',
    path: '/platform',
  });

  return (
    <>
      <PageHero
        crumb="Platform"
        title="Built for the moment the map changes."
        lead="Fleet visibility is not a chart. It is a set of linked surfaces that must agree with each other while the data keeps moving. Fleet Tracker keeps the map, the table and the drawer on one state."
        meta={[
          { label: 'STACK', value: 'React 19 · Node' },
          { label: 'FEED', value: 'WebSocket' },
          { label: 'MAP', value: 'Leaflet' },
        ]}
      />

      <section className="section">
        <div className="container">
          <SectionHead
            title="Four surfaces, one shared state."
            lead="Each surface answers a different question about the same fleet. Open a vehicle in the table and the map follows it."
          />
          <div className="feature-grid">
            {SURFACES.map((surface) => (
              <article className="feature-block" key={surface.title}>
                <span className="feature-block__icon">
                  <Icon name={surface.icon} />
                </span>
                <h3>{surface.title}</h3>
                <p>{surface.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section band-paper">
        <div className="container">
          <SectionHead
            title="The console has opinions."
            lead="Four principles shaped every layout decision, from the number of columns in the table to the size of the status dot."
          />
          <div className="ledger">
            {PRINCIPLES.map(([title, body], index) => (
              <div className="ledger__row" key={title}>
                <span className="ledger__index mono">{String(index + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            title="Small stack, clear seams."
            lead="The API owns the fleet. The browser owns the picture. The wire between them is a snapshot plus a stream."
          />
          <div className="split">
            <div className="split__text">
              <p className="measure text-muted">
                The server generates a seeded fleet, serves it over REST and advances it
                on a two-second tick. The client fetches once, then merges each position
                batch by vehicle ID. Reconnects use exponential backoff, and a heartbeat
                retires dead sockets.
              </p>
              <ul className="stack-list" aria-label="Technologies used">
                {['React 19', 'React Router', 'Vite', 'Leaflet', 'Node.js', 'Express 5', 'ws', 'IBM Plex Mono'].map(
                  (item) => (
                    <li key={item}>{item}</li>
                  ),
                )}
              </ul>
            </div>
            <div className="split__object">
              <CodeBlock label="Architecture" code={ARCHITECTURE} />
            </div>
          </div>
        </div>
      </section>

      <section className="section band-paper">
        <div className="container">
          <div className="callout">
            <Icon name="shield" className="icon--lg" />
            <p>
              <strong>What this demo is not:</strong> there is no authentication, no
              database and no real vehicle hardware. The fleet is simulated in memory and
              resets when the API restarts. The UI and the API contract are real.
            </p>
          </div>
          <p className="section-link">
            <Link to="/docs" className="text-link">
              Read the API documentation
              <Icon name="arrow" />
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
