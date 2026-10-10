/** Test login without exposing owner credentials or cookies; writes private Playwright state. */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const target = resolve(process.argv[2] || "/tmp/adriagroup-owner-browser.json");
if (!target.startsWith("/tmp/") || !process.env.ADRIAGROUP_OWNER_PASSWORD) {
  throw new Error("Privát tesztállomány és tulajdonosi titok szükséges.");
}
const url = "https://www.szakmester.hu/admin/adriagroup-nexus.php?view=database";
let cookie = "";
const updateCookie = response => {
  for (const item of response.headers.getSetCookie()) {
    if (item.startsWith("adr_nexus_owner=")) cookie = item.split(";")[0];
  }
};
try {
  let response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  updateCookie(response);
  let page = await response.text();
  const csrf = page.match(/name="csrf" value="([a-f0-9]{64})"/)?.[1];
  if (response.status !== 200 || !csrf || !cookie) throw new Error();
  response = await fetch(url, { method: "POST", redirect: "manual", signal: AbortSignal.timeout(25000),
    headers: { Cookie: cookie, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ action: "login", csrf, owner_password: process.env.ADRIAGROUP_OWNER_PASSWORD }) });
  updateCookie(response);
  page = await response.text();
  if (response.status !== 200 || !page.includes('name="DB_HOST"') || !page.includes('name="DB_PASS"')) throw new Error();
  // Check the password field, not arbitrary substrings: username/password may coincide.
  if (!page.includes("Ellenőrzésre vár")) throw new Error();
  for (const name of ["DB_HOST", "DB_NAME", "DB_USER", "DB_PASS"]) {
    const tag = page.match(new RegExp('<input[^>]*name="' + name + '"[^>]*>'))?.[0];
    if (!tag || !tag.includes("required") || (name === "DB_PASS" && (tag.match(/value="([^"]*)"/)?.[1] || "") !== "")) throw new Error();
  }
  writeFileSync(target, JSON.stringify({ cookies: [{
    name: "adr_nexus_owner", value: cookie.slice("adr_nexus_owner=".length),
    domain: "www.szakmester.hu", path: "/admin/", httpOnly: true, secure: true,
    sameSite: "Strict", expires: -1,
  }], origins: [] }), { mode: 0o600 });
  // CSRF failure must never mutate config.
  response = await fetch(url, { method: "POST", redirect: "manual", signal: AbortSignal.timeout(25000),
    headers: { Cookie: cookie, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ action: "save-database", csrf: "invalid", DB_HOST: "csrf.invalid",
      DB_NAME: "test", DB_USER: "test", DB_PASS: "not-a-real-secret" }) });
  page = await response.text();
  if (response.status !== 403 || !page.includes("Érvénytelen vagy lejárt űrlap")) throw new Error();
  console.log("Éles tulajdonosi képernyő: korábbi adatok előtölthetők, a jelszó üres; nincs betöltéskori PDO-próba; hibás CSRF elutasítva.");
} catch {
  console.error("A tulajdonosi beállítófolyamat ellenőrzése nem sikerült; titkokat nem naplóztunk.");
  process.exitCode = 1;
}
