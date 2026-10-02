const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { run, allowedTarget } = require("./loopia-targeted-release.cjs");

const remoteRoot = "/fachmeister.eu/public_html";
const fakeSyntheticFTPenv = Object.freeze({
  FTP_HOST: "synthetic.invalid",
  FTP_USER: "test-only-user",
  FTP_PASSWORD: "test-only-password",
});

const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const livePath = (relative) => `${remoteRoot}/${relative}`;

async function fixture() {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "loopia-release-test-"));
  const candidates = path.join(directory, "candidates");
  await fs.mkdir(candidates, { recursive: true });
  return {
    directory,
    async candidate(name, contents) {
      const file = path.join(candidates, name);
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, contents);
      return file;
    },
    async manifest(
      files,
      site = "fachmeister",
      profile = site === "werkbijons" ? "visual-only" : "country-footer",
      extra = {},
    ) {
      const manifestPath = path.join(directory, "manifest.json");
      const protectedPaths = site === "werkbijons"
        ? [".htaccess", "categorieen/index.php", "data/category-catalog.nl.json"]
        : ["index.php", ".htaccess", "php/country-category-seo.php"];
      const protectedChecks = profile === "visual-only"
        ? protectedPaths.map((remote) => ({
          remote,
          expectedSha256: sha256(Buffer.from(`protected:${remote}`)),
        }))
        : undefined;
      await fs.writeFile(
        manifestPath,
        JSON.stringify({
          profile,
          site,
          ...(protectedChecks ? { protectedChecks } : {}),
          ...extra,
          files,
        }),
      );
      return manifestPath;
    },
    async cleanup() {
      await fs.rm(directory, { recursive: true, force: true });
    },
  };
}

function makeMockFTP(initialFiles = {}, hooks = {}) {
  const files = new Map();
  const directories = new Set(["/"]);
  const calls = {
    access: [],
    list: [],
    downloads: [],
    uploads: [],
    renames: [],
    removes: [],
    ensureDirs: [],
    closes: 0,
  };

  function addDirectory(directory) {
    let current = path.posix.resolve(directory);
    const missing = [];
    while (!directories.has(current)) {
      missing.push(current);
      current = path.posix.dirname(current);
    }
    for (const item of missing.reverse()) directories.add(item);
  }

  for (const [remote, content] of Object.entries(initialFiles)) {
    addDirectory(path.posix.dirname(remote));
    files.set(remote, Buffer.from(content));
  }

  const client = {
    async access(options) {
      calls.access.push(options);
    },
    async list(directory) {
      calls.list.push(directory);
      const prefix = directory === "/" ? "/" : `${directory}/`;
      const entries = new Map();
      for (const child of directories) {
        if (child === directory || !child.startsWith(prefix)) continue;
        const remainder = child.slice(prefix.length);
        if (remainder && !remainder.includes("/")) {
          entries.set(remainder, { name: remainder, isDirectory: true });
        }
      }
      for (const remote of files.keys()) {
        if (!remote.startsWith(prefix)) continue;
        const remainder = remote.slice(prefix.length);
        if (remainder && !remainder.includes("/")) {
          entries.set(remainder, { name: remainder, isDirectory: false });
        }
      }
      return [...entries.values()];
    },
    async downloadTo(localPath, remote) {
      calls.downloads.push({ localPath, remote });
      if (!files.has(remote)) throw new Error(`Mock remote file missing: ${remote}`);
      let contents = Buffer.from(files.get(remote));
      if (hooks.corruptStageReadback && remote.includes("/.release-")) {
        contents = Buffer.concat([contents, Buffer.from("-corrupt-readback")]);
      }
      await fs.writeFile(localPath, contents);
    },
    async uploadFrom(localPath, remote) {
      calls.uploads.push({ localPath, remote });
      addDirectory(path.posix.dirname(remote));
      if (hooks.failUpload?.(remote, calls.uploads.length)) {
        const candidate = await fs.readFile(localPath);
        files.set(remote, candidate.subarray(0, Math.max(1, Math.floor(candidate.length / 2))));
        throw new Error(`Synthetic upload failure: ${remote}`);
      }
      files.set(remote, await fs.readFile(localPath));
    },
    async rename(from, to) {
      calls.renames.push({ from, to });
      if (!files.has(from)) throw new Error(`Mock staging file missing: ${from}`);
      addDirectory(path.posix.dirname(to));
      files.set(to, files.get(from));
      files.delete(from);
      if (hooks.throwAfterRenameOnceFor === to && !hooks.renameErrorThrown) {
        hooks.renameErrorThrown = true;
        throw new Error("Synthetic FTP response lost after server commit");
      }
    },
    async remove(remote) {
      calls.removes.push(remote);
      if (!files.delete(remote)) throw new Error(`Mock remote file missing for remove: ${remote}`);
    },
    async ensureDir(directory) {
      calls.ensureDirs.push(directory);
      addDirectory(directory);
    },
    close() {
      calls.closes += 1;
    },
  };

  return {
    client,
    calls,
    contents(remote) {
      return files.has(remote) ? Buffer.from(files.get(remote)) : undefined;
    },
    remoteFiles() {
      return [...files.keys()];
  },
    hasStagingOrphans() {
      return [...files.keys()].some((remote) => /\/\.(release|restore)-/.test(remote));
    },
  };
}

