export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 group cursor-pointer ${className}`} data-testid="link-home">
      <svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform group-hover:scale-110 transition-transform duration-300">
        <path d="M16 40L2 16H30L16 40Z" fill="#e5a855" />
        <path d="M16 40L16 16L30 16L16 40Z" fill="#d08b30" />
        <circle cx="16" cy="14" r="10" fill="#f43f5e" />
        <circle cx="10" cy="18" r="8" fill="#10b981" />
        <circle cx="22" cy="18" r="8" fill="#fbbf24" />
      </svg>
      <span className="font-serif font-bold text-2xl tracking-tighter text-primary">
        fagyi<span className="text-foreground">.com</span>
      </span>
    </div>
  )
}
