/* Edit only the confirmed stale public banner fields through the existing admin form. */
const fs = require("node:fs/promises");
const origin = "https://www.szakmester.hu";
const cookies = new Map();
function decode(value) {
  return value.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}
const attr = (tag, name) => {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
  return match ? decode(match[1] ?? match[2]) : null;
};
async function request(url, options = {}) {
  const response = await fetch(url, { ...options, redirect: "manual", headers: {
    ...options.headers, Cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join("; "),
  } });
  for (const header of response.headers.getSetCookie()) {
    const pair = header.split(";", 1)[0], split = pair.indexOf("=");
    cookies.set(pair.slice(0, split), pair.slice(split + 1));
  }
  return response;
}
async function records() {
  const response = await fetch(`${origin}/api/banners.php`, { cache: "no-store" });
  if (!response.ok) throw Error("Public banner read failed");
  return response.json();
}
async function run() {
  if (!process.env.SZAKMESTER_ADMIN_NEW_PASSWORD) throw Error("Admin secret unavailable");
  const before = await records();
  const target = before.find(record => typeof record.body === "string" && record.body.includes("149 szakmakategória"));
  if (!target) { console.log("No stale 149-category banner found; nothing changed"); return; }
  const login = await request(`${origin}/admin/`, { method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ login_role: "admin", login_pw: process.env.SZAKMESTER_ADMIN_NEW_PASSWORD }) });
  if (![302, 303].includes(login.status) || !cookies.size) throw Error("Admin authentication failed");
  const page = await request(`${origin}/admin/?tab=banners&action=edit&id=${encodeURIComponent(target.id)}`);
  if (!page.ok) throw Error("Banner editor unavailable");
  const html = await page.text();
  const form = [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/gi)]
    .map(match => match[0]).find(text => /name=["']body["']/.test(text) && /name=["']_bannerCsrf["']/.test(text));
  if (!form) throw Error("Exact banner edit form not found");
  const params = new URLSearchParams();
  for (const match of form.matchAll(/<input\b[^>]*>/gi)) {
    const tag = match[0], name = attr(tag, "name"), type = (attr(tag, "type") || "text").toLowerCase();
    if (!name || ["file", "submit", "button"].includes(type)) continue;
    if (["checkbox", "radio"].includes(type) && !/\bchecked\b/i.test(tag)) continue;
    params.append(name, attr(tag, "value") ?? "");
  }
  for (const match of form.matchAll(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/gi)) {
    const name = attr(match[1], "name");
    if (name) params.set(name, decode(match[2]));
  }
  for (const match of form.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)) {
    const name = attr(match[1], "name");
    const options = [...match[2].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)];
    const selected = options.find(option => /\bselected\b/i.test(option[1])) ?? options[0];
    if (name && selected) params.set(name, attr(selected[1], "value") ?? decode(selected[2]));
  }
  if (params.get("body") !== target.body || !params.get("_bannerCsrf")) throw Error("Editor does not match reviewed banner");
  for (const key of ["body", "metaDescription"]) {
    if (params.has(key)) params.set(key, params.get(key).replaceAll("149 szakmakategória", "139 szakmakategória"));
  }
  if (JSON.stringify(await records()) !== JSON.stringify(before)) throw Error("Banner changed concurrently");
  const backup = await fs.mkdtemp("/tmp/hu-banner-count-");
  await fs.chmod(backup, 0o700);
  await fs.writeFile(`${backup}/before.json`, JSON.stringify(before), { mode: 0o600 });
  const formTag = form.slice(0, form.indexOf(">") + 1);
  const action = attr(formTag, "action") || "?tab=banners&action=save";
  const endpoint = new URL(action, `${origin}/admin/?tab=banners`);
  if (endpoint.origin !== origin || !endpoint.pathname.startsWith("/admin/")) throw Error("Unexpected save endpoint");
  const saved = await request(endpoint.href, { method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: params });
  if (![200, 302, 303].includes(saved.status)) throw Error("Banner save failed");
  const after = await records();
  const expected = structuredClone(before);
  const expectedTarget = expected.find(record => record.id === target.id);
  for (const key of ["body", "metaDescription"]) {
    if (typeof expectedTarget[key] === "string") expectedTarget[key] = expectedTarget[key].replaceAll("149 szakmakategória", "139 szakmakategória");
  }
  if (JSON.stringify(after) !== JSON.stringify(expected)) throw Error("Banner readback differs from the two intended fields; inspect private backup");
  console.log("HU banner corrected and verified: only body and metaDescription changed to 139");
}
if (require.main === module) run().catch(error => { console.error(error.message); process.exitCode = 1; });