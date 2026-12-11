export default function Logo({ className = 'brand__mark' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M7 31V19a6 6 0 0 1 6-6h8a6 6 0 0 0 6-6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M7 35h26" stroke="currentColor" strokeWidth="1.4" opacity="0.4" />
      <circle cx="27" cy="7" r="3.4" fill="var(--signal)" />
      <circle cx="7" cy="31" r="2.6" fill="currentColor" />
    </svg>
  );
}
