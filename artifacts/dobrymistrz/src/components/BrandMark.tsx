export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 48 48"
      fill="none"
    >
      <path d="M8 35.5 24 7l16 28.5H8Z" stroke="currentColor" strokeWidth="2.2" />
      <path d="m16 35.5 8-14.1 8 14.1M19.5 14.9h9" stroke="currentColor" strokeWidth="2.2" />
      <path d="M24 21.4v14" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}