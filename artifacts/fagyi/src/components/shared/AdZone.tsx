interface AdZoneProps {
  type: 'leaderboard' | 'rectangle';
  className?: string;
}

export function AdZone({ type, className = "" }: AdZoneProps) {
  const isLeaderboard = type === 'leaderboard';
  
  return (
    <div 
      className={`w-full flex justify-center py-6 ${className}`}
      data-testid={`ad-zone-${type}`}
    >
      <div 
        className={`
          flex flex-col items-center justify-center bg-muted/50 border-2 border-dashed border-muted-foreground/30 rounded-xl relative overflow-hidden group hover:bg-muted/80 transition-colors
          ${isLeaderboard ? 'w-full max-w-[970px] h-[90px] md:h-[120px]' : 'w-[300px] h-[250px]'}
        `}
      >
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <span className="text-muted-foreground font-medium text-sm md:text-base flex items-center gap-2">
          🍦 Hirdetési terület
        </span>
        <a 
          href="/kontakt" 
          className="mt-2 text-primary font-bold text-xs md:text-sm hover:underline"
          data-testid="link-ad-inquiry"
        >
          Hirdessen itt! → kontakt@fagyi.com
        </a>
        <span className="text-muted-foreground/50 text-[10px] absolute bottom-2 right-2">
          {isLeaderboard ? '728x90 / 970x90' : '300x250'}
        </span>
      </div>
    </div>
  );
}
