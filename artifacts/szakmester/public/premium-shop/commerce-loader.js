(() => {
  "use strict";
  const script = document.currentScript;
  const url = new URL("../js/market-commerce.js", script.src);
  url.searchParams.set("checkout", script.dataset.commerceVersion);
  import(url.href).catch((error) => {
    console.error("A kosár betöltése sikertelen.", error);
    const message = document.createElement("p");
    message.setAttribute("role", "alert");
    message.textContent = "A kosár nem tölthető be. Kérjük, frissítse az oldalt.";
    (document.querySelector(".sm-market-tools") || document.querySelector("main")).append(message);
  });
})();