test("atomically replaces a verified PHP target through an extension-preserving stage over secure FTP", async () => {
  const temp = await fixture();
  try {
    const previous = Buffer.from("old helper");
    const next = Buffer.from("new helper");
    const local = await temp.candidate("helper.php", next);
    const remote = makeMockFTP({ [livePath("php/helper.php")]: previous });
    const manifestPath = await temp.manifest([{
      local,
      remote: "php/helper.php",
      mode: "replace",
      expectedSha256: sha256(previous),
    }]);

    await run(manifestPath, {
      client: remote.client,
      environment: fakeSyntheticFTPenv,
    });

    assert.deepEqual(remote.contents(livePath("php/helper.php")), next);
    assert.equal(remote.calls.access.length, 1);
    assert.equal(remote.calls.access[0].secure, true);
    assert.equal(remote.calls.access[0].secureOptions.rejectUnauthorized, true);
    assert.equal(remote.calls.renames.length, 1);
    assert.equal(remote.calls.renames[0].to, livePath("php/helper.php"));
    assert.match(path.posix.basename(remote.calls.renames[0].from), /^\.release-.+helper\.php$/);
    assert.ok(remote.calls.uploads.every(({ remote: target }) => target !== livePath("php/helper.php")));
    assert.equal(remote.hasStagingOrphans(), false);
    assert.equal(remote.calls.closes, 1);
  } finally {
    await temp.cleanup();
  }
});

test("a failed upload while staging keeps the complete old entry and leaves no staging orphan", async () => {
  const temp = await fixture();
  try {
    const previous = Buffer.from("complete previous admin entry");
    const next = Buffer.from("candidate admin entry");
    const local = await temp.candidate("index.php", next);
    const remotePath = livePath("admin/index.php");
    const manifestPath = await temp.manifest([{
      local,
      remote: "admin/index.php",
      mode: "replace",
      expectedSha256: sha256(previous),
      entry: true,
    }]);
    const remote = makeMockFTP({ [remotePath]: previous }, {
      failUpload: (target) => target.includes("/.release-"),
    });

    await assert.rejects(
      run(manifestPath, { client: remote.client, environment: fakeSyntheticFTPenv }),
      /Synthetic upload failure/,
    );

    assert.deepEqual(remote.contents(remotePath), previous);
    assert.equal(remote.calls.renames.length, 0);
    assert.equal(remote.hasStagingOrphans(), false);
    assert.ok(remote.calls.uploads.every(({ remote: target }) => target !== remotePath));
  } finally {
    await temp.cleanup();
  }
});

