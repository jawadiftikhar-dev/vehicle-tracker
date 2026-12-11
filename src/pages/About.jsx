import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta.js';
import Icon from '../components/ui/Icon.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';

const PRINCIPLES = [
  {
    index: '01',
    title: 'Legibility over decoration',
    body: 'A dispatch screen is read under pressure. Hierarchy, contrast and plain labels beat ornament every time.',
  },
  {
    index: '02',
    title: 'Live means live',
    body: 'The demo uses a real WebSocket feed and a real map, not a looping video of a product. If the connection drops, the interface says so.',
  },
  {
    index: '03',
    title: 'Access is a feature',
    body: 'Keyboard paths, visible focus, semantic tables and reduced-motion support are part of the build, not a later audit.',
  },
];

export default function About() {
  usePageMeta({
    title: 'Company',
    description:
      'About Fleet Tracker: a small live fleet console built around legibility, honest demo data and accessible interfaces.',
    path: '/about',
  });

  return (
    <>
      <PageHero
        crumb="Company"
        title="A small console with a long view."
        lead="Fleet Tracker is a demo product built to answer one question well: can a moving fleet be made legible without turning the screen into a spreadsheet?"
        meta={[
          { label: 'TYPE', value: 'Demo project' },
          { label: 'CONSOLE', value: '400 vehicles' },
          { label: 'DATA', value: 'Simulated' },
        ]}
      />

      <section className="section">
        <div className="container split">
          <div className="split__text">
            <p className="manifesto">
              Most fleet tools show you <strong>more</strong>. The useful ones show you{' '}
              <strong>enough</strong>.
            </p>
          </div>
          <div className="split__object">
            <div className="prose">
              <p>
                The console began as a question about attention: when 400 vehicles are
                moving, what should a dispatcher see first? The answer was not another
                chart. It was a map that holds its shape, a table that can be narrowed,
                and a drawer that gives one vehicle the whole stage.
              </p>
              <p>
                This site is a working demo. The fleet is generated on the server, moves
                over a WebSocket and resets on restart. There are no customers, no
                testimonials and no invented uptime numbers on these pages, because the
                honest version of the product is more interesting than the padded one.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section band-paper">
        <div className="container">
          <SectionHead
            title="Three principles, no slogans."
            lead="They are simple enough to apply and specific enough to disagree with."
          />
          <div className="principle-grid">
            {PRINCIPLES.map((principle) => (
              <article className="principle" key={principle.index}>
                <span className="principle__index mono">{principle.index}</span>
                <h3>{principle.title}</h3>
                <p>{principle.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            title="How the demo is put together."
            lead="A Vite React app, a Node API with an in-memory fleet, and a WebSocket between them."
          />
          <div className="split">
            <div className="split__text">
              <ul className="stack-list" aria-label="Demo characteristics">
                <li>400 seeded vehicles</li>
                <li>5 regions</li>
                <li>2s position batches</li>
                <li>REST snapshot</li>
                <li>WS live feed</li>
                <li>In-memory only</li>
              </ul>
              <p className="measure text-muted">
                Nothing is persisted. Contact messages are validated and acknowledged,
                then discarded. The map requests tiles from CARTO and OpenStreetMap, the
                only third-party requests the site makes.
              </p>
            </div>
            <div className="split__object">
              <div className="callout">
                <Icon name="code" className="icon--lg" />
                <p>
                  <strong>Read the source.</strong> The API contract, the console and the
                  tests live in one repository.{' '}
                  <a
                    href="https://github.com/jawadiftikhar-dev/vehicle-tracker"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Open it on GitHub
                  </a>
                  .
                </p>
              </div>
              <p className="section-link">
                <Link to="/docs" className="text-link">
                  Browse the docs
                  <Icon name="arrow" />
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <h2>Look at the live one.</h2>
            <p>The demo is the argument. Open the console and move a filter.</p>
          </div>
          <Link to="/dashboard" className="btn btn--ink">
            Open live console
            <Icon name="arrow" />
          </Link>
        </div>
      </section>
    </>
  );
}
