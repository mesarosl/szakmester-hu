import { useState, useRef } from "react";
import { PLATFORM_COUNTRIES, PlatformCountry } from "@/lib/europe-countries";

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  country: PlatformCountry | null;
}

interface Props {
  onCountryClick: (country: PlatformCountry) => void;
}

// Map country codes to platform data for quick lookup
const countryMap = new Map(PLATFORM_COUNTRIES.map((c) => [c.code, c]));

// Country paths — simplified but recognizable polygons for a Europe map
// ViewBox: 0 0 1000 900
// Each path is a simplified polygon approximation
const COUNTRY_PATHS: { code: string; d: string; label?: { x: number; y: number } }[] = [
  // Great Britain
  {
    code: "gb",
    d: "M 180 140 L 200 120 L 220 115 L 240 125 L 250 145 L 240 175 L 220 190 L 195 195 L 175 180 Z",
    label: { x: 212, y: 155 },
  },
  // Ireland
  {
    code: "ie",
    d: "M 155 155 L 170 145 L 175 165 L 165 180 L 150 175 Z",
    label: { x: 163, y: 163 },
  },
  // Norway
  {
    code: "no",
    d: "M 350 60 L 430 40 L 490 55 L 500 90 L 470 100 L 430 85 L 395 100 L 370 110 L 355 90 Z",
    label: { x: 425, y: 75 },
  },
  // Sweden
  {
    code: "se",
    d: "M 430 85 L 470 100 L 490 130 L 480 175 L 460 200 L 440 205 L 430 185 L 435 155 L 420 130 L 415 105 Z",
    label: { x: 455, y: 150 },
  },
  // Finland
  {
    code: "fi",
    d: "M 500 90 L 560 70 L 600 85 L 590 130 L 570 155 L 545 155 L 520 140 L 490 130 L 480 100 Z",
    label: { x: 540, y: 112 },
  },
  // Denmark
  {
    code: "dk",
    d: "M 390 170 L 405 155 L 420 160 L 415 185 L 400 190 Z",
    label: { x: 405, y: 172 },
  },
  // Netherlands
  {
    code: "nl",
    d: "M 305 205 L 330 195 L 345 205 L 340 225 L 315 230 L 300 220 Z",
    label: { x: 322, y: 213 },
  },
  // Belgium
  {
    code: "be",
    d: "M 300 230 L 335 225 L 345 245 L 325 260 L 300 255 L 290 240 Z",
    label: { x: 317, y: 242 },
  },
  // Germany
  {
    code: "de",
    d: "M 340 185 L 400 180 L 430 195 L 440 230 L 430 265 L 405 275 L 375 280 L 350 265 L 335 250 L 330 225 L 345 205 Z",
    label: { x: 385, y: 232 },
  },
  // France
  {
    code: "fr",
    d: "M 255 245 L 295 230 L 330 245 L 350 265 L 345 305 L 310 335 L 275 330 L 250 305 L 245 275 Z",
    label: { x: 297, y: 285 },
  },
  // Switzerland
  {
    code: "ch",
    d: "M 345 285 L 370 278 L 390 285 L 390 305 L 368 310 L 345 305 Z",
    label: { x: 368, y: 296 },
  },
  // Austria
  {
    code: "at",
    d: "M 390 265 L 440 260 L 475 265 L 480 285 L 460 295 L 425 298 L 395 290 L 388 280 Z",
    label: { x: 432, y: 278 },
  },
  // Czech Republic
  {
    code: "cz",
    d: "M 400 225 L 445 218 L 465 228 L 462 250 L 440 258 L 408 252 L 398 238 Z",
    label: { x: 432, y: 238 },
  },
  // Poland
  {
    code: "pl",
    d: "M 440 170 L 510 158 L 555 168 L 560 195 L 540 215 L 500 225 L 464 228 L 440 215 L 435 195 Z",
    label: { x: 495, y: 192 },
  },
  // Slovakia
  {
    code: "sk",
    d: "M 462 250 L 500 240 L 530 245 L 535 258 L 510 265 L 480 268 L 460 262 Z",
    label: { x: 497, y: 255 },
  },
  // Hungary
  {
    code: "hu",
    d: "M 460 268 L 510 262 L 550 268 L 565 285 L 555 305 L 520 312 L 482 308 L 455 295 L 452 280 Z",
    label: { x: 508, y: 286 },
  },
  // Romania
  {
    code: "ro",
    d: "M 555 268 L 610 260 L 650 270 L 660 295 L 650 325 L 620 345 L 580 345 L 548 328 L 540 305 L 548 282 Z",
    label: { x: 598, y: 303 },
  },
  // Slovenia
  {
    code: "si",
    d: "M 425 298 L 455 292 L 465 305 L 448 318 L 428 315 L 420 305 Z",
    label: { x: 442, y: 306 },
  },
  // Croatia
  {
    code: "hr",
    d: "M 425 315 L 460 308 L 490 315 L 500 335 L 490 355 L 468 362 L 448 355 L 430 340 L 420 325 Z",
    label: { x: 460, y: 335 },
  },
  // Bosnia and Herzegovina
  {
    code: "ba",
    d: "M 455 355 L 490 348 L 515 355 L 520 378 L 500 392 L 472 390 L 452 375 Z",
    label: { x: 485, y: 370 },
  },
  // Serbia
  {
    code: "rs",
    d: "M 500 305 L 540 300 L 555 312 L 558 338 L 540 358 L 515 368 L 492 355 L 488 335 L 496 318 Z",
    label: { x: 524, y: 332 },
  },
  // Montenegro
  {
    code: "me",
    d: "M 480 392 L 505 385 L 520 392 L 518 410 L 498 415 L 480 408 Z",
    label: { x: 500, y: 400 },
  },
  // North Macedonia
  {
    code: "mk",
    d: "M 520 375 L 550 368 L 565 378 L 562 398 L 540 405 L 520 398 L 516 385 Z",
    label: { x: 540, y: 386 },
  },
  // Albania
  {
    code: "al",
    d: "M 498 415 L 518 408 L 525 425 L 518 442 L 498 442 L 492 428 Z",
    label: { x: 508, y: 428 },
  },
  // Greece
  {
    code: "gr",
    d: "M 520 400 L 560 395 L 580 410 L 575 440 L 555 455 L 528 448 L 515 428 L 518 410 Z",
    label: { x: 547, y: 425 },
  },
  // Bulgaria
  {
    code: "bg",
    d: "M 555 330 L 600 323 L 632 330 L 638 355 L 618 370 L 585 372 L 560 362 L 548 345 Z",
    label: { x: 592, y: 348 },
  },
  // Ukraine
  {
    code: "ua",
    d: "M 600 180 L 680 168 L 740 175 L 760 200 L 750 230 L 720 248 L 680 255 L 645 248 L 615 235 L 595 215 Z",
    label: { x: 678, y: 210 },
  },
  // Belarus
  {
    code: "by",
    d: "M 565 140 L 620 132 L 660 140 L 668 165 L 645 178 L 600 180 L 565 170 Z",
    label: { x: 615, y: 157 },
  },
  // Lithuania
  {
    code: "lt",
    d: "M 530 128 L 562 122 L 568 138 L 545 148 L 525 145 Z",
    label: { x: 545, y: 135 },
  },
  // Latvia
  {
    code: "lv",
    d: "M 530 108 L 568 100 L 595 108 L 590 128 L 558 132 L 528 128 Z",
    label: { x: 560, y: 116 },
  },
  // Estonia
  {
    code: "ee",
    d: "M 540 85 L 580 80 L 598 92 L 590 108 L 555 110 L 535 100 Z",
    label: { x: 565, y: 95 },
  },
  // Italy
  {
    code: "it",
    d: "M 340 330 L 365 310 L 395 308 L 415 320 L 420 350 L 415 385 L 400 420 L 380 445 L 360 450 L 350 430 L 355 400 L 362 370 L 355 345 Z",
    label: { x: 382, y: 370 },
  },
  // Spain
  {
    code: "es",
    d: "M 160 310 L 215 295 L 270 300 L 300 318 L 295 360 L 265 382 L 215 385 L 170 368 L 148 340 Z",
    label: { x: 224, y: 340 },
  },
  // Portugal
  {
    code: "pt",
    d: "M 148 330 L 165 310 L 172 340 L 165 368 L 148 362 Z",
    label: { x: 157, y: 340 },
  },
  // Turkey (partial)
  {
    code: "tr",
    d: "M 630 380 L 700 368 L 750 375 L 760 398 L 735 415 L 685 420 L 645 410 L 628 395 Z",
    label: { x: 693, y: 392 },
  },
];

