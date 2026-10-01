/* Read-only FTPS snapshot of public executable release targets. No admin data. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");

const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
async function snapshot(outDir = process.argv[2]) {
  if (!outDir || !path.isAbsolute(outDir)) throw new Error("Absolute snapshot directory required");
  const client = new ftp.Client(30000);
  const results = {};
  try {
    await client.access({
      host: process.env.FTP_HOST, user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD, secure: true,
      secureOptions: { rejectUnauthorized: true },
    });
    for (const site of ["fachmeister", "mojmajstor"]) {
      const dir = path.join(outDir, site);
      await fs.mkdir(path.join(dir, "assets"), { recursive: true });
      await fs.mkdir(path.join(dir, "php"), { recursive: true });
      const root = `/${site}.eu/public_html`;
      const files = ["index.html", "index.php", ".htaccess", "php/country-category-seo.php"];
      const records = [];
      for (let i = 0; i < files.length; i++) {
        const remote = files[i];
        const local = path.join(dir, remote);
        await client.downloadTo(local, `${root}/${remote}`);
        const bytes = await fs.readFile(local);
        records.push({ remote, sha256: sha256(bytes), bytes: bytes.length });
        if (remote === "index.html") {
          for (const match of bytes.toString("utf8").matchAll(/(?:src|href)="\/(assets\/[\w.-]+\.(?:js|css))"/g)) {
            if (!files.includes(match[1])) files.push(match[1]);
          }
        }
      }
      results[site] = records;
      console.log(`${site}: ${records.map((r) => `${r.remote} ${r.sha256}`).join("\n")}`);
    }
    await fs.writeFile(path.join(outDir, "baseline.json"), JSON.stringify(results, null, 2) + "\n");
    return results;
  } finally { client.close(); }
}
module.exports = { snapshot };
if (require.main === module) snapshot().catch((error) => {
  console.error(`Read-only release snapshot failed: ${error.message}`);
  process.exitCode = 1;
});