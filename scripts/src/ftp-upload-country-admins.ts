/**
 * Only update the two country-scoped Loopia admin panels.
 * Never upload data, admin-data or the public SPA as part of this operation.
 */
import * as ftp from "basic-ftp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";

const host = process.env.FTP_HOST;
const user = process.env.FTP_USER;
const password = process.env.FTP_PASSWORD;
if (!host || !user || !password) throw new Error("FTP connection is not configured");

const sites = [
  { name: "fachmeister", dir: "/fachmeister.eu/public_html/", countries: ["de", "at"] },
  { name: "mojmajstor", dir: "/mojmajstor.eu/public_html/", countries: ["si", "hr", "rs", "me", "ba", "mk"] },
];
const root = path.resolve(import.meta.dirname, "../..");
const digest = (file: string) => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "country-admin-backup-"));
const client = new ftp.Client(30_000);
client.ftp.verbose = false;

try {
  await client.access({ host, user, password, secure: false });
  for (const site of sites) {
    const local = path.join(root, "artifacts", site.name, "public/admin");
    const backup = path.join(temp, site.name);
    fs.mkdirSync(backup);
    await client.cd(site.dir);
    const previous = new Map<string, string>();
    const oldRoot = path.join(backup, "root.php");
    await client.downloadTo(oldRoot, "admin/index.php");
    if (!fs.readFileSync(oldRoot, "utf8").toUpperCase().includes(site.name.toUpperCase())) {
      throw new Error(`The remote admin does not match ${site.name}; nothing was uploaded`);
    }
    previous.set("admin/index.php", oldRoot);

    const existing = await client.list("admin");
    for (const country of site.countries) {
      const remote = `admin/${country}/index.php`;
      if (existing.some((entry) => entry.name === country && entry.isDirectory)) {
        const files = await client.list(`admin/${country}`);
        if (files.some((entry) => entry.name === "index.php")) {
          const old = path.join(backup, `${country}.php`);
          await client.downloadTo(old, remote);
          previous.set(remote, old);
        }
      }
    }

    const files: Array<[string, string]> = [
      ...site.countries.map((country): [string, string] => [
        path.join(local, country, "index.php"),
        `admin/${country}/index.php`,
      ]),
      [path.join(local, "index.php"), "admin/index.php"],
    ];
    const uploaded: string[] = [];
    try {
      for (const [source, remote] of files) {
        if (!fs.existsSync(source)) throw new Error(`Missing local file: ${remote}`);
        await client.ensureDir(`${site.dir}${path.posix.dirname(remote)}`);
        await client.cd(site.dir);
        await client.uploadFrom(source, remote);
        uploaded.push(remote);
        const readback = path.join(backup, `verify-${path.basename(path.dirname(remote))}.php`);
        await client.downloadTo(readback, remote);
        if (digest(source) !== digest(readback)) throw new Error(`Verification failed: ${remote}`);
        console.log(`${site.name}: verified ${remote}`);
      }
    } catch (error) {
      await client.cd(site.dir);
      for (const remote of uploaded.reverse()) {
        const old = previous.get(remote);
        if (old) await client.uploadFrom(old, remote);
        else await client.remove(remote);
      }
      throw error;
    }
  }
  console.log("Country admin panels uploaded. Live data directories were not touched.");
} finally {
  client.close();
  fs.rmSync(temp, { recursive: true, force: true });
}