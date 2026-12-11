import { Link } from 'react-router-dom';
import { useFleet } from '../hooks/useFleet.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { HOME_FAQS, REPO_URL } from '../lib/site.js';
import SignalBoard from '../components/dashboard/SignalBoard.jsx';
import Faq from '../components/ui/Faq.jsx';
import Icon from '../components/ui/Icon.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';

const STEPS = [
  {
    index: '01',
    title: 'Ingest',
    body: 'A Node API generates a 400-vehicle fleet and streams position batches over a WebSocket every two seconds. REST serves the starting snapshot.',
  },
  {
    index: '02',
    title: 'Locate',
    body: 'One store updates the map, the table and the telemetry drawer together, so a vehicle never appears in two places at once.',
  },
  {
    index: '03',
    title: 'Act',
    body: 'Filter by status or region, search a plate or driver, open a vehicle, and keep the exact view in the URL for the next person.',
  },
];

const CAPABILITIES = [
  {
    index: '01',
    title: 'Live map',
    body: 'Circle markers coloured by status, a focused vehicle, and a map that keeps its position while the fleet moves underneath it.',
  },
  {
    index: '02',
    title: 'Fleet table',
    body: 'Every vehicle with status, region, speed and a direct route into its detail drawer. Paginated, sortable and readable without hover.',
  },
  {
    index: '03',
    title: 'Telemetry drawer',
    body: 'A native dialog with plate, driver, model, odometer, fuel, last seen and a live speed history sparkline.',
  },
  {
    index: '04',
    title: 'URL state',
    body: 'Search, status, region, sort, page and the open vehicle all live in the query string. Reload and the same picture returns.',
  },
];

const INDUSTRIES = [
  { name: 'Logistics & delivery', body: 'Know which vans are moving, which are stuck and which need a bay.' },
  { name: 'Field service', body: 'Match the nearest technician to the next job without calling the depot.' },
  { name: 'Public transit', body: 'Watch a whole network at a glance and drill into a single unit.' },
  { name: 'Rental & shared mobility', body: 'Spot idle assets, offline units and vehicles due for service.' },
  { name: 'Construction & heavy equipment', body: 'Keep slow-moving assets visible across scattered sites.' },
];

