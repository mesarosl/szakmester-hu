import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { routes } from "./route-manifest.mjs";

// Rendering checks only: effects do not run and no votes or leads are submitted.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = "/werkbijons/";
const server = await createServer({
  root,
  base,
  configFile: path.join(root, "vite.config.ts"),
  server: { middlewareMode: true },
  appType: "custom",
});
const previousWindow = globalThis.window;
try {
  globalThis.window = {
    location: new URL(`https://layout-check.invalid${base}`),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  };
  const { default: App } = await server.ssrLoadModule("/src/App.tsx");
  for (const route of ["", ...routes, "niet-bestaande-pagina"]) {
    const query = {
      vakmensen: "?zoekterm=schilderwerk&provincie=Utrecht&postcode=1234AB&straat=Kerkstraat",
      klussenmarkt: "?zoekterm=renovatie&provincie=Noord-Holland&plaats=Amsterdam&sorteer=oldest",
      werkzoekenden: "?zoekterm=techniek&provincie=Gelderland&workType=full,side&workerStatus=student",
    }[route] ?? "";
    globalThis.window.location = new URL(`https://layout-check.invalid${base}${route ? `${route}/` : ""}${query}`);
    const html = renderToStaticMarkup(React.createElement(App));
    assert.equal((html.match(/<footer\b/g) || []).length, 1, `${route}: exactly one shared footer`);
    assert.equal((html.match(/class="international-sisters"/g) || []).length, 1, `${route}: sister sites`);
    assert.equal((html.match(/class="international-vote"/g) || []).length, 1, `${route}: shared poll`);
    assert.equal((html.match(/id="insurance-heading"/g) || []).length, 1, `${route}: insurance information`);
    for (const target of routes) {
      assert.ok(html.includes(`href="${base}${target}/"`), `${route}: existing route link ${target}`);
    }
    assert.ok(html.includes("Een informatief platform in ontwikkeling voor Nederland."), `${route}: existing footer note`);
    assert.ok(html.includes('id="mobile-navigation"'), `${route}: consistent responsive navigation`);
    assert.ok(html.includes('aria-controls="registration-options"'), `${route}: registration dropdown`);
    if (route === "registratie") {
      assert.equal((html.match(/data-testid="link-register-role-/g) || []).length, 3, "three role-specific paused registration links");
    }
    if (route.startsWith("registratie/")) {
      assert.ok(html.includes("Inschrijving is niet beschikbaar") || html.includes("niet beschikbaar."), `${route}: registration stays paused`);
    }
    if (["vakmensen", "klussenmarkt", "werkzoekenden"].includes(route)) {
      assert.ok(html.includes(`data-testid="form-paused-search-${route}"`), `${route}: distinct paused search form`);
      assert.ok(html.includes(`data-testid="list-selected-filters-${route}"`), `${route}: URL filters displayed`);
      assert.ok(html.includes("ZOEKVOORKEUREN BEWAARD"), `${route}: explicit paused results`);
    }
    if (route === "vakmensen") {
      assert.ok(html.includes('value="Kerkstraat"'), `${route}: persisted legacy search and new street filters`);
      assert.ok(html.includes("select-disabled-category"), `${route}: NL category approval gate`);
    }
    if (route === "klussenmarkt") {
      assert.ok(html.includes('value="Amsterdam"') && html.includes('value="oldest"'), `${route}: persisted job location and order filters`);
    }
    if (route === "werkzoekenden") {
      assert.ok(html.includes('checked=""') && html.includes('value="student"'), `${route}: persisted work mode and profile status filters`);
      assert.ok(html.includes("select-worker-country"), `${route}: country filter remains limited to Netherlands`);
    }
    console.log(`Verified shared layout: ${route || "home"}`);
  }
} finally {
  globalThis.window = previousWindow;
  await server.close();
}