function getCountryClass(code: string): string {
  const country = countryMap.get(code);
  if (!country) return "country-inactive";
  if (country.isActive) return "country-active";
  if (country.comingSoon) return "country-coming-soon";
  return "country-inactive";
}

export function EuropeMap({ onCountryClick }: Props) {
  const [tooltip, setTooltip] = useState<TooltipState>({
    visible: false,
    x: 0,
    y: 0,
    country: null,
  });
  const svgRef = useRef<SVGSVGElement>(null);

  const handleMouseEnter = (e: React.MouseEvent<SVGPathElement>, code: string) => {
    const country = countryMap.get(code) ?? null;
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      setTooltip({
        visible: true,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        country,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<SVGPathElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      setTooltip((prev) => ({
        ...prev,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }));
    }
  };

  const handleMouseLeave = () => {
    setTooltip((prev) => ({ ...prev, visible: false }));
  };

  const handleClick = (code: string) => {
    const country = countryMap.get(code);
    if (country) {
      onCountryClick(country);
    }
  };

  return (
    <div className="relative w-full select-none" style={{ maxWidth: 900 }}>
      <svg
        ref={svgRef}
        viewBox="0 0 950 580"
        className="w-full h-auto"
        style={{ filter: "drop-shadow(0 8px 40px rgba(0,0,0,0.5))" }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="glow-active">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ocean background */}
        <rect width="950" height="580" fill="#0d1f35" rx="12" />

        {COUNTRY_PATHS.map(({ code, d }) => {
          const cls = getCountryClass(code);
          const isActive = cls === "country-active";
          const isComingSoon = cls === "country-coming-soon";
          const hasData = isActive || isComingSoon;

          return (
            <path
              key={code}
              id={`country-${code}`}
              d={d}
              className={`country-path ${cls}`}
              style={{
                fill: isActive
                  ? "#f97316"
                  : isComingSoon
                  ? "rgba(249,115,22,0.28)"
                  : "#1e2a3a",
                stroke: "#0d1117",
                strokeWidth: 0.8,
                cursor: hasData ? "pointer" : "default",
                transition: "fill 0.2s ease",
              }}
              onMouseEnter={(e) => handleMouseEnter(e, code)}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onClick={() => handleClick(code)}
              filter={isActive ? "url(#glow-active)" : undefined}
            />
          );
        })}

        {/* Active country labels */}
        {COUNTRY_PATHS.map(({ code, label }) => {
          const cls = getCountryClass(code);
          if (!label || cls === "country-inactive") return null;
          const country = countryMap.get(code);
          if (!country) return null;
          return (
            <text
              key={`label-${code}`}
              x={label.x}
              y={label.y}
              textAnchor="middle"
              dominantBaseline="middle"
              style={{
                fontSize: "9px",
                fill: cls === "country-active" ? "#ffffff" : "rgba(255,255,255,0.7)",
                fontFamily: "Inter, sans-serif",
                fontWeight: "700",
                pointerEvents: "none",
                textShadow: "0 1px 3px rgba(0,0,0,0.8)",
              }}
            >
              {country.flag}
            </text>
          );
        })}
      </svg>

      {/* Floating Tooltip */}
      {tooltip.visible && tooltip.country && (
        <div
          className="absolute z-50 pointer-events-none"
          style={{
            left: tooltip.x + 15,
            top: tooltip.y - 10,
            transform: tooltip.x > 600 ? "translateX(-110%)" : undefined,
          }}
        >
          <div className="bg-[#1a2535] border border-white/20 rounded-xl shadow-2xl p-3 min-w-[180px]">
            <div className="text-3xl mb-1 text-center">{tooltip.country.flag}</div>
            <div className="text-white font-bold text-sm text-center leading-tight">
              {tooltip.country.nameLocal}
            </div>
            <div className="text-white/50 text-xs text-center mb-2">
              {tooltip.country.nameHr}
            </div>
            <div className="text-orange-400 text-xs font-mono text-center truncate mb-2">
              {tooltip.country.platform}
            </div>
            {tooltip.country.isActive ? (
              <div className="bg-orange-500 text-white text-xs font-bold rounded-lg px-3 py-1 text-center">
                Posjeti →
              </div>
            ) : (
              <div className="bg-white/10 text-white/60 text-xs rounded-lg px-3 py-1 text-center">
                Uskoro / Coming soon
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
