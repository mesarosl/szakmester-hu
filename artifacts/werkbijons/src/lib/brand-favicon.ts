/** Use this site's letters; keep the initial icon when animation is unwanted. */
export function startBrandFavicon() {
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!icon || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const original = icon.href;
  const originalType = icon.type;
  const letters = Array.from("WERKBIJONS");
  let index = 0;
  function render() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><text x="32" y="35" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="54" font-weight="900" paint-order="stroke fill" stroke="#0f1f4a" stroke-width="3" fill="#f97316">${letters[index]}</text></svg>`;
    icon!.type = "image/svg+xml";
    icon!.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  render();
  const timer = window.setInterval(() => {
    if (document.hidden) return;
    index = (index + 1) % letters.length;
    render();
  }, 850);
  return () => {
    window.clearInterval(timer);
    icon.href = original;
    icon.type = originalType;
  };
}