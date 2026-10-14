import { createElement, useEffect, useState } from "react";

/** The same isolated form is used by the preview and the guarded Loopia release. */
export function MasterOnboardingForm() {
  const [error, setError] = useState("");
  const base = import.meta.env.BASE_URL;
  useEffect(() => {
    const stylesheet = `${base}css/master-onboarding-form-v1.css`;
    if (!document.querySelector('link[data-master-onboarding]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = stylesheet;
      link.dataset.masterOnboarding = "true";
      document.head.append(link);
    }
    if (!customElements.get("szakmester-registration-form") && !document.querySelector("script[data-master-onboarding]")) {
      const script = document.createElement("script");
      script.src = `${base}js/master-onboarding-form-v1.js`;
      script.dataset.masterOnboarding = "true";
      script.onerror = () => setError("A regisztrációs űrlapot nem sikerült betölteni. Frissítsd az oldalt.");
      document.head.append(script);
    }
  }, [base]);
  return <>
    {error && <p role="alert">{error}</p>}
    {createElement("szakmester-registration-form", {
      // React 19 assigns known custom-element props as properties; native `base` is getter-only.
      ref: (element: HTMLElement | null) => { element?.setAttribute("base", base); },
    })}
  </>;
}