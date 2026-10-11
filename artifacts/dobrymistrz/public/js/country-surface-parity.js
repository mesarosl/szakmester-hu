/* Marks existing public country shell nodes only; no content is moved/replaced. */
(() => {
  "use strict";
  if (window.CountrySurfaceParity) return;
  window.CountrySurfaceParity = true;

  const rootSelectors = [
    ".site",
    ".site-shell",
    ".mb-site",
    ".sos-shell",
    "[data-country-shell]",
    "[data-platform-shell]",
  ];
  const rootsSelector = rootSelectors.join(",");
  const headerSelectors = [
    ".header",
    ".site-header",
    ".mb-header",
    ".country-site-header",
    "header.w-full.z-50.sticky",
    "header.relative.z-50",
  ].join(",");
  const infoSelectors = [
    ".info-bar",
    ".info-strip",
    ".mb-status",
    ".country-info-strip",
    "[data-platform-info-strip]",
  ].join(",");
  function mark(root, selector, attribute) {
    root.querySelectorAll(selector).forEach((node) => {
      if (!node.hasAttribute(attribute)) node.setAttribute(attribute, "");
    });
  }

  function markFooter(root) {
    mark(root, ".footer,.mb-footer,.platform-site-footer", "data-network-shell-footer");
    root.querySelectorAll(":scope > footer").forEach((node) => {
      if (!node.hasAttribute("data-network-shell-footer")) {
        node.setAttribute("data-network-shell-footer", "");
      }
    });
  }

  function markShellParts(root) {
    root.setAttribute("data-network-shell-root", "");
    mark(root, headerSelectors, "data-network-shell-header");
    mark(root, infoSelectors, "data-network-shell-info");
    markFooter(root);
    mark(root, "main", "data-network-shell-main");

    /* These two shells use Tailwind-only InfoStrip markup and an unclassed
       desktop nav; mark the existing direct children without touching text. */
    root.querySelectorAll(":scope > div").forEach((node) => {
      if (node.classList.contains("w-full") && node.classList.contains("bg-[#f97316]")) {
        node.setAttribute("data-network-shell-info", "");
      }
    });
    root.querySelectorAll(":scope > header").forEach((header) => {
      header.querySelectorAll(":scope > nav").forEach((nav) => {
        nav.setAttribute("data-network-shell-nav", "");
      });
    });
  }

  function markShells() {
    document.querySelectorAll(rootsSelector).forEach((root) => {
      markShellParts(root);
    });

    /* React shell aliases without an explicit site wrapper (Fachmeister /
       Mojmajstor Layout): identify only the existing layout flex container. */
    document.querySelectorAll("#root > div").forEach((root) => {
      if (
         !(root.classList.contains("min-h-[100dvh]") || root.classList.contains("min-h-screen")) ||
        !root.classList.contains("flex") ||
        !root.classList.contains("flex-col")
      ) return;
      markShellParts(root);
    });
    const main = document.querySelector("main");
    const header = document.querySelector("header");
    const footer = document.querySelector("footer,.footer,.mb-footer,.site-footer");
    if (main && header && footer && !main.closest("[data-network-shell-root]")) {
      let root = main.parentElement;
      while (root && root !== document.body && !(root.contains(header) && root.contains(footer))) root = root.parentElement;
      if (root && root !== document.body && root !== document.documentElement) {
        markShellParts(root);
        header.setAttribute("data-network-shell-header", "");
        footer.setAttribute("data-network-shell-footer", "");
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", markShells, { once: true });
  } else {
    markShells();
  }

  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; markShells(); });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
