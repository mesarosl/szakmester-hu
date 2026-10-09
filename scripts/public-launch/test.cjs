const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { cleanText, pause, marketing } = require("./copy.cjs");
const { html, build, accountGate, stripCrawlNavigation } = require("./transform.cjs");
const input = '<html lang="hu"><head><title>Szakmester.hu</title><meta name="robots" content="index, follow"><script defer src="/js/job-seeker-toolkit-v1.js?v=old"></script></head><body><aside data-public-launch-notice="true"><p>Novembertől indulunk</p><nav><a href="/munkaborze">Munkabörze</a></nav></aside><main>Hasznos tartalom</main></body></html>';
const output = html(input);
assert(!output.includes("Novembertől"));
assert(!output.includes("data-public-crawl-navigation"));
assert(!output.includes('<a href="/munkaborze">'));
const mainNav = '<nav class="site-desktop-navigation"><a href="/kategoria">Kategóriák</a></nav>';
const footer = '<footer><a href="/munkaborze">Munkabörze</a></footer>';
const duplicate = '<nav data-public-crawl-navigation="true"><a href="/kategoria">Szakmák</a></nav>';
assert.equal(stripCrawlNavigation(duplicate + mainNav + footer), mainNav + footer);
assert.equal(stripCrawlNavigation(mainNav + footer), mainNav + footer);
assert.equal(stripCrawlNavigation("<nav data-public-crawl-navigation='true'>extra</nav>" + mainNav), mainNav);
assert(output.includes('content="index, follow"'));
assert(output.includes('href="/css/public-launch-v1.css'));
assert(output.includes('src="/js/public-launch-v1.js'));
assert.equal(html(output), output, "HTML transformation is idempotent");
const source = "<?php\ndeclare(strict_types=1);\nrequire_once __DIR__ . '/worker-account-core.php';";
const gated = accountGate(source);
assert(gated.indexOf("registration-access-gate.php") < gated.indexOf("worker-account-core.php"));
assert.equal(accountGate(gated), gated);
assert(!pause.test("Az önéletrajzban egy karrierszünet is bemutatható."));
assert.equal(cleanText("Körönként 35 kérdés, kérdésenként 18 másodperc."), "Körönként 35 kérdés, kérdésenként 18 másodperc.");
assert(!cleanText("A nyilvános megjelenés jelenleg szünetel.").includes("szünetel"));
assert(!pause.test(cleanText("A regisztráció szünete nem teszi elérhetetlenné ezt a tájékoztatót.")));
assert(!pause.test(cleanText("A hirdetések átmenetileg nem érhetők el | Szakmester.hu")));
assert(!cleanText("A nyilvános regisztrációk most szünetelnek; addig ismerje meg a lehetőségeket.").includes("szünetel"));
assert(cleanText("Bemutató hirdetés: ezen a kártyán jelenleg nem fogadunk jelentkezést.").includes("Bemutató"));
assert.equal(cleanText("A nyilvános regisztrációk és hirdetésfeladás jelenleg átmenetileg szünetelnek.").includes("Regisztrációs kóddal"), true);
for (const [lang, copy] of Object.entries(marketing)) {
  assert(copy.notice && copy.title && copy.error && copy.general, lang);
  if (lang !== "hu") assert(!copy.notice.includes("Novemberben"), lang);
}
new vm.Script(build(fs.readFileSync("scripts/public-launch/module/public-launch-v1.js", "utf8")));
const { spawnSync } = require("node:child_process");
const previewAccountSource = fs.readFileSync("artifacts/api-server/src/routes/szakmester-auth.ts", "utf8");
assert(previewAccountSource.indexOf('code: "REGISTRATION_CODE_INVALID"') < previewAccountSource.indexOf('router.post("/register-master"'),
  "Preview guard runs before the account-writing handlers");
for (const [name, action, type, denied] of [
  ["worker-account.php", "register", "", true], ["worker-account.php", "verify", "", true],
  ["master-onboarding.php", "start", "", true], ["master-onboarding.php", "complete", "", true],
  ["submit.php", "", "register-worker", true], ["submit.php", "", " register-master ", true],
  ["submit.php", "", "register-client", true], ["registration-access.php", "", "", true],
  ["worker-account.php", "login", "", false], ["worker-account.php", "status", "", false],
  ["master-onboarding.php", "draft", "", false], ["submit.php", "", "insurance", false]
]) {
  const code = `$_SERVER['SCRIPT_FILENAME']='${name}';$_GET['action']='${action}';$_GET['type']='${type}';register_shutdown_function(function(){echo '|'.http_response_code();});require 'scripts/public-launch/module/registration-access-gate.php';echo 'ALLOWED';`;
  const result = spawnSync("php", ["-r", code], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.includes("REGISTRATION_CODE_INVALID"), denied, name + ":" + action + ":" + type);
  assert(denied ? result.stdout.endsWith("|403") : result.stdout.includes("ALLOWED"));
}
console.log("Public copy, duplicate-navigation removal, real navigation preservation, idempotence, native languages and early server-hook checks passed");
