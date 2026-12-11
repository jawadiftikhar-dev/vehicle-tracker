export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="beacon-dot beacon-dot--signal" aria-hidden="true" />
      <span className="mono">Establishing signal…</span>
    </div>
  );
}
