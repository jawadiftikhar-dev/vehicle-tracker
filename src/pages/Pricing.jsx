import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { PRICING_FAQS } from '../lib/site.js';
import Faq from '../components/ui/Faq.jsx';
import Icon from '../components/ui/Icon.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';

const PLANS = [
  {
    name: 'Relay',
    tag: 'Starter',
    description: 'For a small fleet finding its signal and trying the console.',
    price: '$0',
    cadence: 'per month',
    features: [
      'Up to 25 vehicles',
      'Live map, table and drawer',
      'REST + WebSocket access',
      'Shared filtered URLs',
      'Community support',
    ],
    action: 'Open the console',
    to: '/dashboard',
    featured: false,
  },
  {
    name: 'Dispatch',
    tag: 'Most used',
    description: 'For an operating fleet that needs a shared, always-current picture.',
    price: '$49',
    cadence: 'per month',
    features: [
      'Up to 150 vehicles',
      'Everything in Relay',
      'Priority support',
      'Single sign-on',
      'Extended position history',
    ],
    action: 'Choose Dispatch',
    to: '/contact',
    featured: true,
  },
  {
    name: 'Command',
    tag: 'Custom',
    description: 'For multi-region operations with deployment and integration needs.',
    price: 'Talk',
    cadence: 'to us',
    features: [
      'Unlimited vehicles',
      'Everything in Dispatch',
      'Dedicated support',
      'Custom integrations',
      'Deployment review',
    ],
    action: 'Talk to us',
    to: '/contact',
    featured: false,
  },
];

const COMPARISON = [
  ['Vehicles included', '25', '150', 'Unlimited'],
  ['Live map, table and drawer', 'yes', 'yes', 'yes'],
  ['REST + WebSocket API', 'yes', 'yes', 'yes'],
  ['URL-synced console views', 'yes', 'yes', 'yes'],
  ['Single sign-on', 'no', 'yes', 'yes'],
  ['Support', 'Community', 'Priority', 'Dedicated'],
  ['Position history', 'Session', '90 days', 'Custom'],
  ['Custom deployment', 'no', 'no', 'yes'],
];

function Cell({ value }) {
  if (value === 'yes') {
    return (
      <span className="compare-yes">
        <Icon name="check" /> Included
      </span>
    );
  }
  if (value === 'no') {
    return <span className="compare-no">Not included</span>;
  }
  return <span className="mono">{value}</span>;
}

export default function Pricing() {
  usePageMeta({
    title: 'Pricing',
    description:
      'Fleet Tracker plans: Relay, Dispatch and Command. Start free with the live console, then scale by vehicle count and support needs.',
    path: '/pricing',
  });

  return (
    <>
      <PageHero
        crumb="Pricing"
        title="Pay for the fleet you run."
        lead="Start with the live console for free. Move up when you need more vehicles, more support or a deployment that fits your operation."
        meta={[
          { label: 'ENTRY', value: 'Free demo' },
          { label: 'BILLING', value: 'Monthly' },
          { label: 'CONTRACT', value: 'None on Relay' },
        ]}
      />

      <section className="section">
        <div className="container">
          <div className="plan-grid">
            {PLANS.map((plan) => (
              <article className={`plan ${plan.featured ? 'plan--featured' : ''}`} key={plan.name}>
                <div className="plan__head">
                  <h2>{plan.name}</h2>
                  <span className={`chip ${plan.featured ? 'chip--warn' : 'chip--muted'}`}>{plan.tag}</span>
                </div>
                <p className="plan__desc">{plan.description}</p>
                <p className="plan__price">
                  <strong>{plan.price}</strong>
                  <span>{plan.cadence}</span>
                </p>
                <ul className="plan__features">
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <Icon name="check" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  to={plan.to}
                  className={`btn ${plan.featured ? 'btn--signal' : 'btn--ghost'} btn--block`}
                >
                  {plan.action}
                  <Icon name="arrow" />
                </Link>
              </article>
            ))}
          </div>
          <p className="plan-note">
            DEMO PRICING · NO PAYMENT IS COLLECTED · PLANS ARE ILLUSTRATIVE
          </p>
        </div>
      </section>

      <section className="section band-paper">
        <div className="container">
          <SectionHead
            title="Compare the signal."
            lead="The console surfaces are in every plan. Higher tiers add scale, support and deployment options."
          />
          <div className="table-wrap compare-table">
            <table className="data-table">
              <caption className="visually-hidden">
                Fleet Tracker plan comparison: Relay, Dispatch and Command
              </caption>
              <thead>
                <tr>
                  <th scope="col">Capability</th>
                  <th scope="col">Relay</th>
                  <th scope="col">Dispatch</th>
                  <th scope="col">Command</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map(([label, relay, dispatch, command]) => (
                  <tr key={label}>
                    <th scope="row" className="compare-label">
                      {label}
                    </th>
                    <td><Cell value={relay} /></td>
                    <td><Cell value={dispatch} /></td>
                    <td><Cell value={command} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            title="Before you pick a plan."
            lead="The short answers. The rest is in the docs."
          />
          <Faq items={PRICING_FAQS} idPrefix="pricing-faq" />
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <h2>Try the console first.</h2>
            <p>
              The demo is live right now. No account, no card, no sales call before the
              map loads.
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