test("failure after committing new fixed-name code removes only that code and preserves versioned assets", async () => {
  const temp = await fixture();
  try {
    const adminBefore = Buffer.from("existing admin entry");
    const helper = await temp.candidate("helper.php", "new fixed helper");
    const asset = await temp.candidate("app.js", "versioned asset contents");
    const admin = await temp.candidate("index.php", "new admin entry");
    const adminPath = livePath("admin/index.php");
    const helperPath = livePath("php/helper.php");
    const assetPath = livePath("assets/app.2025.js");
    const remote = makeMockFTP({ [adminPath]: adminBefore }, {
      failUpload: (target) => target.includes("/.release-") && target.endsWith("-index.php"),
    });
    const manifestPath = await temp.manifest([
      { local: helper, remote: "php/helper.php", mode: "new" },
      { local: asset, remote: "assets/app.2025.js", mode: "versioned" },
      {
        local: admin,
        remote: "admin/index.php",
        mode: "replace",
        expectedSha256: sha256(adminBefore),
        entry: true,
      },
    ]);

    await assert.rejects(
      run(manifestPath, { client: remote.client, environment: fakeSyntheticFTPenv }),
      /Synthetic upload failure/,
    );

    assert.equal(remote.contents(helperPath), undefined);
    assert.deepEqual(remote.contents(assetPath), Buffer.from("versioned asset contents"));
    assert.deepEqual(remote.contents(adminPath), adminBefore);
    assert.equal(remote.hasStagingOrphans(), false);
    assert.ok(remote.calls.uploads.every(({ remote: target }) =>
      target !== helperPath && target !== assetPath && target !== adminPath));
  } finally {
    await temp.cleanup();
  }
});

test("restores the old replacement when rename commits remotely but its FTP response errors", async () => {
  const temp = await fixture();
  try {
    const previous = Buffer.from("old helper stays recoverable");
    const next = Buffer.from("new helper that reached the server");
    const local = await temp.candidate("helper.php", next);
    const remotePath = livePath("php/helper.php");
    const remote = makeMockFTP({ [remotePath]: previous }, {
      throwAfterRenameOnceFor: remotePath,
    });
    const manifestPath = await temp.manifest([{
      local,
      remote: "php/helper.php",
      mode: "replace",
      expectedSha256: sha256(previous),
    }]);

    await assert.rejects(
      run(manifestPath, { client: remote.client, environment: fakeSyntheticFTPenv }),
      /response lost after server commit/,
    );

    assert.deepEqual(remote.contents(remotePath), previous);
    assert.equal(remote.calls.renames.length, 2);
    assert.ok(remote.calls.uploads.every(({ remote: target }) => target !== remotePath));
    assert.ok(remote.calls.uploads.some(({ remote: target }) =>
      /\/\.restore-.+helper\.php$/.test(target)));
    assert.equal(remote.hasStagingOrphans(), false);
  } finally {
    await temp.cleanup();
  }
});

