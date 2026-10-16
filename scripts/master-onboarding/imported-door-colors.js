/* Per-master colors; never writes global :root or changes another account. */
(() => {
  "use strict";
  const defaults = Object.freeze({ primary: "#f1c40f", secondary: "#2c3e50" });
  function hex(value) {
    if (typeof value !== "string" || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) throw Error("A mesterszínek #RRGGBB formátumú színek legyenek.");
    return value.length === 4 ? "#" + [...value.slice(1)].map(char => char + char).join("").toLowerCase() : value.toLowerCase();
  }
  function validate(colors) {
    if (!colors) return null;
    return { primary: hex(colors.primary), secondary: hex(colors.secondary) };
  }
  function foreground(color) {
    const channels = hex(color).slice(1).match(/../g).map(value => {
      const channel = parseInt(value, 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const luminance = channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
    return (luminance + .05) / .05 >= 1.05 / (luminance + .05) ? "#000000" : "#ffffff";
  }
  function fromPixels(pixels) {
    const buckets = new Map();
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 128) continue;
      const rgb = [pixels[i], pixels[i + 1], pixels[i + 2]];
      const key = rgb.map(value => Math.min(240, Math.round(value / 24) * 24)).join(",");
      const item = buckets.get(key) || { count: 0, sums: [0, 0, 0] };
      item.count++;
      rgb.forEach((value, index) => { item.sums[index] += value; });
      buckets.set(key, item);
    }
    const palette = [...buckets.values()].map(item => {
      const rgb = item.sums.map(value => Math.round(value / item.count));
      return { rgb, count: item.count, saturation: (Math.max(...rgb) - Math.min(...rgb)) / 255 };
    }).sort((a, b) => b.count * (1 + 3 * b.saturation) - a.count * (1 + 3 * a.saturation));
    if (!palette.length) throw Error("Az átlátszó logóból nem nyerhető ki szín. Válassza ki a két színt.");
    const primary = palette.find(item => item.saturation > .2) || palette.find(item => Math.min(...item.rgb) < 225) || palette[0];
    const secondary = palette.find(item => Math.hypot(...item.rgb.map((value, index) => value - primary.rgb[index])) > 120);
    const toHex = rgb => "#" + rgb.map(value => value.toString(16).padStart(2, "0")).join("");
    const primaryHex = toHex(primary.rgb);
    return { primary: primaryHex, secondary: secondary ? toHex(secondary.rgb) : foreground(primaryHex) === "#ffffff" ? "#f4f4f4" : defaults.secondary };
  }
  async function fromLogo(url) {
    const image = await new Promise((resolve, reject) => {
      const item = new Image();
      item.onload = () => resolve(item);
      item.onerror = () => reject(Error("A logóból nem olvashatók ki a színek. Válassza ki őket kézzel."));
      item.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw Error("A böngésző nem támogatja a logószínek kinyerését.");
    context.drawImage(image, 0, 0, 64, 64);
    return fromPixels(context.getImageData(0, 0, 64, 64).data);
  }
  function apply(element, colors) {
    colors = validate(colors);
    element.style.setProperty("--master-primary", colors.primary);
    element.style.setProperty("--master-secondary", colors.secondary);
    element.style.setProperty("--master-on-primary", foreground(colors.primary));
    element.style.setProperty("--master-on-secondary", foreground(colors.secondary));
  }
  window.SzakmesterDoorColors = { defaults, validate, foreground, fromPixels, fromLogo, apply };
})();
