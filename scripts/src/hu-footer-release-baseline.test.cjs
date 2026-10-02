const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const { snapshot } = require("./hu-footer-release-baseline.cjs");
const { ROOT, PROTECTED } = require("./hu-footer-targeted-release.cjs");

test("a letöltött JS/CSS baseline minden őrzött útvonalhoz valódi hash-t tárol", async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "hu-footer-baseline-test-"));
  const assets = ["assets/index.static-ABCDEFGH.js", "assets/index-ABCDEFGH.css"];
  const files = new Map([
    [`${ROOT}/index.html`, Buffer.from(`<script type="module" src="/${assets[0]}"></script><link rel="stylesheet" href="/${assets[1]}">`)],
    ...PROTECTED.map((remote) => [`${ROOT}/${remote}`, Buffer.from("protected fixture")]),
    ...assets.map((remote) => [`${ROOT}/${remote}`, Buffer.from("bundle fixture")]),
  ]);
  const client = {
    async access() {},
    async downloadTo(local, remote) {
      assert.ok(files.has(remote), `Nem várt letöltés: ${remote}`);
      await fs.writeFile(local, files.get(remote));
    },
    close() {},
  };
  try {
    const baseline = await snapshot(directory, { client, environment: {} });
    assert.deepEqual(baseline.baselineChecks.map(({ remote }) => remote).sort(), [...assets].sort());
    for (const check of baseline.baselineChecks) {
      assert.match(check.expectedSha256, /^[a-f0-9]{64}$/);
    }
    const saved = JSON.parse(await fs.readFile(path.join(directory, "baseline.json"), "utf8"));
    assert.deepEqual(saved.baselineChecks, baseline.baselineChecks);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});