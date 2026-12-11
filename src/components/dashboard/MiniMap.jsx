import { SITE } from '../../lib/site.js';

const WIDTH = 400;
const HEIGHT = 230;
const PADDING = 18;
const SPAN = 0.11;

const STATUS_COLOR = {
  active: 'var(--beacon)',
  idle: 'var(--signal)',
  maintenance: 'var(--violet)',
  offline: 'var(--alert)',
};

function project(lat, lng) {
  const x = ((lng - (SITE.centre.lng - SPAN)) / (SPAN * 2)) * (WIDTH - PADDING * 2) + PADDING;
  const y = ((SITE.centre.lat + SPAN - lat) / (SPAN * 2)) * (HEIGHT - PADDING * 2) + PADDING;
  return [x, y];
}

export default function MiniMap({ vehicles = [] }) {
  const gridX = Array.from({ length: 9 }, (_, index) => PADDING + (index * (WIDTH - PADDING * 2)) / 8);
  const gridY = Array.from({ length: 5 }, (_, index) => PADDING + (index * (HEIGHT - PADDING * 2)) / 4);
  const [cx, cy] = project(SITE.centre.lat, SITE.centre.lng);

  return (
    <svg
      className="mini-map"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      {gridX.map((x) => (
        <line key={`x-${x}`} className="mini-map__grid" x1={x} y1={0} x2={x} y2={HEIGHT} />
      ))}
      {gridY.map((y) => (
        <line key={`y-${y}`} className="mini-map__grid" x1={0} y1={y} x2={WIDTH} y2={y} />
      ))}

      <g>
        <ellipse className="mini-map__contour" cx={300} cy={70} rx={95} ry={46} />
        <ellipse className="mini-map__contour" cx={300} cy={70} rx={70} ry={32} />
        <ellipse className="mini-map__contour" cx={300} cy={70} rx={44} ry={19} />
        <ellipse className="mini-map__contour" cx={95} cy={175} rx={80} ry={36} />
        <ellipse className="mini-map__contour" cx={95} cy={175} rx={52} ry={23} />
      </g>

      <path
        className="mini-map__route"
        d="M20 195 C 80 180, 95 130, 150 138 S 235 95, 280 92 S 350 60, 382 28"
      />

      <line className="mini-map__crosshair" x1={cx} y1={0} x2={cx} y2={HEIGHT} />
      <line className="mini-map__crosshair" x1={0} y1={cy} x2={WIDTH} y2={cy} />
      <circle cx={cx} cy={cy} r={4} fill="none" stroke="var(--signal)" strokeWidth="1" opacity="0.6" />

      {vehicles.map((vehicle) => {
        const [x, y] = project(vehicle.lat, vehicle.lng);
        return (
          <circle
            key={vehicle.id}
            className="mini-map__dot"
            cx={x}
            cy={y}
            r={vehicle.status === 'active' ? 2.8 : 2.2}
            fill={STATUS_COLOR[vehicle.status] ?? 'var(--text-muted)'}
          />
        );
      })}

      <text className="mini-map__label" x={PADDING} y={HEIGHT - 5}>
        DISPATCH GRID / 31.52 N 74.35 E
      </text>
      <text className="mini-map__label" x={WIDTH - PADDING} y={12} textAnchor="end">
        LIVE SAMPLE
      </text>
    </svg>
  );
}
