/**
 * Keep the helper panel aligned to the actually visible mobile viewport,
 * including the visual viewport exposed when a software keyboard is open.
 *
 * The host receives data-viewport-mobile, data-vv-short and data-keyboard-open
 * attributes plus --helper-vv-top / --helper-vv-height CSS properties.
 */
export function installHelperViewport({ host, panel, input, root }) {
  if (!host || !panel || !input) {
    throw new TypeError("installHelperViewport requires host, panel and input");
  }

  const viewport = window.visualViewport || null;
  const originalChildren = [...panel.children];
  const form = input.closest("form");
  let middle = panel.querySelector(":scope > .viewport-middle");
  const hadMiddle = Boolean(middle);
  if (!middle) {
    const header = panel.querySelector(":scope > .box-header");
    const characters = panel.querySelector(":scope > .characters");
    if (!header || !characters || !form) {
      throw new TypeError("Helper panel must contain its header, portraits and input form");
    }
    middle = panel.ownerDocument.createElement("div");
    middle.className = "viewport-middle";
    for (const child of [...panel.children]) {
      if (child !== header && child !== characters && child !== form) middle.append(child);
    }
    panel.replaceChildren(header, characters, middle, form);
  }
  let normalHeight = Math.max(window.innerHeight || 0, viewport?.height || 0);
  let frame = 0;
  let destroyed = false;

  const activeInput = () =>
    document.activeElement === input || root?.activeElement === input;

  const update = () => {
    if (destroyed) return;
    const width = viewport?.width || window.innerWidth || 0;
    const height = viewport?.height || window.innerHeight || 0;
    const top = viewport?.offsetTop || 0;
    const mobile = width <= 600;
    const focused = activeInput();

    if (!focused) normalHeight = Math.max(normalHeight, height, window.innerHeight || 0);
    const keyboardOpen = mobile && focused && normalHeight - height > 110;

    host.toggleAttribute("data-viewport-mobile", mobile);
    host.toggleAttribute("data-vv-short", mobile && (height <= 480 || keyboardOpen));
    host.toggleAttribute("data-vv-tiny", mobile && keyboardOpen && height <= 400);
    host.toggleAttribute("data-keyboard-open", keyboardOpen);
    host.style.setProperty("--helper-vv-top", `${Math.max(0, top)}px`);
    host.style.setProperty("--helper-vv-height", `${Math.max(1, height)}px`);
    host.style.setProperty("--helper-vv-left", `${Math.max(0, viewport?.offsetLeft || 0)}px`);
    host.style.setProperty("--helper-vv-width", `${Math.max(1, width)}px`);

    // The host is fixed and sized against the visual viewport; avoid scrolling
    // the page or moving focus, which can fight browser keyboard behavior.
  };

  const scheduleUpdate = () => {
    if (destroyed || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };

  const onOrientationChange = () => {
    // A portrait-to-landscape change is a new natural viewport baseline.
    normalHeight = Math.max(window.innerHeight || 0, viewport?.height || 0);
    scheduleUpdate();
  };

  window.addEventListener("resize", scheduleUpdate, { passive: true });
  window.addEventListener("orientationchange", onOrientationChange, { passive: true });
  viewport?.addEventListener("resize", scheduleUpdate, { passive: true });
  viewport?.addEventListener("scroll", scheduleUpdate, { passive: true });
  input.addEventListener("focus", scheduleUpdate);
  input.addEventListener("blur", scheduleUpdate);
  update();

  return {
    update,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("orientationchange", onOrientationChange);
      viewport?.removeEventListener("resize", scheduleUpdate);
      viewport?.removeEventListener("scroll", scheduleUpdate);
      input.removeEventListener("focus", scheduleUpdate);
      input.removeEventListener("blur", scheduleUpdate);
      host.removeAttribute("data-viewport-mobile");
      host.removeAttribute("data-vv-short");
      host.removeAttribute("data-vv-tiny");
      host.removeAttribute("data-keyboard-open");
      host.style.removeProperty("--helper-vv-top");
      host.style.removeProperty("--helper-vv-height");
      host.style.removeProperty("--helper-vv-left");
      host.style.removeProperty("--helper-vv-width");
      if (!hadMiddle) panel.replaceChildren(...originalChildren);
    }
  };
}
