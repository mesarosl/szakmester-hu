(() => {
  "use strict";
  const slider = document.querySelector("[data-market-slider]");
  if (!slider) return;
  const slides = [...slider.querySelectorAll("[data-market-slide]")];
  const dots = [...slider.querySelectorAll("[data-market-dot]")];
  const pause = slider.querySelector("[data-market-pause]");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0, timer = 0, hovered = false, focused = false, paused = motion.matches, started = false;
  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, n) => {
      slide.classList.toggle("is-active", n === index);
      slide.setAttribute("aria-hidden", String(n !== index));
      slide.inert = n !== index;
    });
    dots.forEach((dot, n) => dot.setAttribute("aria-current", String(n === index)));
  }
  function sync() {
    const run = (!motion.matches || started) && !paused && !hovered && !focused && !document.hidden;
    if (!run && timer) { clearInterval(timer); timer = 0; }
    if (run && !timer) timer = setInterval(() => show(index + 1), 6000);
    pause.textContent = paused ? "Folytatás" : "Szünet";
    pause.setAttribute("aria-label", paused ? "Diavetítés folytatása" : "Diavetítés szüneteltetése");
  }
  slider.querySelector("[data-market-prev]").addEventListener("click", () => show(index - 1));
  slider.querySelector("[data-market-next]").addEventListener("click", () => show(index + 1));
  dots.forEach(dot => dot.addEventListener("click", () => show(Number(dot.dataset.marketDot))));
  pause.addEventListener("click", () => { paused = !paused; started = true; sync(); });
  slider.addEventListener("pointerenter", () => { hovered = true; sync(); });
  slider.addEventListener("pointerleave", () => { hovered = false; sync(); });
  slider.addEventListener("focusin", () => { focused = true; sync(); });
  slider.addEventListener("focusout", () => requestAnimationFrame(() => { focused = slider.contains(document.activeElement); sync(); }));
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener?.("change", sync);
  show(0);
  sync();
})();
