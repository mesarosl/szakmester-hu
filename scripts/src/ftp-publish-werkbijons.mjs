/**
 * Narrow, checked release for the standalone WerkBijOns static site.
 * Usage: node scripts/src/ftp-publish-werkbijons.mjs inspect
 *        node scripts/src/ftp-publish-werkbijons.mjs publish <expected-live-sha256>
 *
 * Never uses FTP_DIR: that shared setting points to a different website.
 */
import { Client } from "basic-ftp";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { routes } from "../../artifacts/werkbijons/scripts/route-manifest.mjs";

const action = process.argv[2];
const expectedLiveHash = process.argv[3];
const remoteRoot = "/werkbijons.eu/public_html";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dist = path.join(root, "artifacts/werkbijons/dist/public");
const sha = (content) => createHash("sha256").update(content).digest("hex");
const normalizeEntryAssets = (html, nextHtml) => {
  const js = nextHtml.match(/src="(\/assets\/index-[^"/]+\.js)"/)?.[1];
  const css = nextHtml.match(/href="(\/assets\/index-[^"/]+\.css)"/)?.[1];
  if (!js || !css) throw new Error("Missing versioned JS/CSS references in release entry.");
  if (!/src="\/assets\/index-[^"/]+\.js"/.test(html) ||
      !/href="\/assets\/index-[^"/]+\.css"/.test(html)) {
    throw new Error("Unrecognized existing entry asset references.");
  }
  return html
    .replace(/src="\/assets\/index-[^"/]+\.js"/, `src="${js}"`)
    .replace(/href="\/assets\/index-[^"/]+\.css"/, `href="${css}"`);
};

if (!["inspect", "publish"].includes(action)) throw new Error("Use inspect or publish.");
if (action === "publish" && !/^[a-f0-9]{64}$/.test(expectedLiveHash || "")) {
  throw new Error("The reviewed live index SHA-256 is required for publishing.");
}

async function releaseFiles(dir, prefix = "") {
  const files = [];
  for (const entry of await readdir(path.join(dir, prefix), { withFileTypes: true })) {
    const relative = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await releaseFiles(dir, relative));
    else if (entry.isFile()) files.push(relative);
  }
  return files;
}

const client = new Client(30_000);
client.ftp.verbose = false;
const tempDir = await mkdtemp(path.join(os.tmpdir(), "werkbijons-release-"));

