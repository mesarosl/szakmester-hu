/** Narrow Szakmester-only release: private records and existing auth PHP are never uploaded. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex");

async function run() {
  const local = path.resolve(__dirname, "../../artifacts/szakmester/public");
  const remote = "/szakmester.hu/public_html";
  const backup = await fs.mkdtemp("/tmp/master-onboarding-release-");
  await fs.chmod(backup, 0o700);
  const client = new ftp.Client(60000);
  const changed = [];
  const read = async name => {
    const chunks = [];
    await client.downloadTo(new Writable({write(bytes, _, done) { chunks.push(bytes); done(); }}), remote + name);
    return Buffer.concat(chunks);
  };
  const exists = async name => {
    try { await client.size(remote + name); return true; }
    catch (error) { if (error.code === 550) return false; throw error; }
  };
  const upload = async (name, bytes, before) => {
    const current = await exists(name) ? await read(name) : null;
    if (current && sha(current) === sha(bytes)) return;
    if ((before === null && current !== null) ||
        (before && (!current || sha(current) !== sha(before)))) throw Error("Concurrent file change: " + name);
    const file = path.join(backup, crypto.randomUUID());
    await fs.writeFile(file, bytes, {mode: 0o600});
    const staging = remote + name + ".stage-" + crypto.randomUUID();
    await client.uploadFrom(file, staging);
    const chunks = [];
    await client.downloadTo(new Writable({write(b, _, done) { chunks.push(b); done(); }}), staging);
    if (sha(Buffer.concat(chunks)) !== sha(bytes)) throw Error("Staged file mismatch: " + name);
    await client.rename(staging, remote + name);
    changed.push({name, before, bytes});
    if (sha(await read(name)) !== sha(bytes)) throw Error("Published file mismatch: " + name);
  };
  try {
    await client.access({host: process.env.FTP_HOST, user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD, secure: true, secureOptions: {rejectUnauthorized: true}});
    const core = await exists("/php/worker-account-core.php") ? await read("/php/worker-account-core.php") : null;
    const expectedCore = await fs.readFile(path.join(local, "php/worker-account-core.php"));
    if (core && sha(core) !== sha(expectedCore)) throw Error("Live account core differs from the tested source; auth files were not replaced.");
    const js = await fs.readFile(path.join(local, "js/master-onboarding-form-v1.js"));
    const css = await fs.readFile(path.join(local, "css/master-onboarding-form-v1.css"));
    const jsName = "master-onboarding-" + sha(js).slice(0, 16) + ".js";
    const cssName = "master-onboarding-" + sha(css).slice(0, 16) + ".css";
    const bootstrap = Buffer.from((await fs.readFile(path.join(__dirname, "bootstrap.js"), "utf8"))
      .replaceAll("FORM_JS", jsName).replaceAll("FORM_CSS", cssName));
    const bootName = "master-onboarding-bootstrap-" + sha(bootstrap).slice(0, 16) + ".js";
    const initial = await read("/index.html");
    const module = initial.toString().match(/<script\b(?=[^>]*type=["']module["'])[^>]*src=["']([^"']+)["']/)?.[1];
    if (!module) throw Error("Existing frontend entry contract not found.");
    const entries = [];
    async function collect(directory) {
      for (const item of await client.list(remote + directory)) {
        if (item.isDirectory && !["assets", "data", "admin-data", "php", "js", "css", "uploads", "images", "flags", ".well-known", "admin"].includes(item.name)) {
          await collect(directory + "/" + item.name);
        } else if (item.isFile && /\.html$/i.test(item.name)) {
          const name = directory + "/" + item.name;
          const before = name === "/index.html" ? initial : await read(name);
          const html = before.toString();
          if (!html.includes(module) || !html.includes("</body>")) continue;
          const clean = html.replace(/<script\b[^>]*data-master-onboarding-bootstrap="[^"]*"[^>]*>[\s\S]*?<\/script>\n?/g, "");
          const after = Buffer.from(clean.replace("</body>", `<script defer data-master-onboarding-bootstrap="${sha(bootstrap).slice(0,16)}" src="/js/${bootName}"></script>\n</body>`));
          entries.push({name, before, after});
        }
      }
    }
    await collect("");
    if (!entries.length) throw Error("No reviewed app shells found.");
    const additions = [[`/js/${jsName}`, js], [`/css/${cssName}`, css], [`/js/${bootName}`, bootstrap]];
    if (!core) additions.push(["/php/worker-account-core.php", expectedCore]);
    const accountHandler = (await fs.readFile(path.join(local, "php/worker-account.php"), "utf8"))
      .replace(/^<\?php\s*declare\(strict_types=1\);/, "");
    const accountService = (await fs.readFile(path.join(local, "php/master-account-service.php"), "utf8"))
      .replace("require __DIR__ . '/worker-account.php';", accountHandler);
    additions.push(["/php/master-account-service.php", Buffer.from(accountService)]);
    for (const name of ["master-onboarding-core.php", "master-onboarding.php"]) {
      execFileSync("php", ["-l", path.join(local, "php", name)], {stdio: "pipe"});
      additions.push(["/php/" + name, await fs.readFile(path.join(local, "php", name))]);
    }
    // Capture every touched file before the first write.
    for (const entry of entries) await fs.writeFile(path.join(backup, sha(entry.name) + ".html"), entry.before, {mode: 0o600});
    const snapshots = [];
    for (const [name, bytes] of additions) {
      const before = await exists(name) ? await read(name) : null;
      if (before) await fs.writeFile(path.join(backup, sha(name) + ".original"), before, {mode: 0o600});
      snapshots.push({name, bytes, before});
    }
    for (const item of snapshots) await upload(item.name, item.bytes, item.before);
    const response = await fetch("https://www.szakmester.hu/php/master-onboarding.php?action=status", {cache: "no-store", signal: AbortSignal.timeout(20000)});
    const status = await response.json();
    if (!response.ok || status.publicationPaused !== true || typeof status.csrfToken !== "string" || status.account !== null) {
      throw Error("Live private-draft backend failed its readiness gate.");
    }
    for (const entry of entries) await upload(entry.name, entry.after, entry.before);
    for (const [name, bytes] of [[`/js/${jsName}`, js], [`/css/${cssName}`, css], [`/js/${bootName}`, bootstrap]]) {
      const live = await fetch("https://www.szakmester.hu" + name, {cache: "no-store", signal: AbortSignal.timeout(20000)});
      if (!live.ok || sha(Buffer.from(await live.arrayBuffer())) !== sha(bytes)) throw Error("HTTPS asset mismatch: " + name);
    }
    const live = await fetch("https://www.szakmester.hu/regisztracio/mester", {cache: "no-store", signal: AbortSignal.timeout(20000)});
    if (!live.ok || !(await live.text()).includes(bootName)) throw Error("Registration entry not updated.");
    const receipt = {shells: entries.length, jsName, cssName, bootName, publicationPaused: true,
      imageUploadAvailable: status.imageUploadAvailable === true,
      accountCoreUnchanged: core ? sha(await read("/php/worker-account-core.php")) === sha(core) : null,
      accountCoreInstalled: core === null, masterOnlyAccountService: true};
    await fs.writeFile(path.join(backup, "receipt.json"), JSON.stringify(receipt, null, 2), {mode: 0o600});
    console.log(JSON.stringify(receipt));
    console.log("Guarded release backup: " + backup);
  } catch (error) {
    // Undo only our own still-matching payloads. Never touch external concurrent edits or private data.
    for (const item of changed.reverse()) {
      try {
        if (!await exists(item.name) || sha(await read(item.name)) !== sha(item.bytes)) continue;
        if (!item.before) await client.remove(remote + item.name);
        else {
          const file = path.join(backup, crypto.randomUUID());
          await fs.writeFile(file, item.before, {mode: 0o600});
          await client.uploadFrom(file, remote + item.name);
        }
      } catch { console.error("Recovery needs manual review: " + item.name); }
    }
    throw error;
  } finally { client.close(); }
}
run().catch(error => {console.error(error.message); process.exitCode = 1;});