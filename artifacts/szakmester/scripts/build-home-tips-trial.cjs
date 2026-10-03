/* The approved design is rendered to inert HTML, not connected to admin storage.
   This is an explicitly labelled, reversible Hungarian-only visual trial. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { createRequire } = require("node:module");
const os = require("node:os");

async function build() {
  const root = path.resolve(__dirname, "../../..");
  const sandbox = path.join(root, "artifacts/mockup-sandbox");
  const sandboxRequire = createRequire(path.join(sandbox, "package.json"));
  const viteRequire = createRequire(sandboxRequire.resolve("vite/package.json"));
  const esbuild = viteRequire("esbuild");
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "hu-paper-render-"));
  try {
    await esbuild.build({
      stdin: {
        contents: 'export { StickyNotes } from "./StickyNotes"; export { previewArticles } from "./_preview-data";',
        resolveDir: path.join(sandbox, "src/components/mockups/szakmester-tips"),
        sourcefile: "approved-paper-render.tsx",
        loader: "tsx",
      },
      bundle: true, platform: "node", format: "cjs", jsx: "automatic",
      outfile: path.join(temp, "render.cjs"),
      plugins: [{
        name: "no-global-design-css",
        setup(builder) {
          builder.onLoad({ filter: /\.css$/ }, () => ({ contents: "", loader: "js" }));
        },
      }],
      external: ["react", "react/jsx-runtime"],
    });
    // Resolve React from the owning artifact, even though the temporary module is outside it.
    const Module = require("node:module");
    const serverModule = new Module(path.join(temp, "render.cjs"));
    serverModule.filename = path.join(temp, "render.cjs");
    serverModule.paths = Module._nodeModulePaths(path.join(sandbox, "src"));
    serverModule._compile(await fs.readFile(serverModule.filename, "utf8"), serverModule.filename);
    const { StickyNotes, previewArticles } = serverModule.exports;
    const React = sandboxRequire("react");
    const { renderToStaticMarkup } = sandboxRequire("react-dom/server");
    let markup = renderToStaticMarkup(React.createElement(StickyNotes));
    markup = markup.replace("Látványterv · mintatartalom", "Próbamegjelenés · mintatartalom");
    markup = markup.replace(/ data-article-href="[^"]*"/g, "");
    if ((markup.match(/class="sn-note sn-note-/g) || []).length !== 6) {
      throw new Error("The reviewed design must contain exactly six paper notes.");
    }
    const runtime = require("../public/js/home-tips-trial-runtime.cjs");
    const js = `/* Szakmester.hu only: labelled paper-note visual trial. */\n(${runtime.toString()})(${JSON.stringify(markup)},${JSON.stringify(previewArticles)});\n`;
    const css = await fs.readFile(path.join(sandbox, "src/components/mockups/szakmester-tips/sticky-notes.css"), "utf8")
      + "\n.sn-live-dialog{margin:auto;border:0;max-height:86dvh}.sn-live-dialog::backdrop{background:rgba(14,28,48,.62);backdrop-filter:blur(4px)}"
      + "\n.sn-published-link{display:block;text-align:center;padding:0 1rem 1.5rem;color:#142d53;font:600 .85rem/1.5 'DM Sans',sans-serif;text-decoration:underline;min-height:44px}\n";
    const digest = bytes => crypto.createHash("sha256").update(bytes).digest("hex").slice(0, 12);
    const jsName = `js/home-tips-trial-${digest(js)}.js`;
    const cssName = `css/home-tips-trial-${digest(css)}.css`;
    const publicDir = path.join(root, "artifacts/szakmester/public");
    await fs.writeFile(path.join(publicDir, jsName), js);
    await fs.writeFile(path.join(publicDir, cssName), css);
    await fs.writeFile(path.join(publicDir, "home-tips-trial-manifest.json"), JSON.stringify({
      version: 1, site: "szakmester.hu", mode: "labelled-visual-trial", js: jsName, css: cssName,
    }, null, 2) + "\n");
    console.log(JSON.stringify({ js: jsName, css: cssName, noteCount: 6 }));
  } finally {
    await fs.rm(temp, { recursive: true, force: true });
  }
}
if (require.main === module) build().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { build };