try {
  const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
  if (!host || !user || !password) throw new Error("FTP_HOST, FTP_USER and FTP_PASSWORD must all be configured.");
  await client.access({ host, user, password, secure: true });
  await client.cd(remoteRoot); // Never create a guessed destination directory.

  const current = await client.list();
  if (!current.some((file) => file.name === "index.html")) throw new Error("No existing index.html in WerkBijOns target; refusing to publish.");
  if (current.some((file) => file.name === "index.php")) throw new Error("Unexpected index.php in target; refusing to replace the HTML.");
  await client.downloadTo(path.join(tempDir, "old-index.html"), "index.html");
  const liveIndex = await readFile(path.join(tempDir, "old-index.html"));
  const liveHash = sha(liveIndex);
  const liveText = liveIndex.toString("utf8");
  if (!liveText.includes("<title>WerkBijOns") || !liveText.includes('lang="nl"')) {
    throw new Error("Existing entry point does not look like WerkBijOns; refusing to publish.");
  }
  console.log("Confirmed WerkBijOns target and existing HTML; remote index SHA-256:", liveHash);
  console.log("Existing top-level entries:", current.map((file) => file.name).sort().join(", "));

  if (action === "inspect") process.exitCode = 0;
  else {
    if (liveHash !== expectedLiveHash) throw new Error("Live index changed since inspection; refusing to publish.");
    const localIndex = path.join(dist, "index.html");
    const nextIndex = await readFile(localIndex);
    if (!nextIndex.includes('src="/assets/index-') || !nextIndex.includes('href="/assets/index-')) {
      throw new Error("Release HTML does not use root-relative versioned assets.");
    }
    if (normalizeEntryAssets(liveText, nextIndex.toString("utf8")) !== nextIndex.toString("utf8")) {
      throw new Error("Live root entry contains changes beyond asset references; reconcile before publishing.");
    }
    const files = (await releaseFiles(dist)).filter((name) =>
      name.startsWith("assets/") || /^[a-z-]+(?:\/[a-z-]+)*\/index\.html$/.test(name)
    ).sort((a, b) => {
      const priority = (name) => name.endsWith("/index.html") ? 1 : 0;
      return priority(a) - priority(b);
    });
    const expectedRoutes = new Set(routes.map((route) => `${route}/index.html`));
    const actualRoutes = files.filter((name) => name.endsWith("/index.html"));
    if (actualRoutes.length !== expectedRoutes.size || actualRoutes.some((name) => !expectedRoutes.has(name))) {
      throw new Error("Incomplete or unexpected route indexes in release build.");
    }

    // Read and back up every destination before making any remote change.
    const plan = [];
    for (const relative of files) {
      const local = path.join(dist, relative);
      const remote = relative.replaceAll(path.sep, "/");
      if (remote.endsWith("/index.html") && sha(await readFile(local)) !== sha(nextIndex)) {
        throw new Error(`Stale route entry point: ${remote}`);
      }
      const dir = path.posix.dirname(remote);
      const basename = path.posix.basename(remote);
       // Inspect each existing parent, including nested registration-role routes.
       // Never treat an existing nested directory as absent and skip its guards.
       await client.cd(remoteRoot);
       let entries = current;
       if (dir !== ".") {
         for (const segment of dir.split("/")) {
           const entry = entries.find((candidate) => candidate.name === segment);
           if (!entry) {
             entries = [];
             break;
           }
           if (!entry.isDirectory) throw new Error(`Route parent is not a directory: ${dir}`);
           await client.cd(segment);
           entries = await client.list();
         }
       }
      const isRouteIndex = remote.endsWith("/index.html");
      if (isRouteIndex && entries.some((entry) => entry.name === "index.php" || entry.name === ".htaccess")) {
        throw new Error(`Protected entry point in route directory: ${dir}`);
      }
      const existing = entries.find((entry) => entry.name === basename);
      let backup = null;
      let unchanged = false;
      if (existing) {
        backup = path.join(tempDir, `existing-${remote.replaceAll("/", "__")}`);
        await client.downloadTo(backup, basename);
        const oldHash = sha(await readFile(backup));
        unchanged = oldHash === sha(await readFile(local));
        if (!unchanged) {
          if (isRouteIndex) {
            const existingHtml = (await readFile(backup)).toString("utf8");
            if (normalizeEntryAssets(existingHtml, nextIndex.toString("utf8")) !== nextIndex.toString("utf8")) {
              throw new Error(`Route entry has other live changes: ${remote}`);
            }
          } else if (remote !== "favicon.svg") {
            throw new Error(`Different remote file already exists: ${remote}`);
          }
        }
      }
      plan.push({ relative: remote, local, backup, unchanged, isRouteIndex });
      await client.cd(remoteRoot);
    }
    console.log(`Preflight passed for ${plan.length} files, including all ${routes.length} route entries.`);

    const touched = [];
    try {
      for (const item of plan) {
        if (item.unchanged) continue;
        const dir = path.posix.dirname(item.relative);
        await client.ensureDir(path.posix.join(remoteRoot, dir));
        if (item.isRouteIndex || item.relative === "favicon.svg") touched.push(item);
        const basename = path.posix.basename(item.relative);
        await client.uploadFrom(item.local, basename);
        const readback = path.join(tempDir, `readback-${item.relative.replaceAll("/", "__")}`);
        await client.downloadTo(readback, basename);
        if (sha(await readFile(readback)) !== sha(await readFile(item.local))) {
          throw new Error(`Upload readback mismatch: ${item.relative}`);
        }
        console.log("Verified:", item.relative);
        await client.cd(remoteRoot);
      }
      touched.push({ relative: "index.html", backup: path.join(tempDir, "old-index.html") });
      await client.uploadFrom(localIndex, "index.html");
      await client.downloadTo(path.join(tempDir, "new-index.html"), "index.html");
      if (sha(await readFile(path.join(tempDir, "new-index.html"))) !== sha(nextIndex)) {
        throw new Error("Entry point readback mismatch.");
      }
      console.log("Published and verified index.html SHA-256:", sha(nextIndex));
    } catch (error) {
      console.error("Release failed; restoring previously changed entry points.");
      const recovery = new Client(30_000);
      try {
        await recovery.access({ host, user, password, secure: true });
        for (const item of touched.reverse()) {
          const remote = path.posix.join(remoteRoot, item.relative);
          if (item.backup) await recovery.uploadFrom(item.backup, remote);
          else await recovery.remove(remote);
        }
        console.log("Previous live entry points restored.");
      } catch (rollbackError) {
        console.error("Automatic restore failed; inspect the remote entry points before another release:", rollbackError instanceof Error ? rollbackError.message : rollbackError);
      } finally {
        recovery.close();
      }
      throw error;
    }
  }
} finally {
  client.close();
}