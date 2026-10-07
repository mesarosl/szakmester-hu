import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

const PUBLISHER_ID = import.meta.env.VITE_ADSENSE_PUBLISHER_ID as string | undefined;

type AdFormat = "auto" | "rectangle" | "horizontal" | "vertical";

interface AdSenseUnitProps {
  slot: string | undefined;
  format?: AdFormat;
  style?: React.CSSProperties;
  className?: string;
  placeholderLabel?: string;
}

function loadAdSenseScript() {
  if (!PUBLISHER_ID) return;
  const src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${PUBLISHER_ID}`;
  if (document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  script.crossOrigin = "anonymous";
  document.head.appendChild(script);
}

export function AdSenseUnit({
  slot,
  format = "auto",
  style,
  className = "",
  placeholderLabel = "Hirdetési felület",
}: AdSenseUnitProps) {
  const pushed = useRef(false);

  useEffect(() => {
    if (!PUBLISHER_ID || !slot || pushed.current) return;
    loadAdSenseScript();
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      // AdSense not ready yet
    }
  }, [slot]);

  if (!PUBLISHER_ID || !slot) {
    return (
      <div
        className={`bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-center p-4 ${className}`}
        style={{ minHeight: 90, ...style }}
      >
        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
          {placeholderLabel}
        </span>
        <span className="text-[10px] text-gray-300 mt-1">Hamarosan</span>
      </div>
    );
  }

  return (
    <div className={className} style={style}>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={PUBLISHER_ID}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
