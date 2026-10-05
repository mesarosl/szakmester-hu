import { build } from "esbuild";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";

test("recipe uploads: authentication, validation, persistence and static serving", async () => {
  const cwd = process.cwd();
  const temp = await mkdtemp(resolve(tmpdir(), "palacsinta-upload-"));
  const bundle = resolve(temp, "app.mjs");
  const require = createRequire(import.meta.url);
  let server;
  const state = { image: "https://example.com/old.jpg", fail: false, missing: false };
  globalThis.__recipeUploadTest = state;
  try {
    await build({
      entryPoints: [resolve(cwd, "src/app.ts")],
      outfile: bundle, bundle: true, platform: "node", format: "esm", packages: "external",
      plugins: [{
        name: "test-storage",
        setup(build) {
          // Keep unrelated products out of this isolated app test.
          build.onResolve({ filter: /^\.\/routes\/(index|szakmester.*|fachmeister.*)\.js$/ }, () => ({ path: "empty-router", namespace: "stub" }));
          build.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: 'import { Router } from "express"; export default Router();' }));
          build.onResolve({ filter: /^[^./]/ }, args => ({ path: require.resolve(args.path), external: true }));
          build.onResolve({ filter: /palacsinta-storage\.js$/ }, () => ({ path: "storage", namespace: "test" }));
          build.onLoad({ filter: /.*/, namespace: "test" }, () => ({
            contents: `
              export const palacsintaRecipeStorage = {
                getById: async id => id === 1 ? { id, image: globalThis.__recipeUploadTest.image } : null,
                update: async (id, data) => {
                  if (globalThis.__recipeUploadTest.fail) throw new Error("database failed");
                  if (globalThis.__recipeUploadTest.missing) return null;
                  globalThis.__recipeUploadTest.image = data.image;
                  return { id, ...data };
                }
              };
              export const palacsintaStoreStorage = {}, palacsintaBannerStorage = {},
                palacsintaNewsletterStorage = {}, palacsintaAdvertisingStorage = {};
              export const isUniqueConstraintError = () => false;
            `,
          }));
        },
      }],
    });
    process.chdir(temp);
    await mkdir(resolve(temp, "data"), { recursive: true });
    await writeFile(resolve(temp, "data/palacsinta-moderators.json"), JSON.stringify([{
      id: 1, username: "upload-test", name: "Upload test", active: true, permissions: ["recipes"],
      pwHash: createHash("sha256").update("test-password:palacsinta:upload-test:2024").digest("hex"),
    }]));
    const { default: app } = await import(pathToFileURL(bundle).href);
    app.use((_err, _req, res, _next) => res.status(500).json({ error: "database failed" }));
    server = await new Promise(resolve => { const server = app.listen(0, "127.0.0.1", () => resolve(server)); });
    const base = `http://127.0.0.1:${server.address().port}`;
    const login = await fetch(`${base}/palacsinta-api/admin/login`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "moderator", username: "upload-test", password: "test-password" }),
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get("set-cookie").split(";")[0];
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXioAAAAASUVORK5CYII=", "base64");
    async function upload({ id = "1", auth = true, type = "image/png", name = "photo.php", bytes = png, field = "image", empty = false } = {}) {
      const body = new FormData();
      if (!empty) body.append(field, new Blob([bytes], { type }), name);
      return fetch(`${base}/palacsinta-api/admin/upload/recipe/${id}`, {
        method: "POST", headers: auth ? { Cookie: cookie } : {}, body,
      });
    }
    assert.equal((await upload({ auth: false })).status, 401);
    assert.equal((await upload({ id: "bad" })).status, 400);
    assert.equal((await upload({ id: "2" })).status, 404);
    assert.equal((await upload({ empty: true })).status, 400);
    assert.equal((await upload({ type: "text/plain" })).status, 400);
    assert.equal((await upload({ field: "other" })).status, 400);
    assert.equal((await upload({ bytes: Buffer.alloc(10 * 1024 * 1024 + 1) })).status, 400);
    assert.equal(state.image, "https://example.com/old.jpg");
    assert.deepEqual(await readdir(resolve(temp, "uploads/palacsinta/recipes")), []);
    const res = await upload();
    assert.equal(res.status, 200);
    const { url } = await res.json();
    assert.match(url, /^\/palacsinta-api\/uploads\/recipes\/1-[\w-]+\.png$/);
    assert.equal(state.image, url);
    assert.deepEqual(await readFile(resolve(temp, `uploads/palacsinta/recipes/${url.split("/").pop()}`)), png);
    const served = await fetch(`${base}${url}`);
    assert.equal(served.status, 200);
    assert.match(served.headers.get("content-type"), /image\/png/);
    assert.deepEqual(Buffer.from(await served.arrayBuffer()), png);
    const replacement = await (await upload()).json();
    assert.notEqual(replacement.url, url);
    assert.equal(state.image, replacement.url);
    const files = await readdir(resolve(temp, "uploads/palacsinta/recipes"));
    state.fail = true;
    assert.equal((await upload()).status, 500);
    assert.deepEqual(await readdir(resolve(temp, "uploads/palacsinta/recipes")), files);
    state.fail = false;
    state.missing = true;
    assert.equal((await upload()).status, 404);
    assert.deepEqual(await readdir(resolve(temp, "uploads/palacsinta/recipes")), files);
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    process.chdir(cwd);
    delete globalThis.__recipeUploadTest;
    await rm(bundle, { force: true });
    await rm(temp, { recursive: true, force: true });
  }
});