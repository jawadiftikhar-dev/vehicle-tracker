import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta.js';
import Icon from '../components/ui/Icon.jsx';
import PageHero from '../components/ui/PageHero.jsx';

const SOLUTIONS = [
  {
    id: 'logistics',
    name: 'Logistics & delivery',
    body: 'A delivery fleet is a moving promise. The console shows which vans are rolling, which are parked longer than expected and which have dropped offline before the next stop.',
    points: [
      ['Position at a glance', 'Every active unit on one map, coloured by status.'],
      ['A table for triage', 'Sort by speed, filter a region, search a plate.'],
      ['One vehicle in focus', 'Open a unit and read its speed, driver and last seen together.'],
    ],
  },
  {
    id: 'field-service',
    name: 'Field service',
    body: 'Technicians spend the day between jobs. A dispatcher needs to know who is moving, who is available and which van is nearest before assigning the next call.',
    points: [
      ['Availability signal', 'Idle and active units are separated at a glance.'],
      ['Region filters', 'Keep the assignment decision inside the right area.'],
      ['Shared URL state', 'Send the exact filtered view to a colleague.'],
    ],
  },
  {
    id: 'transit',
    name: 'Public transit',
    body: 'A network is many vehicles behaving as one service. The map gives the shape, the table gives the detail and the drawer gives the single unit when something needs attention.',
    points: [
      ['Fleet-wide counters', 'Active, idle, maintenance and offline in one row.'],
      ['Speed context', 'See slow units without leaving the fleet view.'],
      ['Status honesty', 'Maintenance and offline are never hidden behind colour alone.'],
    ],
  },
  {
    id: 'rental',
    name: 'Rental & shared mobility',
    body: 'Shared assets drift between depots, streets and maintenance bays. Visibility means knowing what is earning, what is parked and what is out of service.',
    points: [
      ['Idle detection', 'Spot units sitting still in a region.'],
      ['Service queue', 'Maintenance units stay visible instead of disappearing.'],
      ['Telemetry detail', 'Fuel, odometer and last seen per vehicle.'],
    ],
  },
  {
    id: 'construction',
    name: 'Construction & heavy equipment',
    body: 'Heavy assets move slowly and scatter across sites. A live inventory with a location and a status is more useful than a spreadsheet that is always a day old.',
    points: [
      ['Scattered sites', 'Region filters for each operating area.'],
      ['Slow is normal', 'Status matters more than speed for parked equipment.'],
      ['One source of truth', 'The same fleet object feeds map and table.'],
    ],
  },
];

export default function Solutions() {
  usePageMeta({
    title: 'Solutions',
    description:
      'Fleet Tracker for logistics, field service, transit, rental fleets and heavy equipment: one live map, one fleet table, one telemetry view.',
    path: '/solutions',
  });

  return (
    <>
      <PageHero
        crumb="Solutions"
        title="Different fleets, same question: where is everything?"
        lead="The industry changes the vocabulary, not the shape of the problem. Every operation needs a live picture, a way to narrow it and a path to one unit."
        meta={[
          { label: 'DESIGNED FOR', value: 'Dispatchers' },
          { label: 'WORKS ON', value: 'Desktop · mobile' },
          { label: 'ACCESS', value: 'Keyboard-first' },
        ]}
      />

      <div className="container">
        {SOLUTIONS.map((solution, index) => (
          <section className="solution-row" id={solution.id} key={solution.id} aria-labelledby={`${solution.id}-title`}>
            <span className="solution-row__index mono" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="solution-row__body">
              <h2 id={`${solution.id}-title`}>{solution.name}</h2>
              <p>{solution.body}</p>
            </div>
            <ul className="solution-row__list">
              {solution.points.map(([title, body]) => (
                <li key={title}>
                  <Icon name="check" />
                  <span>
                    <strong>{title}</strong>
                    {body}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <h2>See your own question in the console.</h2>
            <p>
              The demo fleet is generic on purpose. Open the console and try the filters
              you would use on a real shift.
            </p>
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
