(() => {
  "use strict";
  const script = document.currentScript;
  const url = new URL("../js/master-onboarding-form-v1.js", script.src);
  url.searchParams.set("registration", script.dataset.registrationVersion);
  import(url.href).catch((error) => {
    console.error("A mesteradatlap betöltése sikertelen.", error);
    const host = document.querySelector("szakmester-registration-form");
    if (host) {
      const message = document.createElement("p");
      message.setAttribute("role", "alert");
      message.textContent = "Az adatlap nem tölthető be. Kérjük, frissítse az oldalt.";
      host.appendChild(message);
    }
  });
})();
