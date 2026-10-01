/* Narrow release: preserve the verified live PHP and inject only the insurance ordering bridge. */
const { Client } = require("basic-ftp");
const { Readable, Writable } = require("node:stream");
const fs = require("node:fs");
const crypto = require("node:crypto");
const path = require("node:path");

const root = "/szakmester.hu/public_html";
const expectedPhp = "7110983c93ed29bd2e21bb3edc78ec5057abb93206090876478fd123e939652d";
const scriptName = "js/insurance-bottom-live-v1.js";
const anchor = "$html = str_replace('</body>', '<script defer src=\"/js/home-middle-live-v1.js\"></script></body>', $html);";
const injection = "$html = str_replace('</body>', '<script defer src=\"/js/insurance-bottom-live-v1.js\"></script></body>', $html);";
const digest = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const apply = process.argv.includes("--apply");

async function download(client, remote) {
  const parts = [];
  await client.downloadTo(new Writable({
    write(chunk, encoding, done) { parts.push(Buffer.from(chunk)); done(); },
  }), remote);
  return Buffer.concat(parts);
}
async function upload(client, bytes, remote) {
  await client.uploadFrom(Readable.from([bytes]), remote);
  if (digest(await download(client, remote)) !== digest(bytes)) throw new Error(`Readback mismatch: ${remote}`);
}

(async function () {
  const client = new Client();
  let oldPhp, newPhp, scriptAdded = false, phpChanged = false;
  const script = fs.readFileSync(path.resolve(__dirname, "../../artifacts/szakmester/public", scriptName));
  try {
    await client.access({
      host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD,
      secure: true, secureOptions: { rejectUnauthorized: true },
    });
    oldPhp = await download(client, `${root}/index.php`);
    if (digest(oldPhp) !== expectedPhp) throw new Error("Live index.php differs from the reviewed baseline; nothing uploaded.");
    const oldText = oldPhp.toString("utf8");
    if (oldText.split(anchor).length !== 2 || oldText.includes(injection)) throw new Error("Unexpected PHP injection anchor.");
    newPhp = Buffer.from(oldText.replace(anchor, `${anchor}\n${injection}`));
    const exists = await client.size(`${root}/${scriptName}`).then(() => true).catch(error => {
      if (error.code === 550) return false;
      throw error;
    });
    if (exists && digest(await download(client, `${root}/${scriptName}`)) !== digest(script)) {
      throw new Error("Existing insurance bridge differs; nothing uploaded.");
    }
    if (!apply) { console.log("Verified live PHP baseline; two-file insurance placement release is ready."); return; }
    if (!exists) {
      scriptAdded = true;
      await upload(client, script, `${root}/${scriptName}`);
    }
    // Recheck the entry immediately before changing it.
    if (digest(await download(client, `${root}/index.php`)) !== expectedPhp) throw new Error("Live PHP changed during preparation.");
    phpChanged = true;
    await upload(client, newPhp, `${root}/index.php`);
    console.log("Published and readback-verified insurance bridge and narrowly modified live index.php.");
  } catch (error) {
    if (phpChanged) {
      const current = await download(client, `${root}/index.php`).catch(() => null);
      if (current && (digest(current) === digest(newPhp) ||
        (current.length < newPhp.length && current.equals(newPhp.subarray(0, current.length))))) {
        await upload(client, oldPhp, `${root}/index.php`);
      }
    }
    if (scriptAdded) {
      const current = await download(client, `${root}/${scriptName}`).catch(() => null);
      if (current && digest(current) === digest(script)) await client.remove(`${root}/${scriptName}`);
    }
    throw error;
  } finally { client.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });