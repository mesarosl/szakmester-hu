/**
 * Narrow, checked release for the standalone WerkBijOns static homepage.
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

const action = process.argv[2];
const expectedLiveHash = process.argv[3];
const remoteRoot = "/werkbijons.eu/public_html";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dist = path.join(root, "artifacts/werkbijons/dist/public");
const sha = (content) => createHash("sha256").update(content).digest("hex");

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
    const files = (await releaseFiles(dist)).filter((name) =>
      (name.startsWith("assets/") || name.startsWith("images/") || name === "favicon.svg") &&
      name !== "images/hero-tradesperson.webp"
    );

    for (const relative of files) {
      const local = path.join(dist, relative);
      const remote = relative.replaceAll(path.sep, "/");
      const dir = path.posix.dirname(remote);
      const basename = path.posix.basename(remote);
      await client.ensureDir(path.posix.join(remoteRoot, dir));
      const existing = (await client.list()).find((entry) => entry.name === basename);
      if (existing) {
        const old = path.join(tempDir, `existing-${basename}`);
        await client.downloadTo(old, basename);
        if (sha(await readFile(old)) !== sha(await readFile(local))) {
          if (remote !== "favicon.svg") throw new Error(`Different remote file already exists: ${remote}`);
          console.log("Backed up old favicon.");
        } else {
          console.log("Unchanged:", remote);
          await client.cd(remoteRoot);
          continue;
        }
      }
      await client.uploadFrom(local, basename);
      const readback = path.join(tempDir, `readback-${basename}`);
      await client.downloadTo(readback, basename);
      if (sha(await readFile(readback)) !== sha(await readFile(local))) throw new Error(`Upload readback mismatch: ${remote}`);
      console.log("Verified:", remote);
      await client.cd(remoteRoot);
    }

    const localIndex = path.join(dist, "index.html");
    const nextIndex = await readFile(localIndex);
    if (!nextIndex.includes('src="/assets/index-') || !nextIndex.includes('href="/assets/index-')) {
      throw new Error("Release HTML does not use root-relative versioned assets.");
    }
    try {
      await client.uploadFrom(localIndex, "index.html");
      await client.downloadTo(path.join(tempDir, "new-index.html"), "index.html");
      if (sha(await readFile(path.join(tempDir, "new-index.html"))) !== sha(nextIndex)) {
        throw new Error("Entry point readback mismatch.");
      }
      console.log("Published and verified index.html SHA-256:", sha(nextIndex));
    } catch (error) {
      console.error("Index upload failed; attempting to restore the inspected version.");
      await client.uploadFrom(path.join(tempDir, "old-index.html"), "index.html");
      throw error;
    }
  }
} finally {
  client.close();
}