"use strict";
const fs = require("node:fs/promises");
const ts = require("typescript");
const {translate, isHuman} = require("./at-de-question-localization.cjs");
async function main() {
  const source = await fs.readFile("artifacts/fachmeister/public/js/master-onboarding-form-v1.js", "utf8");
  const ast = ts.createSourceFile("master.js", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const labels = new Set();
  function add(value) {
    const text = value.trim().replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
    if (text && text.length < 1600 && !/[{}]|__EXPR_/.test(text) &&
        !/^(?:https?:|[/.#])/.test(text) && isHuman(text)) labels.add(text);
  }
  function visit(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) ||
        ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      const value = node.text;
      if (!value.includes("<")) add(value);
      else {
        value.split(/<[^>]*>/).forEach(add);
        for (const match of value.matchAll(/(?:placeholder|title|aria-label)=["']([^"']+)["']/g)) add(match[1]);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  const dir = "generated-artifacts/at-de-parity/master-labels";
  await fs.mkdir(dir, {recursive:true});
  const dictionary = await translate([...labels], dir + "/de.json");
  Object.assign(dictionary, {"Szakmester.hu":"Fachmeister.eu","SZAKMESTER":"FACHMEISTER","Ausztria":"Österreich"});
  await fs.writeFile("artifacts/fachmeister/public/data/fachmeister-master-labels.de.json", JSON.stringify(dictionary, null, 2) + "\n");
  console.log("NATIVE MASTER UI LABELS READY", Object.keys(dictionary).length);
}
main().catch(error => {console.error("MASTER_LABELS_FAILED", error.message);process.exitCode=1;});
