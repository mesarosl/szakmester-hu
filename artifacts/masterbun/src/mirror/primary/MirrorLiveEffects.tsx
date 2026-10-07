import { useEffect } from "react";

const styles = [
  "banner-studio.css",
  "ad-slider-trial.css",
  "home-tips-trial-7b6a64d3fc87.css",
  "tips-paper-theme-2d24e0921843.css",
  "tyre-guide-0fd9834442fe.css",
  "daily-tips-d03d50edbb8a.css",
  "home-middle-live-v1.css",
];

const scripts = [
  "daily-tips-a53e8cf0741b.js",
  "tips-paper-theme-9a3cd51f5b03.js",
  "tyre-guide-a97575d8edae.js",
  "munkaborze-presentation-live-v1.js",
  "master-registration-presentation-live-v2.js",
  "information-hub-live-v1.js",
  "banner-studio-text.js",
  "ad-slider-trial.js",
  "banner-studio-live.js",
  "network-ad-slider.js",
  "home-tips-trial-1c4716195f80.js",
  "master-video-bootstrap-2af0315f59ec073e.js",
  "master-onboarding-bootstrap-1771b8704e35723e.js",
  "primary-unified-map-search.js",
  "network-partner-flags-834ad9f355d4051f.js",
  "master-subcategory-live-v1.js",
  "home-hero-zoom.js",
  "home-middle-live-v1.js",
  "insurance-bottom-live-v1.js",
];

/**
 * Loads the captured site's visual/presentation overlays onto their original
 * DOM hooks. Tracking, content-protection, and data-mutating scripts are
 * deliberately omitted; the mirror must not send Hungarian submissions.
 */
export function MirrorLiveEffects() {
  useEffect(() => {
    const base = import.meta.env.BASE_URL;
    styles.forEach((name) => {
      if (document.querySelector(`link[data-mirror-style="${name}"]`)) return;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `${base}css/${name}`;
      link.dataset.mirrorStyle = name;
      document.head.append(link);
    });

    let cancelled = false;
    const loadScripts = async () => {
      for (const name of scripts) {
        if (cancelled) break;
        if (document.querySelector(`script[data-mirror-script="${name}"]`)) continue;
        await new Promise<void>((resolve) => {
          const script = document.createElement("script");
          script.src = `${base}js/${name}`;
          script.dataset.mirrorScript = name;
           script.dataset.site = "masterbun.ro";
           script.dataset.market = "ro";
           script.dataset.base = base;
           if (name === "primary-unified-map-search.js") {
             script.dataset.site = "masterbun";
             script.dataset.unifiedMapSearch = "primary-source";
           }
           script.dataset.api = "https://www.szakmester.hu/php/ad-slider.php";
          script.async = false;
          script.onload = () => resolve();
          script.onerror = () => resolve();
          document.body.append(script);
        });
      }
    };
    void loadScripts();
    return () => { cancelled = true; };
  }, []);
  return null;
}