test("changed replacement baselines and existing new-file collisions refuse all writes", async (t) => {
  await t.test("changed replacement baseline", async () => {
    const temp = await fixture();
    try {
      const local = await temp.candidate("helper.php", "candidate");
      const remotePath = livePath("php/helper.php");
      const actual = Buffer.from("externally changed baseline");
      const remote = makeMockFTP({ [remotePath]: actual });
      const manifestPath = await temp.manifest([{
        local,
        remote: "php/helper.php",
        mode: "replace",
        expectedSha256: sha256(Buffer.from("original expected baseline")),
      }]);

      await assert.rejects(
        run(manifestPath, { client: remote.client, environment: fakeSyntheticFTPenv }),
        /Live baseline changed/,
      );
      assert.equal(remote.calls.uploads.length, 0);
      assert.equal(remote.calls.renames.length, 0);
      assert.deepEqual(remote.contents(remotePath), actual);
    } finally {
      await temp.cleanup();
    }
  });

  await t.test("existing-file collision for a new target", async () => {
    const temp = await fixture();
    try {
      const local = await temp.candidate("app.js", "candidate");
      const remotePath = livePath("assets/app.js");
      const actual = Buffer.from("pre-existing asset");
      const remote = makeMockFTP({ [remotePath]: actual });
      const manifestPath = await temp.manifest([{
        local,
        remote: "assets/app.js",
        mode: "new",
      }]);

      await assert.rejects(
        run(manifestPath, { client: remote.client, environment: fakeSyntheticFTPenv }),
        /Existing-file collision/,
      );
      assert.equal(remote.calls.uploads.length, 0);
      assert.equal(remote.calls.renames.length, 0);
      assert.deepEqual(remote.contents(remotePath), actual);
    } finally {
      await temp.cleanup();
    }
  });
});

test("refuses protected admin-data targets before connecting or writing", async () => {
  const temp = await fixture();
  try {
    const local = await temp.candidate("secret.json", "not for release");
    const remote = makeMockFTP();
    const manifestPath = await temp.manifest([{
      local,
      remote: "php/admin-data/secret.json",
      mode: "new",
    }]);

    await assert.rejects(
      run(manifestPath, { client: remote.client, environment: fakeSyntheticFTPenv }),
      /Protected admin storage/,
    );
    assert.equal(remote.calls.access.length, 0);
    assert.equal(remote.calls.uploads.length, 0);
    assert.equal(remote.calls.renames.length, 0);
  } finally {
    await temp.cleanup();
  }
});

test("a staged checksum mismatch cannot modify a live target and cleans its staging file", async () => {
  const temp = await fixture();
  try {
    const local = await temp.candidate("app.js", "candidate asset");
    const remotePath = livePath("assets/app.js");
    const remote = makeMockFTP({}, { corruptStageReadback: true });
    const manifestPath = await temp.manifest([{
      local,
      remote: "assets/app.js",
      mode: "new",
    }]);

    await assert.rejects(
      run(manifestPath, { client: remote.client, environment: fakeSyntheticFTPenv }),
      /Staged readback mismatch/,
    );

    assert.equal(remote.contents(remotePath), undefined);
    assert.equal(remote.calls.renames.length, 0);
    assert.equal(remote.hasStagingOrphans(), false);
    assert.ok(remote.calls.uploads.every(({ remote: target }) => target !== remotePath));
  } finally {
    await temp.cleanup();
  }
});

test("WerkBijOns visual allowlist includes static entries and assets but excludes live controllers and data", () => {
  assert.equal(allowedTarget("werkbijons", "index.html"), true);
  assert.equal(allowedTarget("werkbijons", "categorieen/index.html"), true);
  assert.equal(allowedTarget("werkbijons", "registratie/vakman/index.html"), true);
  assert.equal(allowedTarget("werkbijons", "assets/index-newhash.js"), true);
  assert.equal(allowedTarget("werkbijons", "assets/font-newhash.woff2"), true);
  assert.equal(allowedTarget("werkbijons", "images/new-hero.webp"), true);
  assert.equal(allowedTarget("werkbijons", "categorieen/index.php"), false);
  assert.equal(allowedTarget("werkbijons", "data/category-catalog.nl.json"), false);
  assert.equal(allowedTarget("werkbijons", ".htaccess"), false);
  assert.equal(allowedTarget("werkbijons", "admin-data/users.json"), false);
  assert.equal(allowedTarget("werkbijons", "not-in-the-reviewed-route-list/index.html"), false);
  assert.equal(allowedTarget("fachmeister", "index.html", "visual-only"), true);
  assert.equal(allowedTarget("fachmeister", "php/controller.php", "visual-only"), false);
  assert.equal(allowedTarget("fachmeister", "php/controller.php", "country-footer"), true);
  assert.equal(allowedTarget("werkbijons", "index.html", "country-footer"), false);
});

