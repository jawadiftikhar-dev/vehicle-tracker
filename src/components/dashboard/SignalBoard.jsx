import { useMemo } from 'react';
import { formatClock, summarizeFleet } from '../../lib/fleet.js';
import ConnectionChip from '../ui/ConnectionChip.jsx';
import MiniMap from './MiniMap.jsx';

export default function SignalBoard({ vehicles = [], connection = 'connecting', lastUpdate, loading = false }) {
  const summary = useMemo(() => summarizeFleet(vehicles), [vehicles]);
  const sample = useMemo(
    () => vehicles.filter((_, index) => index % 19 === 0).slice(0, 24),
    [vehicles],
  );
  const regionCount = Object.values(summary.byRegion).filter((count) => count > 0).length;
  const value = (input) => (loading ? '––' : input);

  return (
    <div className="signal-board" aria-label="Live fleet signal">
      <div className="signal-board__head">
        <span className="mono-label">Live fleet signal</span>
        <ConnectionChip state={connection} />
      </div>

      <div className="signal-board__stats">
        <div className="signal-board__stat">
          <span className="signal-board__value">{value(summary.total)}</span>
          <span className="signal-board__label">Vehicles</span>
        </div>
        <div className="signal-board__stat">
          <span className="signal-board__value">{value(summary.byStatus.active)}</span>
          <span className="signal-board__label">Active</span>
        </div>
        <div className="signal-board__stat">
          <span className="signal-board__value">{value(summary.averageSpeed.toFixed(0))}</span>
          <span className="signal-board__label">Avg km/h</span>
        </div>
        <div className="signal-board__stat">
          <span className="signal-board__value">{value(regionCount)}</span>
          <span className="signal-board__label">Regions</span>
        </div>
      </div>

      <div className="signal-board__map">
        <MiniMap vehicles={sample} />
      </div>

      <div className="signal-board__foot mono">
        <span>31.5204 N / 74.3587 E</span>
        <span>{lastUpdate ? `${formatClock(lastUpdate)} UTC` : 'AWAITING FEED'} · 2S CADENCE</span>
      </div>
    </div>
  );
}
