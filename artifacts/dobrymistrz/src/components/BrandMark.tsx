export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <span className="wordmark-first">DOBRY</span>
      <span className="wordmark-second">MISTRZ</span>
      <span className="wordmark-domain">.PL</span>
    </span>
  );
}