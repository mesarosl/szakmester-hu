"use strict";
const fs = require("node:fs/promises");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const root = "/szakmester.hu/public_html";
const base = "artifacts/szakmester/public/";
const protectedNames = ["php/hu-public-masters.php","php/map-activity.php","admin/index.php","php/worker-account-core.php","php/master-suite-core.php","php/market-commerce.php","data/categories.json","services/PremiumShopCatalog.php"];
const mainNames = ["js/map-finder.js","js/hu-public-repair.js","index.html","js/platform-shell-v1.js"];
function huBlock(text) {
  const marker = "/* HU-only county overview. Existing role-specific searches remain available. */";
  const a = text.indexOf(marker), b = text.indexOf("})(window);", a);
  if (a < 0 || b < a || text.indexOf(marker, a + 1) >= 0) throw Error("Ambiguous HU map boundary");
  return { a, b: b + 11, text: text.slice(a, b + 11) };
}
(async () => {
  let c = await connect();
  async function retry(operation) {
    for (let attempt=0;;attempt++) {
      try { return await operation(); }
      catch(error) {
        if(attempt>=2||!/timeout|socket|econn|eof/i.test(error.message||""))throw error;
        c.close();c=await connect();
        console.log("Reconnected after interrupted FTP transfer.");
      }
    }
  }
  const liveRead = path => retry(()=>read(c,path));
  const metadata = async name => ({size:await retry(()=>c.size(root+"/"+name)),modified:(await retry(()=>c.lastMod(root+"/"+name))).toISOString()});
  try {
    if (process.argv[2] === "--prepare") {
      const dir = await fs.mkdtemp("/tmp/hu-compact-master-search-release-");
      await fs.chmod(dir, 0o700);
      const baseline = { files: {}, protected: {} };
      for (const name of mainNames) {
        const content = await read(c, root + "/" + name);
        if (!content) throw Error("Missing baseline " + name);
        baseline.files[name] = sha(content);
        await fs.writeFile(dir + "/" + name.replaceAll("/", "__"), content, { mode: 0o600 });
        if (name.endsWith(".js")) {
          const local = await fs.readFile(base + name);
          console.log(name + " live/local match: " + (sha(content) === sha(local)));
        }
      }
      for (const name of protectedNames) {
        const content = await read(c, root + "/" + name);
        if (!content) throw Error("Missing protected file " + name);
        baseline.protected[name] = sha(content);
      }
      await fs.writeFile(dir + "/manifest.json", JSON.stringify(baseline), { mode: 0o600 });
      console.log("Prepared: " + dir);
      return;
    }
    if (process.argv[2] !== "--live" || !/^\/tmp\/hu-compact-master-search-release-[\w-]+$/.test(process.argv[3] || "")) throw Error("Use --prepare, then --live <prepared directory> [new JS/CSS paths]");
    const dir = process.argv[3], baseline = JSON.parse(await fs.readFile(dir + "/manifest.json", "utf8"));
    const afterRelease=process.argv.includes("--after-release");
    const originals={};
    for(const name of mainNames){
      const key=name.replaceAll("/","__");
      let content;
      if(afterRelease){try{content=await fs.readFile(dir+"/"+key+".next");}catch{}}
      if(!content)content=await fs.readFile(dir+"/"+key);
      originals[name]=content;
      if(afterRelease)baseline.files[name]=sha(content);
    }
    const plans = [];
    const add = (name, next) => { if (!plans.some(p => p.name === name)) plans.push({ name, next, expected: baseline.files[name] ?? null }); };
    const mapLive = originals["js/map-finder.js"].toString();
    const mapSource = await fs.readFile(base + "js/map-finder.js", "utf8");
    const old = huBlock(mapLive);
    add("js/map-finder.js", Buffer.from(mapLive.slice(0, old.a) + huBlock(mapSource).text + mapLive.slice(old.b)));
    add("js/hu-public-repair.js", await fs.readFile(base + "js/hu-public-repair.js"));
    for (const name of process.argv.slice(4).filter(arg=>arg!=="--after-release")) {
      if (!/^(js|css)\/hu-master-search-[a-z0-9-]+\.(js|css)$/.test(name)) throw Error("Unexpected extra asset " + name);
      add(name, await fs.readFile(base + name));
    }
    const versions = Object.fromEntries(plans.map(p => [p.name, sha(p.next).slice(0,16)]));
    function bust(text) {
      for (const [name, version] of Object.entries(versions)) {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        text = text.replace(new RegExp(escaped + "\\?(?:v=)?[a-zA-Z0-9._-]+(?=[\"'\\s<>])", "g"), name + "?v=" + version);
      }
      return text;
    }
    for (const p of plans) if (p.name.endsWith(".js")) p.next = Buffer.from(bust(p.next.toString()));
    // Recalculate versions after any dependency URL change.
    for (const p of plans) versions[p.name] = sha(p.next).slice(0,16);
    const shellBefore = originals["js/platform-shell-v1.js"];
    const shell = Buffer.from(bust(shellBefore.toString()));
    if (!shell.equals(shellBefore)) add("js/platform-shell-v1.js", shell);
    versions["js/platform-shell-v1.js"] = sha(shell).slice(0,16);
    add("index.html", Buffer.from(bust(originals["index.html"].toString())));
    for (const p of plans) {
      if(sha(p.next)===p.expected)continue;
      if (p.name.endsWith(".js")) execFileSync("node", ["--check"], { input: p.next });
      if (p.name.endsWith(".css") && !p.next.length) throw Error("Empty stylesheet");
      const current = await liveRead(root + "/" + p.name);
      if ((current ? sha(current) : null) !== p.expected) throw Error("Concurrent change; no upload: " + p.name);
      await fs.writeFile(dir + "/" + p.name.replaceAll("/", "__") + ".next", p.next, {mode:0o600});
    }
    // Only allow-listed UI assets are ever written. Metadata guards avoid repeatedly
    // downloading large private administration code over unreliable data sockets.
    const protectedMetadata={};
    for (const name of Object.keys(baseline.protected)) protectedMetadata[name]=await metadata(name);
    console.log("Preflight UI hashes and protected-file metadata verified.");
    for (const p of plans) {
      if(sha(p.next)===p.expected)continue;
      const stage = root + "/" + p.name + ".compact-master-stage";
      console.log("Staging " + p.name);
      try {
        await retry(()=>c.uploadFrom(Readable.from(p.next), stage));
        if (sha(await liveRead(stage)) !== sha(p.next)) throw Error("Stage mismatch");
        await c.rename(stage, root + "/" + p.name);
        if (sha(await liveRead(root + "/" + p.name)) !== sha(p.next)) throw Error("Readback mismatch");
      } finally { await c.remove(stage, true).catch(() => {}); }
      console.log("Verified " + p.name);
    }
    for (const [name, previous] of Object.entries(protectedMetadata)) if(JSON.stringify(await metadata(name))!==JSON.stringify(previous))throw Error("Protected file changed: "+name);
    console.log("PASS targeted HU master search release; protected data, accounts, APIs and catalog unchanged.");
  } finally { c.close(); }
})().catch(e => { console.error(e.message); process.exitCode=1; });
