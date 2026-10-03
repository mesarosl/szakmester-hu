import { useId } from "react";

// Scalable paper silhouettes: the text remains regular, accessible HTML on top.
export function PaperSurface({ variant }: { variant: number }) {
  const id = useId().replace(/:/g, "");
  const body = [
    "M3 3 Q47 4 97 2 L97 85 Q98 98 84 97 Q44 94 3 98 Z",
    "M3 4 Q48 2 95 4 Q91 30 98 53 Q102 77 94 98 L3 98 Z",
    "M3 12 Q49 17 97 10 L97 98 Q50 95 3 98 Z",
    "M6 3 L97 3 Q95 49 98 88 Q76 84 77 99 L5 98 Q9 48 6 3 Z",
    "M10 4 Q52 2 97 5 L97 98 Q50 96 7 98 Q17 64 10 4 Z",
    "M3 4 L97 4 L97 92 Q50 82 3 96 Z",
  ][variant % 6];
  const curl = [
    "M3 91 Q44 87 84 91 Q96 91 97 83 Q100 99 84 100 Q44 94 3 98 Z",
    "M90 5 Q86 31 93 54 Q99 79 88 96 L94 98 Q103 77 98 53 Q91 28 95 4 Z",
    "M3 12 Q49 17 97 10 Q91 -1 48 4 Q17 -2 3 12 Z",
    "M77 99 Q77 84 98 88 Q91 95 77 99 Z",
    "M10 4 Q17 64 7 98 Q-2 89 3 59 Q5 30 10 4 Z",
    "M3 90 Q50 76 97 88 L97 97 Q52 87 3 99 Z",
  ][variant % 6];
  const cast = [
    "M10 86 Q50 93 91 87 L94 102 Q48 113 7 104 Z",
    "M84 13 Q117 51 103 100 L86 99 Z",
    "M2 10 Q47 25 97 12 L97 22 Q45 32 2 20 Z",
    "M72 82 Q102 81 108 99 L77 106 Z",
    "M6 9 Q-11 61 5 109 L19 99 L16 12 Z",
    "M1 81 Q46 91 100 85 L102 107 Q45 117 1 110 Z",
  ][variant % 6];

  return (
    <svg className={`sn-paper sn-paper-${variant + 1}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`paper-${id}`} x1="0" y1="0" x2=".18" y2="1" gradientUnits="objectBoundingBox">
          <stop offset="0" stopColor="var(--paper)" />
          <stop offset=".1" stopColor="var(--paper)" />
          <stop offset=".19" stopColor="color-mix(in srgb, var(--paper), white 10%)" />
          <stop offset=".8" stopColor="var(--paper)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--paper), black 9%)" />
        </linearGradient>
        <linearGradient id={`curl-${id}`} x1="0" y1="0" x2={variant === 1 || variant === 4 ? "1" : ".12"} y2={variant === 1 || variant === 4 ? ".16" : "1"}>
          <stop offset="0" stopColor="color-mix(in srgb, var(--paper), black 23%)" />
          <stop offset=".36" stopColor="color-mix(in srgb, var(--paper), white 43%)" />
          <stop offset=".6" stopColor="color-mix(in srgb, var(--paper), white 22%)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--paper), black 13%)" />
        </linearGradient>
        <filter id={`blur-${id}`} x="-50%" y="-50%" width="200%" height="220%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
        <filter id={`grain-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer><feFuncA type="linear" slope=".09" /></feComponentTransfer>
        </filter>
        <clipPath id={`clip-${id}`}><path d={body} /></clipPath>
      </defs>
      <path d={body} fill="#493c26" opacity=".12" transform="translate(0 1)" filter={`url(#blur-${id})`} />
      <path d={cast} fill="#3b3227" opacity={variant === 2 ? ".22" : ".25"} filter={`url(#blur-${id})`} />
      <path d={body} fill={`url(#paper-${id})`} />
      <path d={body} fill="none" stroke="white" strokeOpacity=".35" strokeWidth=".35" />
      <rect width="100" height="100" filter={`url(#grain-${id})`} clipPath={`url(#clip-${id})`} opacity=".45" />
      <path d={curl} fill={`url(#curl-${id})`} />
      {variant !== 2 && <path d="M8 9 Q49 8 92 9" fill="none" stroke="#756637" strokeOpacity=".07" strokeWidth="3" />}
    </svg>
  );
}