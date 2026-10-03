export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <span className="wordmark-first">MASTER</span>
      <span className="wordmark-second">BUN</span>
      <span className="wordmark-domain">.RO</span>
    </span>
  );
}