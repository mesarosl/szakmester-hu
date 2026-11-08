(() => {
  "use strict";
  const script = document.currentScript;
  const url = new URL("../js/master-suite-market.js", script.src);
  url.searchParams.set("catalog", script.dataset.catalogVersion);
  import(url.href).catch((error) => {
    console.error("A terméklista betöltése sikertelen.", error);
    const results = document.getElementById("market-results");
    if (results) {
      const message = document.createElement("p");
      message.setAttribute("role", "alert");
      message.textContent = "A terméklista nem tölthető be. Kérjük, frissítse az oldalt.";
      results.replaceChildren(message);
    }
  });
})();
