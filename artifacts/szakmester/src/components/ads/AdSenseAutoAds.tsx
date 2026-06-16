import { useEffect } from "react";

const PUBLISHER_ID = import.meta.env.VITE_ADSENSE_PUBLISHER_ID as string | undefined;

export function AdSenseAutoAds() {
  useEffect(() => {
    if (!PUBLISHER_ID) return;
    const existing = document.querySelector(`script[data-adsense-loaded]`);
    if (existing) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${PUBLISHER_ID}`;
    script.crossOrigin = "anonymous";
    script.dataset.adsenseLoaded = "1";
    document.head.appendChild(script);
  }, []);

  return null;
}