export default function Home() {
  usePageMeta({
    title: 'Free open-source fleet tracking dashboard',
    description:
      'A free, open-source live fleet tracking dashboard with a vehicle map, searchable fleet table and telemetry drawer. Built with React, Leaflet, Node and WebSocket. Download it and make it yours.',
    path: '/',
  });

  const { vehicles, status, connection, lastUpdate } = useFleet();

  return (
    <>
      <section className="home-hero grid-field">
        <div className="container home-hero__grid">
          <div>
            <h1>Every vehicle, one clear signal.</h1>
            <p className="home-hero__lead">
              Fleet Tracker turns a live stream of positions into a map, a table and a
              decision you can act on. This demo moves 400 simulated vehicles across five
              regions every two seconds.
            </p>
            <div className="home-hero__actions">
              <Link to="/dashboard" className="btn btn--signal">
                Open the live console
                <Icon name="arrow" />
              </Link>
              <Link to="/platform" className="btn btn--ghost">
                See the platform
              </Link>
            </div>
            <p className="home-hero__note">
              <span className="beacon-dot" aria-hidden="true" />
              LIVE DEMO · NO SIGNUP · SIMULATED FLEET
            </p>
          </div>

          <div className="home-hero__board">
            <SignalBoard
              vehicles={vehicles}
              connection={connection}
              lastUpdate={lastUpdate}
              loading={status === 'loading'}
            />
          </div>
        </div>
      </section>

      <div className="ticker" aria-label="Demo fleet facts">
        <div className="container ticker__inner">
          <span className="ticker__item">
            <strong>400</strong> vehicles
          </span>
          <span className="ticker__item">
            <strong>05</strong> regions
          </span>
          <span className="ticker__item">
            <strong>2s</strong> refresh
          </span>
          <span className="ticker__item">
            <strong>WS</strong> live feed
          </span>
          <span className="ticker__item">
            <strong>AA</strong> contrast target
          </span>
          <span className="ticker__item">
            <strong>100%</strong> keyboard reachable
          </span>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <SectionHead
            title="From first ping to final decision."
            lead="Three steps, one picture. The console is designed around the moment a dispatcher needs an answer, not around the number of widgets it can display."
          />
          <ol className="step-list">
            {STEPS.map((step) => (
              <li className="step" key={step.index}>
                <span className="step__index mono">{step.index}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section band-paper">
        <div className="container">
          <SectionHead
            title="The console is the product."
            lead="Four surfaces, one shared state. Each one earns its place by answering a different question about the same fleet."
          />
          <div className="ledger">
            {CAPABILITIES.map((item) => (
              <div className="ledger__row" key={item.index}>
                <span className="ledger__index mono">{item.index}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
          <p className="section-link">
            <Link to="/dashboard" className="text-link">
              Open the console
              <Icon name="arrow" />
            </Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            title="Built for the people who move things."
            lead="The same questions show up in every operation: what is moving, what is stuck, and what needs attention first?"
          />
          <ol className="industry-index">
            {INDUSTRIES.map((industry, index) => (
              <li key={industry.name}>
                <Link to="/solutions" className="industry-index__link">
                  <span className="industry-index__number mono">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3>{industry.name}</h3>
                  <p>{industry.body}</p>
                  <Icon name="arrow" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="map-band" aria-labelledby="map-band-title">
        <svg
          className="map-band__art"
          viewBox="0 0 1200 620"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          focusable="false"
        >
          <g className="map-band__grid">
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={i * 100} y1="0" x2={i * 100} y2="620" />
            ))}
            {Array.from({ length: 7 }, (_, i) => (
              <line key={`h${i}`} x1="0" y1={i * 100} x2="1200" y2={i * 100} />
            ))}
          </g>
          <g>
            <ellipse className="map-band__contour" cx="940" cy="160" rx="260" ry="120" />
            <ellipse className="map-band__contour" cx="940" cy="160" rx="195" ry="88" />
            <ellipse className="map-band__contour" cx="940" cy="160" rx="130" ry="56" />
            <ellipse className="map-band__contour" cx="210" cy="520" rx="230" ry="100" />
            <ellipse className="map-band__contour" cx="210" cy="520" rx="155" ry="66" />
          </g>
          <path
            className="map-band__route"
            d="M-20 430 C 160 380, 220 240, 420 270 S 720 140, 900 150 S 1080 90, 1220 20"
          />
          <circle cx="420" cy="270" r="4" fill="var(--signal)" />
          <circle cx="900" cy="150" r="4" fill="var(--beacon)" />
        </svg>
        <div className="container map-band__content">
          <h2 id="map-band-title">The map is the meeting point.</h2>
          <p>
            A dispatcher, a driver and an engineer should be able to look at the same
            screen and agree on what is happening. The map anchors the fleet; the table
            and drawer give it precision.
          </p>
          <div className="home-hero__actions">
            <Link to="/dashboard" className="btn btn--signal">
              Watch the fleet move
              <Icon name="arrow" />
            </Link>
            <Link to="/docs" className="btn btn--ghost">
              Read the API docs
            </Link>
          </div>
          <div className="map-band__meta">
            <span>DISPATCH CENTRE 31.5204 N / 74.3587 E</span>
            <span>400 UNITS · 5 REGIONS</span>
            <span>WEBSOCKET /POSITIONS</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            title="Questions from the dispatch desk."
            lead="What the demo actually does, and what it deliberately does not."
          />
          <Faq items={HOME_FAQS} />
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <h2>Put the whole fleet on one screen.</h2>
            <p>
              Free and open source. Open the console, move a filter, follow a single
              vehicle, then download the code and make it yours.
            </p>
          </div>
          <div className="home-hero__actions">
            <Link to="/dashboard" className="btn btn--ink">
              Open live console
              <Icon name="arrow" />
            </Link>
            <a
              href={REPO_URL}
              className="btn btn--outline"
              target="_blank"
              rel="noreferrer noopener"
            >
              <Icon name="download" />
              Download source
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
