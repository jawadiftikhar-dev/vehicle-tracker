import { useEffect, useRef } from 'react';
import { formatClock, formatRelativeTime } from '../../lib/fleet.js';
import Icon from '../ui/Icon.jsx';
import StatusBadge from '../ui/StatusBadge.jsx';
import Sparkline from './Sparkline.jsx';

export default function VehicleDrawer({ vehicle, history, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (vehicle && !dialog.open) dialog.showModal();
    if (!vehicle && dialog.open) dialog.close();
  }, [vehicle]);

  return (
    <dialog
      ref={dialogRef}
      className="vehicle-drawer"
      aria-labelledby="vehicle-drawer-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      {vehicle ? (
        <>
          <header className="vehicle-drawer__head">
            <div className="vehicle-drawer__title">
              <h2 id="vehicle-drawer-title">{vehicle.id}</h2>
              <p>
                {vehicle.plate} · {vehicle.model}
              </p>
            </div>
            <button type="button" className="drawer-close" aria-label="Close vehicle details" onClick={onClose}>
              <Icon name="close" />
            </button>
          </header>

          <div className="vehicle-drawer__body">
            <div>
              <StatusBadge status={vehicle.status} />
            </div>

            <dl className="detail-grid">
              <div>
                <dt>Driver</dt>
                <dd>{vehicle.driver}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{vehicle.type}</dd>
              </div>
              <div>
                <dt>Region</dt>
                <dd>{vehicle.region}</dd>
              </div>
              <div>
                <dt>Speed</dt>
                <dd>{vehicle.speed.toFixed(0)} km/h</dd>
              </div>
              <div>
                <dt>Heading</dt>
                <dd>{vehicle.heading}°</dd>
              </div>
              <div>
                <dt>Odometer</dt>
                <dd>{Math.round(vehicle.odometer).toLocaleString('en')} km</dd>
              </div>
              <div>
                <dt>Position</dt>
                <dd>
                  {vehicle.lat.toFixed(4)}, {vehicle.lng.toFixed(4)}
                </dd>
              </div>
              <div>
                <dt>Last seen</dt>
                <dd>{formatRelativeTime(vehicle.lastSeen)} · {formatClock(vehicle.lastSeen)} UTC</dd>
              </div>
            </dl>

            <section className="detail-section">
              <h3>Speed history · live</h3>
              <Sparkline values={history} />
            </section>

            <section className="detail-section">
              <h3>Fuel level</h3>
              <div className="meter">
                <div className="meter__head">
                  <span>Remaining</span>
                  <span>{vehicle.fuel}%</span>
                </div>
                <div
                  className="meter__track"
                  role="meter"
                  aria-label="Fuel level"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={vehicle.fuel}
                >
                  <div
                    className="meter__fill"
                    style={{ width: `${vehicle.fuel}%`, background: vehicle.fuel < 25 ? 'var(--alert)' : 'var(--signal)' }}
                  />
                </div>
              </div>
            </section>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
