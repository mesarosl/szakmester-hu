"use strict";
const ts = require("typescript");
const fs = require("node:fs/promises");
const zlib = require("node:zlib");
const { spawnSync } = require("node:child_process");
const { connect, OUT } = require("./capture-at-copy.cjs");
const { read, sha } = require("../daily-tips/remote.cjs");
function rewrite(code) {
  const name = "/copy-input.js";
  const options = { allowJs: true, noLib: true, noResolve: true, target: ts.ScriptTarget.Latest };
  const host = ts.createCompilerHost(options);
  host.getSourceFile = file => file === name ? ts.createSourceFile(name, code, options.target, true, ts.ScriptKind.JS) : undefined;
  host.fileExists = file => file === name;
  host.readFile = file => file === name ? code : undefined;
  const program = ts.createProgram([name], options, host), checker = program.getTypeChecker();
  const source = program.getSourceFile(name), edits = [];
  const proxy = "window.__HU_COPY_LOCATION__";
  function declared(symbol) {
    return !!symbol?.declarations?.some(d => ts.isVariableDeclaration(d) || ts.isParameter(d)
      || ts.isBindingElement(d) || ts.isFunctionDeclaration(d) || ts.isClassDeclaration(d)
      || ts.isImportSpecifier(d) || ts.isImportClause(d) || ts.isNamespaceImport(d));
  }
  function reference(node) {
    const p = node.parent;
    if (ts.isPropertyAccessExpression(p) && p.name === node) return false;
    if ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p)) && p.name === node) return false;
    if (ts.isBindingElement(p) && p.propertyName === node) return false;
    const symbol = ts.isShorthandPropertyAssignment(p)
      ? checker.getShorthandAssignmentValueSymbol(p) : checker.getSymbolAtLocation(node);
    return !declared(symbol);
  }
  function replacement(node) {
    const p = node.parent;
    return ts.isBinaryExpression(p) && p.left === node && p.operatorToken.kind === ts.SyntaxKind.EqualsToken
      ? proxy + ".href" : proxy;
  }
  function visit(node) {
    if (ts.isPropertyAccessExpression(node) && node.name.text === "location"
      && ts.isIdentifier(node.expression) && ["window", "self", "globalThis", "document"].includes(node.expression.text)
      && !declared(checker.getSymbolAtLocation(node.expression))) {
      edits.push([node.getStart(source), node.end, replacement(node)]);
      return;
    }
    if (ts.isIdentifier(node) && node.text === "location" && reference(node)) {
      const text = ts.isShorthandPropertyAssignment(node.parent) ? "location:" + proxy : replacement(node);
      edits.push([node.getStart(source), node.end, text]);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  for (const [start, end, value] of edits.sort((a, b) => b[0] - a[0])) code = code.slice(0, start) + value + code.slice(end);
  return code;
}
async function main() {
  const rows = JSON.parse(zlib.gunzipSync(await fs.readFile(OUT + "/source-js-validation.json.gz")));
  for (const file of ["php/content-protection/content-protection.js", "php/category-extension/glyphs.js"]) {
    const c = await connect();
    let bytes;
    try { bytes = await read(c, "/szakmester.hu/public_html/" + file); } finally { c.close(); }
    if (!bytes) throw new Error("Missing actual source dependency");
    rows.push({ file, sourceSha256: sha(bytes), code: bytes.toString("utf8") });
  }
  const output = [];
  for (const row of rows) {
    const code = rewrite(row.code);
    const check = spawnSync("node", ["--check", "--input-type=module"], { input: code, maxBuffer: 4 * 1024 * 1024 });
    if (check.status !== 0) throw new Error("AST rewrite failed: " + row.file);
    output.push({ file: row.file, sourceSha256: row.sourceSha256, sha256: sha(Buffer.from(code)), code });
  }
  const bytes = zlib.gzipSync(JSON.stringify(output));
  await fs.writeFile(OUT + "/compiled-js.json.gz", bytes);
  console.log(JSON.stringify({ scopeAwareScripts: output.length, archiveBytes: bytes.length, sha256: sha(bytes) }));
}
if (require.main === module) main().catch(e => { console.error(e.code || e.message); process.exitCode = 1; });
module.exports = { rewrite };
