import { useState, useEffect, useRef } from "react";
import { AdSenseUnit } from "@/mirror/primary/components/ads/AdSenseUnit";

const PUBLISHER_ID = import.meta.env.VITE_ADSENSE_PUBLISHER_ID as string | undefined;

interface AdRotatorProps {
  slot: string | undefined;
  adFormat?: "horizontal" | "vertical" | "auto";
  promoContent: React.ReactNode;
  promoSeconds?: number;
  minHeight?: number;
  className?: string;
}

export function AdRotator({
  slot,
  adFormat = "auto",
  promoContent,
  promoSeconds = 4,
  minHeight = 120,
  className = "",
}: AdRotatorProps) {
  const [showAd, setShowAd] = useState(false);
  const [adMounted, setAdMounted] = useState(false);
  const pushed = useRef(false);

  useEffect(() => {
    // Pre-mount the AdSense element immediately (hidden) so it can load
    setAdMounted(true);

    const timer = setTimeout(() => {
      setShowAd(true);

      // Push the ad unit after it becomes visible
      if (PUBLISHER_ID && slot && !pushed.current) {
        try {
          (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle =
            (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle || [];
          (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle.push({});
          pushed.current = true;
        } catch {
          // AdSense not ready
        }
      }
    }, promoSeconds * 1000);

    return () => clearTimeout(timer);
  }, [slot, promoSeconds]);

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ minHeight }}>
      {/* Saját promo — látszik az első 4 másodpercben, majd eltűnik */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{ opacity: showAd ? 0 : 1, pointerEvents: showAd ? "none" : "auto" }}
      >
        {promoContent}
      </div>

      {/* AdSense — rejtve betölt, 4 mp után megjelenik */}
      {adMounted && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: showAd ? 1 : 0, pointerEvents: showAd ? "auto" : "none" }}
        >
          <AdSenseUnit
            slot={slot}
            format={adFormat}
            style={{ width: "100%", height: "100%" }}
            placeholderLabel="Hirdetési felület"
          />
        </div>
      )}
    </div>
  );
}
