(() => {
  "use strict";
  const mobileToggle = document.querySelector('.site-mobile-navigation-toggle[aria-controls="paused-mobile-navigation"]');
  const mobileNavigation = document.getElementById("paused-mobile-navigation");
  const registrationToggle = document.querySelector('button[aria-controls="paused-registration-options"]');
  const registrationOptions = document.getElementById("paused-registration-options");

  const setExpanded = (button, panel, expanded) => {
    if (!button || !panel) return;
    panel.hidden = !expanded;
    if (panel.id === "paused-mobile-navigation") {
      panel.classList.toggle("hidden", !expanded);
    }
    button.setAttribute("aria-expanded", String(expanded));
  };
  mobileToggle?.addEventListener("click", () => {
    const expanded = mobileToggle.getAttribute("aria-expanded") !== "true";
    setExpanded(mobileToggle, mobileNavigation, expanded);
  });
  registrationToggle?.addEventListener("click", () => {
    const expanded = registrationToggle.getAttribute("aria-expanded") !== "true";
    setExpanded(registrationToggle, registrationOptions, expanded);
  });
  document.addEventListener("click", (event) => {
    if (registrationOptions && !registrationOptions.hidden
      && !registrationOptions.contains(event.target)
      && !registrationToggle?.contains(event.target)) {
      setExpanded(registrationToggle, registrationOptions, false);
    }
    if (mobileNavigation && !mobileNavigation.classList.contains("hidden")
      && !mobileNavigation.contains(event.target)
      && !mobileToggle?.contains(event.target)) {
      setExpanded(mobileToggle, mobileNavigation, false);
      mobileNavigation.classList.add("hidden");
    }
    if (mobileNavigation?.contains(event.target.closest?.("a"))) {
      setExpanded(mobileToggle, mobileNavigation, false);
      mobileNavigation.classList.add("hidden");
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    setExpanded(registrationToggle, registrationOptions, false);
    if (mobileNavigation) {
      setExpanded(mobileToggle, mobileNavigation, false);
      mobileNavigation.classList.add("hidden");
    }
  });
  window.matchMedia("(min-width: 768px)").addEventListener?.("change", (event) => {
    if (!event.matches || !mobileNavigation) return;
    setExpanded(mobileToggle, mobileNavigation, false);
    mobileNavigation.classList.add("hidden");
  });
})();
