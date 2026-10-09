const fs = require("node:fs/promises");
const path = require("node:path");
const transform = require("./transform.cjs");
const names = { szakmester: "hu", fachmeister: "de", mojmajstor: "hr", werkbijons: "nl", masterbun: "ro", dobrymistrz: "pl", mastrolavoro: "it" };
async function run() {
  const template = await fs.readFile("scripts/public-launch/module/public-launch-v1.js", "utf8");
  for (const [site, lang] of Object.entries(names)) {
    const root = "artifacts/" + site;
    for (const [file, source] of [
      ["js/public-launch-v1.js", transform.build(template)],
      ["css/public-launch-v1.css", await fs.readFile("scripts/public-launch/module/public-launch-v1.css", "utf8")],
      ["php/registration-access.php", await fs.readFile("scripts/public-launch/module/registration-access.php", "utf8")],
      ["php/registration-access-gate.php", await fs.readFile("scripts/public-launch/module/registration-access-gate.php", "utf8")],
      ["php/registration-page-gate.php", await fs.readFile("scripts/public-launch/module/registration-page-gate.php", "utf8")],
      ["php/registration-access-copy.json", JSON.stringify(require("./copy.cjs").marketing)]
    ]) {
      await fs.mkdir(path.dirname(path.join(root, "public", file)), { recursive: true });
      await fs.writeFile(path.join(root, "public", file), source);
    }
    for (const php of ["worker-account.php", "master-onboarding.php", "submit.php"]) {
      const file = path.join(root, "public/php", php);
      const source = await fs.readFile(file, "utf8").catch(() => null);
      if (source) await fs.writeFile(file, transform.accountGate(source));
    }
    for (const page of ["munkakereso-jelentkezes.php", "account-jelentkezes.php"]) {
      const target = path.join(root, "public", page);
      const source = await fs.readFile(target, "utf8").catch(() => null);
      if (source) await fs.writeFile(target, transform.registrationPageGate(source));
    }
    const file = path.join(root, "index.html");
    const source = await fs.readFile(file, "utf8");
    // Vite adds the preview base itself; %BASE_URL% would add it twice.
    await fs.writeFile(file, transform.html(source, lang, "/"));
    console.log(site + ": public presentation and registration gate synchronized");
  }
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });
