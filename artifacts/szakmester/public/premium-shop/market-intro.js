(() => {
  "use strict";
  const slider = document.querySelector("[data-market-slider]");
  if (!slider) return;

  const images = [...slider.querySelectorAll("[data-market-image]")];
  const previous = slider.querySelector("[data-market-prev]");
  const next = slider.querySelector("[data-market-next]");
  const pause = slider.querySelector("[data-market-pause]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const updateTokens = new WeakMap();
  let imageSet = 0;
  let timer = 0;
  let hovered = false;
  let focused = false;
  let paused = motion.matches;
  let explicitlyStarted = false;

  function showPhotoSet(nextSet) {
    imageSet = (nextSet + 2) % 2;
    const frameName = imageSet === 0 ? "One" : "Two";

    images.forEach((image) => {
      const source = image.dataset[`frame${frameName}`];
      const alt = image.dataset[`alt${frameName}`];
      if (!source || image.getAttribute("src") === source) return;

      const token = (updateTokens.get(image) || 0) + 1;
      updateTokens.set(image, token);
      const preload = new Image();
      const applyImage = () => {
        if (updateTokens.get(image) !== token) return;
        image.classList.add("is-changing");
        image.src = source;
        image.alt = alt || "";
        requestAnimationFrame(() => image.classList.remove("is-changing"));
      };
      preload.onload = applyImage;
      preload.onerror = applyImage;
      preload.src = source;
    });
  }

  function syncTimer() {
    const allowed = !motion.matches || explicitlyStarted;
    const shouldRun = allowed && !paused && !hovered && !focused && !document.hidden;
    if (!shouldRun && timer) {
      window.clearInterval(timer);
      timer = 0;
    }
    if (shouldRun && !timer) {
      timer = window.setInterval(() => showPhotoSet(imageSet + 1), 6000);
    }
    pause.textContent = paused ? "Folytatás" : "Szünet";
    pause.setAttribute("aria-label", paused ? "Képek váltásának folytatása" : "Képek váltásának szüneteltetése");
  }

  previous.addEventListener("click", () => showPhotoSet(imageSet - 1));
  next.addEventListener("click", () => showPhotoSet(imageSet + 1));
  pause.addEventListener("click", () => {
    paused = !paused;
    if (!paused) explicitlyStarted = true;
    syncTimer();
  });
  slider.addEventListener("pointerenter", () => {
    hovered = true;
    syncTimer();
  });
  slider.addEventListener("pointerleave", () => {
    hovered = false;
    syncTimer();
  });
  slider.addEventListener("focusin", () => {
    focused = true;
    syncTimer();
  });
  slider.addEventListener("focusout", () => {
    window.requestAnimationFrame(() => {
      focused = slider.contains(document.activeElement);
      syncTimer();
    });
  });
  document.addEventListener("visibilitychange", syncTimer);
  motion.addEventListener?.("change", syncTimer);
  syncTimer();
})();
