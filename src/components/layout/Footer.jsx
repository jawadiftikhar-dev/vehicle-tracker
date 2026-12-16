import { Link } from 'react-router-dom';
import { AUTHOR, FOOTER_GROUPS, REPO_URL } from '../../lib/site.js';
import Logo from '../ui/Logo.jsx';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-wordmark">
          <p className="footer-wordmark__text" aria-hidden="true">
            Fleet<span>Tracker</span>
          </p>
          <div className="footer-wordmark__meta mono">
            <span>LIVE DEMO NETWORK</span>
            <span>SIMULATED FLEET · RESETS ON RESTART</span>
            <span>NO SIGNUP REQUIRED</span>
          </div>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <Logo />
              <span className="brand__word">
                Fleet<span>Tracker</span>
              </span>
            </Link>
            <p>
              A live fleet console built around one question: where is everything, and
              what should I do next? Map, table and telemetry in one signal.
            </p>
            <p className="footer-status mono">
              <span className="beacon-dot" aria-hidden="true" />
              DEMO ENVIRONMENT · 400 VEHICLES
            </p>
          </div>

          {FOOTER_GROUPS.map((group) => (
            <div className="footer-col" key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <a href={link.href} target="_blank" rel="noreferrer noopener">
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.to}>{link.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <span>
            © {year} Fleet Tracker · Built by{' '}
            <a href={AUTHOR.site} target="_blank" rel="noreferrer noopener">
              {AUTHOR.name}
            </a>
          </span>
          <span className="mono">SIMULATED FLEET · MAP © OPENSTREETMAP / CARTO</span>
          <a href={REPO_URL} target="_blank" rel="noreferrer noopener">
            Download source
          </a>
                <a href="https://docs.jawadiftikhar.com/docs/fleet-tracker.html">Documentation</a>
        </div>
      </div>
    </footer>
  );
}
