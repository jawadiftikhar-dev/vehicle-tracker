import { STATUS_META } from '../../lib/fleet.js';

export default function StatusBadge({ status }) {
  const label = STATUS_META[status]?.label ?? status;
  return <span className={`status-badge status-badge--${status}`}>{label}</span>;
}
