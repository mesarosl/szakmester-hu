/* Artifact-path-aware loader for development/static builds; live release uses hashed assets directly. */
(() => {
  const script = document.currentScript;
  if (!script) return;
  const base = new URL("../", script.src);
  fetch(new URL("home-tips-trial-manifest.json", base), { cache: "no-store" })
    .then(response => {
      if (!response.ok) throw new Error("A cetlis próba fájljai nem érhetők el.");
      return response.json();
    })
    .then(manifest => {
      if (manifest.site !== "szakmester.hu" || manifest.mode !== "labelled-visual-trial" ||
          !/^js\/home-tips-trial-[a-f0-9]{12}\.js$/.test(manifest.js) ||
          !/^css\/home-tips-trial-[a-f0-9]{12}\.css$/.test(manifest.css)) {
        throw new Error("Érvénytelen cetlis próba konfiguráció.");
      }
      const css = document.createElement("link");
      css.rel = "stylesheet"; css.href = new URL(manifest.css, base).href;
      document.head.append(css);
      const js = document.createElement("script");
      js.src = new URL(manifest.js, base).href; js.defer = true;
      document.body.append(js);
    })
    .catch(error => console.error("Szakmester cetlis próba:", error.message));
})();