test("WerkBijOns guarded publisher rejects controller/catalog targets before connecting", async () => {
  const temp = await fixture();
  try {
    const local = await temp.candidate("dispatcher.php", "<?php // must remain untouched");
    const remote = makeMockFTP();
    const manifestPath = await temp.manifest([{
      local,
      remote: "categorieen/index.php",
      mode: "replace",
      expectedSha256: sha256(Buffer.from("current controller baseline")),
    }], "werkbijons", "visual-only");
    await assert.rejects(
      run(manifestPath, {
        validateOnly: true,
        client: remote.client,
        environment: fakeSyntheticFTPenv,
      }),
      /outside the code\/publication allowlist/,
    );
    assert.equal(remote.calls.access.length, 0);
    assert.equal(remote.calls.uploads.length, 0);
  } finally {
    await temp.cleanup();
  }
});

test("visual-only profile validates reviewed entries, bundle links, and complete media inventory offline", async () => {
  const temp = await fixture();
  try {
    const js = await temp.candidate("app.js", "window.release='safe'");
    const css = await temp.candidate("app.css", "body{color:#123}");
    const mediaBytes = Buffer.from("reviewed image payload");
    const media = await temp.candidate("hero.png", mediaBytes);
    const entry = await temp.candidate(
      "index.html",
      '<link rel="stylesheet" href="/assets/app-release.css"><script src="/assets/app-release.js"></script>',
    );
    const remote = makeMockFTP();
    const manifestPath = await temp.manifest([
      { local: js, remote: "assets/app-release.js", mode: "versioned" },
      { local: css, remote: "assets/app-release.css", mode: "versioned" },
      { local: media, remote: "images/hero.png", mode: "new" },
      {
        local: entry,
        remote: "index.html",
        mode: "replace",
        expectedSha256: "a".repeat(64),
        entry: true,
      },
    ], "fachmeister", "visual-only", {
      entryScope: ["index.html"],
      mediaInventory: {
        complete: true,
        roots: ["assets/** media", "images/**", "flags/**", "fonts/**", "root-level media"],
        files: [{ remote: "images/hero.png", sha256: sha256(mediaBytes) }],
      },
    });
    await run(manifestPath, {
      validateOnly: true,
      client: remote.client,
      environment: fakeSyntheticFTPenv,
    });
    assert.equal(remote.calls.access.length, 0);
    assert.equal(remote.calls.uploads.length, 0);
  } finally {
    await temp.cleanup();
  }
});

test("visual-only profile rejects PHP/data, incomplete entry scope, and missing inventory", async (t) => {
  await t.test("protected targets", async () => {
    const temp = await fixture();
    try {
      const local = await temp.candidate("controller.php", "<?php return;");
      const remote = makeMockFTP();
      const manifestPath = await temp.manifest([{
        local,
        remote: "php/controller.php",
        mode: "replace",
        expectedSha256: "a".repeat(64),
      }], "fachmeister", "visual-only");
      await assert.rejects(
        run(manifestPath, { validateOnly: true, client: remote.client }),
        /outside the code\/publication allowlist/,
      );
      assert.equal(remote.calls.access.length, 0);
    } finally {
      await temp.cleanup();
    }
  });

  await t.test("missing inventory/scope", async () => {
    const temp = await fixture();
    try {
      const js = await temp.candidate("app.js", "bundle");
      const css = await temp.candidate("app.css", "style");
      const entry = await temp.candidate(
        "index.html",
        '<link rel="stylesheet" href="/assets/app.css"><script src="/assets/app.js"></script>',
      );
      const remote = makeMockFTP();
      const manifestPath = await temp.manifest([
        { local: js, remote: "assets/app.js", mode: "versioned" },
        { local: css, remote: "assets/app.css", mode: "versioned" },
        {
          local: entry,
          remote: "index.html",
          mode: "replace",
          expectedSha256: "a".repeat(64),
          entry: true,
        },
      ], "fachmeister", "visual-only", { entryScope: ["index.html"] });
      await assert.rejects(
        run(manifestPath, { validateOnly: true, client: remote.client }),
        /complete explicit media inventory/,
      );
      assert.equal(remote.calls.access.length, 0);
    } finally {
      await temp.cleanup();
    }
  });
});

