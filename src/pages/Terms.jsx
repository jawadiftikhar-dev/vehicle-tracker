import { usePageMeta } from '../hooks/usePageMeta.js';

export default function Terms() {
  usePageMeta({
    title: 'Terms',
    description:
      'Fleet Tracker demo terms: a simulated fleet, no warranty, no SLA, not for real dispatch decisions.',
    path: '/terms',
  });

  return (
    <div className="container legal">
      <h1>Terms</h1>
      <p className="legal__updated mono">LAST UPDATED · 11 DECEMBER 2026</p>

      <p>
        These terms cover the Fleet Tracker demo site. By using the site you accept them.
        They are short because the demo is short.
      </p>

      <h2>The demo</h2>
      <ul>
        <li>The fleet is simulated. Vehicle positions, speeds, drivers and regions are generated sample data.</li>
        <li>The fleet resets when the API server restarts.</li>
        <li>There is no account system, no payment and no service-level agreement.</li>
        <li>Do not use the demo for real dispatch, safety or operational decisions.</li>
      </ul>

      <h2>Availability</h2>
      <p>
        The demo is provided “as is”, without warranty of any kind. It may be changed,
        suspended or removed at any time.
      </p>

      <h2>Acceptable use</h2>
      <p>
        Do not attempt to disrupt the demo, overload the API, or use it to store unlawful
        content. The contact endpoint is for ordinary project questions.
      </p>

      <h2>Third-party links</h2>
      <p>
        Links to GitHub and map tiles are provided for context. Those services have their
        own terms and privacy policies.
      </p>

      <h2>Questions</h2>
      <p>
        Open an issue in the{' '}
        <a href="https://github.com/jawadiftikhar-dev/vehicle-tracker">project repository</a>{' '}
        or use the contact form.
      </p>
    </div>
  );
}
