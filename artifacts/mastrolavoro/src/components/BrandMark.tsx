export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <span className="wordmark-first">MASTRO</span>
      <span className="wordmark-second">LAVORO</span>
      <span className="wordmark-domain">.IT</span>
    </span>
  );
}