test("visual-only release aborts on protected controller drift before any write", async () => {
  const temp = await fixture();
  try {
    const js = await temp.candidate("protected-check.js", "release js");
    const css = await temp.candidate("protected-check.css", "release css");
    const entry = await temp.candidate(
      "protected-check.html",
      '<link rel="stylesheet" href="/assets/release.css"><script src="/assets/release.js"></script>',
    );
    const oldEntry = Buffer.from("old reviewed live html");
    const manifestPath = await temp.manifest([
      { local: js, remote: "assets/release.js", mode: "versioned" },
      { local: css, remote: "assets/release.css", mode: "versioned" },
      {
        local: entry,
        remote: "index.html",
        mode: "replace",
        expectedSha256: sha256(oldEntry),
        entry: true,
      },
    ], "fachmeister", "visual-only", {
      entryScope: ["index.html"],
      mediaInventory: {
        complete: true,
        roots: ["assets/** media", "images/**", "flags/**", "fonts/**", "root-level media"],
        files: [],
      },
    });
    const remote = makeMockFTP({
      [livePath("index.html")]: oldEntry,
      [livePath("index.php")]: "protected:index.php",
      [livePath(".htaccess")]: "changed since the reviewed snapshot",
      [livePath("php/country-category-seo.php")]: "protected:php/country-category-seo.php",
    });
    await assert.rejects(
      run(manifestPath, { client: remote.client, environment: fakeSyntheticFTPenv }),
      /Protected live baseline changed: \.htaccess/,
    );
    assert.equal(remote.calls.uploads.length, 0);
    assert.equal(remote.calls.renames.length, 0);
    assert.deepEqual(remote.contents(livePath("index.html")), oldEntry);
  } finally {
    await temp.cleanup();
  }
});

test("WerkBijOns visual-only profile requires every physical entry including category dispatcher entry", async () => {
  const temp = await fixture();
  try {
    const js = await temp.candidate("wbo.js", "window.release='wbo'");
    const css = await temp.candidate("wbo.css", "body{color:#123}");
    const html = '<link rel="stylesheet" href="/assets/wbo-release.css"><script src="/assets/wbo-release.js"></script>';
    const expectedEntries = [
      "index.html",
      ...require("./country-parity-release-manifest.cjs").allowedStaticRoutes
        .map((route) => `${route}/index.html`),
    ];
    const entryTargets = await Promise.all(expectedEntries.map(async (remote) => {
      const local = await temp.candidate(`wbo-entries/${remote}`, html);
      return {
        local,
        remote,
        mode: "replace",
        expectedSha256: sha256(Buffer.from(`reviewed:${remote}`)),
        entry: true,
      };
    }));
    const remote = makeMockFTP();
    const manifestPath = await temp.manifest([
      { local: js, remote: "assets/wbo-release.js", mode: "versioned" },
      { local: css, remote: "assets/wbo-release.css", mode: "versioned" },
      ...entryTargets,
    ], "werkbijons", "visual-only", {
      entryScope: expectedEntries,
      mediaInventory: {
        complete: true,
        roots: ["assets/** media", "images/**", "flags/**", "fonts/**", "root-level media"],
        files: [],
      },
    });
    await run(manifestPath, {
      validateOnly: true,
      client: remote.client,
      environment: fakeSyntheticFTPenv,
    });
    assert.equal(remote.calls.access.length, 0);
  } finally {
    await temp.cleanup();
  }
});