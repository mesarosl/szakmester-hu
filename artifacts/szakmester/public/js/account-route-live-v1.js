/* Routes from the older hash-routed public bundle to the real account forms. */
(() => {
  "use strict";
  function routeToAccount() {
    const hash = window.location.hash;
    const match = /^#\/regisztracio\/(mester|megrendelo)(?:[?#]|$)/.exec(hash);
    if (!match) return;
    const role = match[1] === "mester" ? "master" : "megrendelo";
    const target = new URL("/account-jelentkezes.php", window.location.origin);
    target.searchParams.set("role", role);
    window.location.replace(target.href);
  }
  window.addEventListener("hashchange", routeToAccount);
  routeToAccount();
})();