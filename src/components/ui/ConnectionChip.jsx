const CONNECTION_META = {
  live: { label: 'Live feed', chip: 'chip--live', dot: 'beacon-dot beacon-dot--pulse' },
  connecting: { label: 'Connecting', chip: 'chip--warn', dot: 'beacon-dot beacon-dot--signal' },
  reconnecting: { label: 'Reconnecting', chip: 'chip--warn', dot: 'beacon-dot beacon-dot--signal' },
  simulated: { label: 'Local simulation', chip: 'chip--warn', dot: 'beacon-dot beacon-dot--signal' },
  offline: { label: 'Offline', chip: 'chip--error', dot: 'beacon-dot beacon-dot--alert' },
};

export default function ConnectionChip({ state = 'connecting', label }) {
  const meta = CONNECTION_META[state] ?? CONNECTION_META.connecting;
  return (
    <span className={`chip ${meta.chip}`} role="status" aria-live="polite">
      <span className={meta.dot} aria-hidden="true" />
      {label ?? meta.label}
    </span>
  );
}
