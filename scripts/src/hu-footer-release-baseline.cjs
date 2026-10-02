/* Read-only FTPS evidence for the Hungarian footer release. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");
const {
  ROOT, PROTECTED, entryReferences, linkedLocalScriptPaths,
} = require("./hu-footer-targeted-release.cjs");

const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
function underTmp(target) {
  const relative = path.relative("/tmp", path.resolve(target));
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

async function snapshot(outDir = process.argv[2], options = {}) {
  if (!outDir || !path.isAbsolute(outDir) || !underTmp(outDir)) {
    throw new Error("Absolute private baseline directory under /tmp required");
  }
  await fs.mkdir(outDir, { recursive: true, mode: 0o700 });
  await fs.chmod(outDir, 0o700);
  const client = options.client || new ftp.Client(30000);
  const files = [];
  async function save(remote, role) {
    const local = path.join(outDir, ...remote.split("/"));
    await fs.mkdir(path.dirname(local), { recursive: true, mode: 0o700 });
    await client.downloadTo(local, `${ROOT}/${remote}`);
    await fs.chmod(local, 0o600);
    const bytes = await fs.readFile(local);
    const record = { remote, role, sha256: sha256(bytes), bytes: bytes.length };
    files.push(record);
    return record;
  }
  try {
    const env = options.environment || process.env;
    await client.access({
      host: env.FTP_HOST, user: env.FTP_USER, password: env.FTP_PASSWORD,
      secure: true, secureOptions: { rejectUnauthorized: true },
    });
    await save("index.html", "root-entry");
    await save("index.php", "protected-authoritative-php-entry");
    await save(".htaccess", "protected-server-config");
    await save("php/pricing.php", "protected-pricing-controller");
    await save("api/content.php", "protected-content-api");
    const entry = await fs.readFile(path.join(outDir, "index.html"));
    entryReferences(entry.toString("utf8"), "live Hungarian index.html");
    const bundleRecords = [];
    for (const remote of linkedLocalScriptPaths(entry.toString("utf8"))) {
      await save(remote, "linked-live-js-css");
      bundleRecords.push(files.at(-1));
    }
    const baseline = {
      version: 1,
      site: "szakmester",
      root: ROOT,
      files,
      baselineChecks: bundleRecords.map(({ remote, sha256 }) => ({
        remote, expectedSha256: sha256,
      })),
      protectedChecks: PROTECTED.map((remote) => {
        const record = files.find((item) => item.remote === remote);
        return { remote, expectedSha256: record.sha256 };
      }),
    };
    await fs.writeFile(path.join(outDir, "baseline.json"), `${JSON.stringify(baseline, null, 2)}\n`, {
      mode: 0o600,
    });
    return baseline;
  } finally { client.close(); }
}

module.exports = { snapshot, underTmp };
if (require.main === module) snapshot().then((baseline) => {
  for (const file of baseline.files) console.log(`${file.remote} ${file.sha256}`);
}).catch((error) => {
  console.error(`Read-only Hungarian baseline failed: ${error.message}`);
  process.exitCode = 1;
});