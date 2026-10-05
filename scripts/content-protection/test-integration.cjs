const fs = require("node:fs/promises"), os = require("node:os"), path = require("node:path");
const { spawn, execFileSync } = require("node:child_process"), net = require("node:net"), assert = require("node:assert/strict");
const { routing, phpHook, activatedConfig, frontendHtml } = require("./integration.cjs");
async function test() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "protection-routing-test-"));
  let server;
  try {
    const publicRoot = path.join(root, "public"), module = path.join(publicRoot, "php/content-protection");
    await fs.mkdir(module, { recursive: true });
    for (const file of await fs.readdir(path.join(__dirname, "module"))) {
      let source = await fs.readFile(path.join(__dirname, "module", file));
      if (file === "config.php") source = Buffer.from(activatedConfig(source.toString()).replace("'limit' => 10", "'limit' => 100"));
      await fs.writeFile(path.join(module, file), source);
    }
    const html = '<!doctype html><html><head><title>PLACEHOLDER</title><script src="/existing.js"></script></head><body>REAL_FIXTURE</body></html>';
    const protectedHtml = frontendHtml(html, "body{}", "window.test=true;");
    assert.equal(frontendHtml(protectedHtml, "body{}", "window.test=true;"), protectedHtml, "Inline frontend is not idempotent");
    assert.ok(protectedHtml.includes("<title>PLACEHOLDER</title>") && protectedHtml.includes('src="/existing.js"'), "Prelaunch content lost");
    await fs.writeFile(path.join(publicRoot, "index.html"), html);
    await fs.writeFile(path.join(publicRoot, "sample.html"), html);
    await fs.mkdir(path.join(publicRoot, "chapter")); await fs.writeFile(path.join(publicRoot, "chapter/index.html"), html);
    await fs.mkdir(path.join(publicRoot, "locked")); await fs.writeFile(path.join(publicRoot, "locked/index.html"), html);
    await fs.writeFile(path.join(publicRoot, "locked/.htaccess"), "Deny from all\n");
    await fs.mkdir(path.join(publicRoot, "data")); await fs.writeFile(path.join(publicRoot, "data/private.html"), html);
    await fs.symlink(path.join(publicRoot, "data/private.html"), path.join(publicRoot, "alias.html"));
    await fs.writeFile(path.join(publicRoot, "existing.js"), "window.originalFixture=true;");
    const php = "<?php\n$html=file_get_contents(__DIR__.'/index.html');\n$html=str_replace('PLACEHOLDER','DYNAMIC',$html);\necho $html;";
    const native = phpHook(php);
    assert.equal(phpHook(native), native, "PHP integration not idempotent");
    await fs.writeFile(path.join(publicRoot, "index.php"), native);
    execFileSync("php", ["-l", path.join(publicRoot, "index.php")]);
    const oldRules = "DirectoryIndex index.php index.html\nRewriteEngine On\nRewriteRule ^ index.php [L]\n";
    const rewritten = routing(oldRules);
    assert.ok(rewritten.endsWith(oldRules), "Existing routing bytes lost");
    assert.equal(routing(rewritten), rewritten, "Rewrite integration not idempotent");
    assert.ok(rewritten.includes("%{REQUEST_FILENAME}/index.php !-f"), "Dynamic directory priority lost");
    const staticRules = routing("", true);
    assert.ok(staticRules.includes("RewriteRule ^$ php/content-protection/document.php [L]"), "Static homepage is not explicitly intercepted");
    assert.equal(routing(staticRules, true), staticRules, "Static-root integration not idempotent");
    const socket = net.createServer();
    await new Promise(resolve => socket.listen(0, "127.0.0.1", resolve));
    const port = socket.address().port;
    await new Promise(resolve => socket.close(resolve));
    const router = `<?php
$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if($path==='/health'){echo 'ready';return;}
if($path==='/'||$path==='/dynamic'){require __DIR__.'/public/index.php';return;}
if(str_ends_with($path,'.php')||str_ends_with($path,'.js'))return false;
require __DIR__.'/public/php/content-protection/document.php';
`;
    await fs.writeFile(path.join(root, "router.php"), router);
    server = spawn("php", ["-S", "127.0.0.1:" + port, "-t", publicRoot, path.join(root, "router.php")],
      { stdio: "ignore" });
    const base = "http://127.0.0.1:" + port;
    let ready = false;
    for (let i = 0; i < 100; i++) {
      try { if ((await fetch(base + "/health")).ok) { ready = true; break; } } catch (_) {}
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    assert.ok(ready, "PHP test server not ready");
    for (const route of ["/", "/dynamic", "/sample.html", "/chapter/"]) {
      const response = await fetch(base + route);
      const text = await response.text();
      assert.equal(response.status, 200);
      assert.ok(text.includes("REAL_FIXTURE") && text.includes("/existing.js"));
      assert.ok(text.includes('data-content-protection="true"'));
      assert.ok(response.headers.get("cache-control").includes("no-store"));
      if (route === "/" || route === "/dynamic") assert.ok(text.includes("<title>DYNAMIC</title>"));
    }
    const redirect = await fetch(base + "/chapter?preserve=1", { redirect: "manual" });
    assert.equal(redirect.status, 301);
    assert.equal(redirect.headers.get("location"), "/chapter/?preserve=1");
    for (const route of ["/alias.html", "/locked/"]) {
      const response = await fetch(base + route);
      assert.equal(response.status, 403);
      assert.ok(!(await response.text()).includes("REAL_FIXTURE"));
    }
    for (const route of ["/php/content-protection/document.php", "/php/content-protection/bootstrap.php"]) {
      const response = await fetch(base + route); assert.equal(response.status, 404);
      assert.equal(await response.text(), "");
    }
    const asset = await fetch(base + "/existing.js");
    assert.equal(asset.status, 200); assert.equal(await asset.text(), "window.originalFixture=true;");
    console.log("PASS integration: dynamic SEO output, original scripts, public HTML bridge, query-preserving directory redirect, protected/symlink denial, closed helpers.");
  } finally {
    if (server) {
      const exited = new Promise(resolve => server.once("exit", resolve));
      server.kill(); await exited;
    }
    await fs.rm(root, { recursive: true, force: true });
  }
}
test().catch(error => { console.error(error.message); process.exitCode = 1; });
