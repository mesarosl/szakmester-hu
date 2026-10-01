/* Build a narrow manifest; retain the audited live HTML and protected data. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
async function build(snapshotDir, outputDir) {
  const baseline = JSON.parse(await fs.readFile(path.join(snapshotDir, "baseline.json"), "utf8"));
  for (const site of ["fachmeister", "mojmajstor"]) {
    const dir = path.resolve("artifacts", site, "dist-static");
    const generated = await fs.readFile(path.join(dir, "index.static.html"), "utf8");
    const beforePath = path.join(snapshotDir, site, "index.html");
    let entry = await fs.readFile(beforePath, "utf8");
    const files = [];
    for (const extension of ["js", "css"]) {
      const matches = [...generated.matchAll(/(?:src|href)="\/(assets\/[\w.-]+\.(?:js|css))"/g)]
        .map((match) => match[1]).filter((name) => name.endsWith("." + extension));
      if (matches.length !== 1) throw new Error(`Unexpected entry assets: ${site}/${extension}`);
      const remote = matches[0];
      files.push({ local: path.join(dir, remote), remote, mode: "versioned" });
      const expression = new RegExp(`/assets/[\\w.-]+\\.${extension}`, "g");
      if (!expression.test(entry)) throw new Error(`Missing audited entry reference: ${site}/${extension}`);
      entry = entry.replace(expression, `/${remote}`);
    }
    if (site === "fachmeister") {
      // Preserve real query parameters outside the fragment in all entry aliases.
      entry = entry.replace("'/#/meister' + window.location.search", "'/' + window.location.search + '#/meister'");
      entry = entry.replace("'/#/meister' + hash.slice('#/fachleute'.length)", "'/' + (window.location.search || hash.slice('#/fachleute'.length)) + '#/meister'");
      entry = entry.replace("'/#' + path + window.location.search", "'/' + window.location.search + '#' + path");
    }
    for (const remote of ["index.php", "php/country-category-seo.php"]) {
      const original = baseline[site].find((file) => file.remote === remote);
      if (!original) throw new Error("Missing verified executable baseline");
      const local = path.join(dir, remote);
      if (sha256(await fs.readFile(local)) !== original.sha256) {
        files.push({ local, remote, mode: "replace", expectedSha256: original.sha256 });
      }
    }
    for (const role of ["carpenter", "garden", "jobseeker", "masters", "shop"]) {
      const remote = `images/country-hero-${role}.jpg`;
      files.push({ local: path.join(dir, remote), remote, mode: "new" });
    }
    const targetDir = path.join(outputDir, site);
    await fs.mkdir(targetDir, { recursive: true });
    const local = path.join(targetDir, "index.html");
    await fs.writeFile(local, entry);
    files.push({
      local, remote: "index.html", mode: "replace", entry: true,
      expectedSha256: baseline[site].find((file) => file.remote === "index.html").sha256,
    });
    const manifest = path.join(outputDir, `${site}.json`);
    await fs.writeFile(manifest, JSON.stringify({ site, files }, null, 2) + "\n");
    console.log(`Prepared ${site}: ${files.length} explicit code/image targets; no admin or mutable data`);
  }
}
module.exports = { build };
if (require.main === module) build(process.argv[2], process.argv[3]).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});