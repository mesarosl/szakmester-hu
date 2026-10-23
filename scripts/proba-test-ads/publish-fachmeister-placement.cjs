"use strict";
// Deliberately narrow release: only native fixture JS, its references and the
// existing AT output-filter reference. No frontend bundle, profile, catalogue,
// account, admin or other country's document is uploaded.
const fs = require("node:fs/promises");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const root = "/fachmeister.eu/public_html/";
const apply = process.argv.includes("--apply");
const out = "generated-artifacts/fachmeister-proba-placement";
function once(source, old, replacement) {
  if (source.split(old).length !== 2) throw Error("Ambiguous placement release reference");
  return source.replace(old, replacement);
}
function guardName(name) {
  if (!/^(?:index\.(?:html|php)|js\/proba-test-ads(?:-at-[a-f0-9]{16})?\.js|js\/at-public-runtime-[a-f0-9]{16}\.js|php\/at-frontend-assets-[a-f0-9]{16}\.php)$/.test(name)) {
    throw Error("Outside narrow placement release scope");
  }
}
(async () => {
  await fs.mkdir(out, { recursive: true });
  const reviewed = apply ? JSON.parse(await fs.readFile(out + "/plan.json", "utf8")) : null;
  const code = await fs.readFile("artifacts/fachmeister/public/js/proba-test-ads.js");
  execFileSync("node", ["--check"], { input: code });
  const jsName = "js/proba-test-ads-at-" + sha(code).slice(0, 16) + ".js";
  const runtime = await fs.readFile("artifacts/fachmeister/public/js/at-public-runtime.js");
  execFileSync("node", ["--check"], { input: runtime });
  const runtimeName = "js/at-public-runtime-" + sha(runtime).slice(0, 16) + ".js";
  const client = await connect();
  try {
    const dispatcher = await read(client, root + "index.php");
    const entry = await read(client, root + "index.html");
    if (!dispatcher || !entry) throw Error("Public entry baseline unavailable");
    const oldHelperName = dispatcher.toString().match(
      /\/\* AT_FRONTEND_ENTRY_START \*\/\s*require_once __DIR__ \. '\/(php\/at-frontend-assets-[a-f0-9]{16}\.php)'/
    )?.[1];
    if (!oldHelperName) throw Error("Existing isolated AT release filter not found");
    const oldHelper = await read(client, root + oldHelperName);
    if (!oldHelper) throw Error("AT output-filter baseline missing");
    const helperSource = oldHelper.toString();
    const oldDemo = [...helperSource.matchAll(/base64_decode\('([^']+)', true\)/g)]
      .map(match => ({ encoded: match[1], decoded: Buffer.from(match[1], "base64").toString() }))
      .filter(item => /^\/js\/proba-test-ads-at-[a-f0-9]{16}\.js$/.test(item.decoded));
    if (oldDemo.length !== 1) throw Error("Ambiguous old Austrian native fixture");
    const oldRuntime = [...helperSource.matchAll(/base64_decode\('([^']+)', true\)/g)]
      .map(match => ({ encoded: match[1], decoded: Buffer.from(match[1], "base64").toString() }))
      .filter(item => /^\/js\/at-public-runtime-[a-f0-9]{16}\.js$/.test(item.decoded));
    if (oldRuntime.length !== 1) throw Error("Ambiguous old Austrian runtime");
    const newHelper = Buffer.from(once(once(helperSource, oldDemo[0].encoded,
      Buffer.from("/" + jsName).toString("base64")), oldRuntime[0].encoded,
      Buffer.from("/" + runtimeName).toString("base64")));
    const helperName = "php/at-frontend-assets-" + sha(newHelper).slice(0, 16) + ".php";
    const nextDispatcher = Buffer.from(once(dispatcher.toString(), oldHelperName, helperName));
    const entrySource = entry.toString();
    const refs = entrySource.match(/\/js\/proba-test-ads\.js\?v=[^"'<> ]+/g) || [];
    if (refs.length !== 1) throw Error("Ambiguous root native fixture reference");
    const nextEntry = Buffer.from(once(entrySource, refs[0],
      "/js/proba-test-ads.js?v=" + sha(code).slice(0, 12)));
    for (const php of [newHelper, nextDispatcher]) execFileSync("php", ["-l"], { input: php });
    const plans = [
      { name: jsName, before: await read(client, root + jsName), next: code },
      { name: runtimeName, before: await read(client, root + runtimeName), next: runtime },
      { name: helperName, before: await read(client, root + helperName), next: newHelper },
      { name: "js/proba-test-ads.js", before: await read(client, root + "js/proba-test-ads.js"), next: code },
      { name: "index.html", before: entry, next: nextEntry },
      { name: "index.php", before: dispatcher, next: nextDispatcher },
    ];
    for (const item of plans) {
      guardName(item.name);
      if (!item.before && !/-(?:at-)?[a-f0-9]{16}\.(?:js|php)$/.test(item.name)) throw Error("Missing existing alias/entry");
      if (item.name !== "js/proba-test-ads.js" && item.name.startsWith("js/") &&
          item.before && !item.before.equals(item.next)) throw Error("Immutable native asset collision");
      if (item.name.startsWith("php/") && item.before && !item.before.equals(item.next)) throw Error("Immutable helper collision");
      if (reviewed) {
        const expected = reviewed.files.find(row => row.name === item.name);
        if (!expected || expected.before !== (item.before ? sha(item.before) : null) ||
            expected.after !== sha(item.next)) throw Error("Release differs from reviewed dry-run baseline");
      }
      if (item.before && item.before.equals(item.next)) continue;
      const flat = item.name.replaceAll("/", "__");
      if (item.before) await fs.writeFile(out + "/before-" + flat, item.before);
      await fs.writeFile(out + "/after-" + flat, item.next);
    }
    const protectedNames = ["at/index.html", "de/index.html", "css/proba-test-ads.css", "data/proba-test-ads.json"];
    const protectedRows = [];
    for (const name of protectedNames) protectedRows.push({ name, bytes: await read(client, root + name) });
    if (apply) {
      for (const item of plans) {
        if (item.before?.equals(item.next)) continue;
        const current = await read(client, root + item.name);
        if ((current ? sha(current) : null) !== (item.before ? sha(item.before) : null)) throw Error("Concurrent live change: " + item.name);
        const stage = root + item.name + ".placement-stage";
        try {
          await client.uploadFrom(Readable.from(item.next), stage);
          if (sha(await read(client, stage)) !== sha(item.next)) throw Error("Stage verification failed");
          await client.rename(stage, root + item.name);
          if (sha(await read(client, root + item.name)) !== sha(item.next)) throw Error("Live byte verification failed");
        } finally { await client.remove(stage).catch(() => {}); }
      }
      for (const row of protectedRows) {
        const bytes = await read(client, root + row.name);
        if ((bytes ? sha(bytes) : null) !== (row.bytes ? sha(row.bytes) : null)) throw Error("Protected public content changed: " + row.name);
      }
    }
    const receipt = { applied: apply, at: new Date().toISOString(), jsName, helperName, runtimeName,
      files: plans.map(item => ({ name: item.name, before: item.before ? sha(item.before) : null, after: sha(item.next) })),
      protected: protectedRows.map(row => ({ name: row.name, sha256: row.bytes ? sha(row.bytes) : null })) };
    await fs.writeFile(out + (apply ? "/release.json" : "/plan.json"), JSON.stringify(receipt, null, 2));
    console.log(JSON.stringify({ applied: apply, jsName, helperName, targets: plans.map(item => item.name), protectedUnchanged: apply }, null, 2));
  } finally { client.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
