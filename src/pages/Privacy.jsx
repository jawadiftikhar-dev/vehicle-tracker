import { usePageMeta } from '../hooks/usePageMeta.js';

export default function Privacy() {
  usePageMeta({
    title: 'Privacy',
    description:
      'Fleet Tracker demo privacy: no accounts, no cookies, no analytics, no stored contact messages.',
    path: '/privacy',
  });

  return (
    <div className="container legal">
      <h1>Privacy</h1>
      <p className="legal__updated mono">LAST UPDATED · 11 DECEMBER 2026</p>

      <p>
        This is a demo project. It is built to show a fleet console and an API, not to
        collect information about visitors.
      </p>

      <h2>What is collected</h2>
      <ul>
        <li>No accounts and no sign-up.</li>
        <li>No cookies are set by this site.</li>
        <li>No analytics or advertising scripts are loaded.</li>
        <li>
          Contact messages are validated by the API and acknowledged, but are not stored,
          emailed or shared.
        </li>
      </ul>

      <h2>Third-party requests</h2>
      <p>
        When you open the live console, the map loads tiles from CARTO and
        OpenStreetMap. Those requests are made by your browser to their servers and are
        subject to their policies. Fonts are self-hosted and make no third-party request.
      </p>

      <h2>Server data</h2>
      <p>
        The demo fleet lives in the API server’s memory and resets when it restarts. No
        vehicle data is persisted. The API does not log request bodies.
      </p>

      <h2>Your choices</h2>
      <p>
        You can use the site without submitting the contact form. If you have a privacy
        question, open an issue in the{' '}
        <a href="https://github.com/jawadiftikhar-dev/vehicle-tracker">project repository</a>.
      </p>
    </div>
  );
}
