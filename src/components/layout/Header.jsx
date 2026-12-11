import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { NAV_ITEMS, REPO_URL } from '../../lib/site.js';
import { useUtcClock } from '../../hooks/useUtcClock.js';
import Icon from '../ui/Icon.jsx';
import Logo from '../ui/Logo.jsx';

export default function Header() {
  const now = useUtcClock();
  const time = now.toISOString().slice(11, 16);
  const [menuOpen, setMenuOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (menuOpen && !dialog.open) dialog.showModal();
    if (!menuOpen && dialog.open) dialog.close();
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="site-header">
        <div className="dispatch-strip">
          <div className="container dispatch-strip__inner">
            <span className="dispatch-strip__tag mono">Fleet Tracker / dispatch network</span>
            <span className="dispatch-strip__centre mono" aria-hidden="true">
              31.5204° N · 74.3587° E
            </span>
            <span className="dispatch-strip__clock mono">
              <span className="beacon-dot" aria-hidden="true" />
              {time} UTC
            </span>
          </div>
        </div>

        <div className="header-bar container">
          <Link to="/" className="brand">
            <Logo />
            <span className="brand__word">
              Fleet<span>Tracker</span>
            </span>
          </Link>

          <nav className="primary-nav" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `primary-nav__link ${isActive ? 'is-active' : ''}`
                }
              >
                <span className="primary-nav__index" aria-hidden="true">
                  {item.index}
                </span>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <a
              className="btn btn--ghost btn--sm header-download"
              href={REPO_URL}
              target="_blank"
              rel="noreferrer noopener"
            >
              <Icon name="download" />
              Download
            </a>
            <Link to="/dashboard" className="btn btn--signal btn--sm">
              Open console
              <Icon name="arrow" />
            </Link>
            <button
              type="button"
              className="menu-trigger"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={dialogRef}
        className="menu-dialog"
        aria-labelledby="menu-title"
        onClose={closeMenu}
      >
        <div className="menu-dialog__inner">
          <div className="menu-dialog__top">
            <span id="menu-title" className="mono-label">
              Navigation index
            </span>
            <button type="button" className="menu-close" aria-label="Close menu" onClick={closeMenu}>
              <Icon name="close" />
            </button>
          </div>

          <nav className="menu-nav" aria-label="Mobile">
            {NAV_ITEMS.map((item) => (
              <Link key={item.to} to={item.to} className="menu-nav__link" onClick={closeMenu}>
                <span className="menu-nav__index" aria-hidden="true">
                  {item.index}
                </span>
                {item.label}
              </Link>
            ))}
            <Link to="/dashboard" className="menu-nav__link" onClick={closeMenu}>
              <span className="menu-nav__index" aria-hidden="true">
                06
              </span>
              Live console
            </Link>
          </nav>

          <div className="menu-dialog__foot">
            <a
              className="btn btn--ghost btn--block"
              href={REPO_URL}
              target="_blank"
              rel="noreferrer noopener"
              onClick={closeMenu}
            >
              <Icon name="download" />
              Download this project
            </a>
            <Link to="/contact" className="btn btn--ghost btn--block" onClick={closeMenu}>
              Contact
            </Link>
            <Link to="/dashboard" className="btn btn--signal btn--block" onClick={closeMenu}>
              Open console
              <Icon name="arrow" />
            </Link>
            <p className="menu-dialog__status mono">
              <span className="beacon-dot" aria-hidden="true" />
              Demo network · 400 vehicles
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
