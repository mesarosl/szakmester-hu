const test=require("node:test");
const assert=require("node:assert/strict");
const ts=require("typescript");
const {translate}=require("./romania-mirror-localizer.cjs");
test("mirror retains TypeScript control flow while localizing UI literals",()=>{
  const source=`interface Action { type: "DISMISS_TOAST"; id?: string; }
    const label = "Kapcsolat";
    function run(action: Action) { const { id } = action;
      // This code is not a JSX text node.
      if (id) return id; else return label; }`;
  const output=translate(source,"test.ts").code;
  assert.ok(output.includes('"Contact"'));
  assert.ok(output.includes('else return label'));
  assert.equal(ts.createSourceFile("test.ts",output,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS).parseDiagnostics.length,0);
});
test("mirror translates JSX labels without changing markup or machine identifiers",()=>{
  const source=`const view = <section className="same-original-grid" data-role="master"><h1>Merre <em>induljon?</em></h1><a href="/kontakt">Kapcsolat</a></section>;`;
  const output=translate(source,"test.tsx").code;
  assert.ok(output.includes('className="same-original-grid"'));
  assert.ok(output.includes('data-role="master"'));
  assert.ok(output.includes('href="/kontakt"'));
  assert.ok(output.includes('Încotro'));
  assert.ok(output.includes('pornim?'));
  assert.equal(ts.createSourceFile("test.tsx",output,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX).parseDiagnostics.length,0);
});
test("mirror preserves interpolations in explanatory text",()=>{
  const source='const label = `Kapcsolat${person}Merre`;';
  const output=translate(source,"test.js").code;
  assert.ok(output.includes('${person}'));
  assert.equal(ts.createSourceFile("test.js",output,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS).parseDiagnostics.length,0);
});
