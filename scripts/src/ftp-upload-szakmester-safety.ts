/**
 * Targeted Loopia security hotfix. Back up and verify only the two PHP files
 * listed here; never upload the data or admin-data directories.
 */
import * as ftp from "basic-ftp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
if (!host || !user || !password) throw new Error("FTP connection not configured");

const root = path.resolve(import.meta.dirname, "../..");
const remoteDir = "/szakmester.hu/public_html/";
const files = [
  { source: "artifacts/szakmester/public/php/test-mail.php", remote: "php/test-mail.php" },
  { source: "artifacts/szakmester/public/index.php", remote: "index.php" },
];
const hash = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "szakmester-php-backup-"));
const client = new ftp.Client(30_000);
const uploaded: typeof files = [];

try {
  await client.access({ host, user, password, secure: false });
  await client.cd(remoteDir);
  // Fail before modifying anything if the live PHP has diverged from the
  // source version being patched.
  for (const file of files) {
    const backup = path.join(temp, path.basename(file.remote));
    await client.downloadTo(backup, file.remote);
    const expected = execFileSync("git", ["show", `HEAD:${file.source}`], { cwd: root });
    if (hash(fs.readFileSync(backup)) !== hash(expected)) {
      throw new Error(`Live source has changed: ${file.remote}; aborting`);
    }
  }
  try {
    for (const file of files) {
      const local = path.join(root, file.source);
      await client.uploadFrom(local, file.remote);
      uploaded.push(file);
      const verified = path.join(temp, `verified-${path.basename(file.remote)}`);
      await client.downloadTo(verified, file.remote);
      if (hash(fs.readFileSync(verified)) !== hash(fs.readFileSync(local))) {
        throw new Error(`Readback failed: ${file.remote}`);
      }
      console.log(`Verified ${file.remote}`);
    }
  } catch (error) {
    for (const file of uploaded.reverse()) {
      await client.uploadFrom(path.join(temp, path.basename(file.remote)), file.remote);
    }
    throw error;
  }
  console.log("Only the two intended PHP files were updated.");
} finally {
  client.close();
  fs.rmSync(temp, { recursive: true, force: true });
}