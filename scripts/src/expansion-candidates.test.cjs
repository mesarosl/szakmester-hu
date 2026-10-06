const {test}=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {addCandidates,addValidCountries}=require("./publish-expansion-candidates.cjs");
const extra=["es","pt","dk","bg","tr"].map(code=>({code,name:code,flag:code}));
for(const record of ['{code:"sk",name:"Slowakije"}','{ code: "sk", flag: "🇸🇰", name: "Szlovákia" }','{code:"sk",flag:"🇸🇰",names:{si:"Slovaška",hr:"Slovačka"}}']){
  test("adds five candidates without replacing existing controls: "+record,()=>{
    const before=`const countries=[{code:"gr",name:"Greece"},${record}]; capture(countries);`;
    const after=addCandidates(before,extra);let result;vm.runInNewContext(after,{capture:r=>{result=r;}});
    assert.equal(result.length,7);assert.equal(result[0].code,"gr");assert.equal(result[1].code,"sk");
    assert.deepEqual(Array.from(result.slice(2),r=>r.code),["es","pt","dk","bg","tr"]);
    assert.throws(()=>addCandidates(after,extra));
  });
}
test("only the PHP allowlist changes, all old codes retained",()=>{
  const prefix="<?php\n// existing protected behavior\n",suffix="\n$file='existing storage';\n";
  const source=prefix+"$valid = ['it','ro','al','gr','nl','be','no','sk'];"+suffix;
  const after=addValidCountries(source);assert.ok(after.startsWith(prefix));assert.ok(after.endsWith(suffix));
  for(const c of ["it","ro","al","gr","nl","be","no","sk","es","pt","dk","bg","tr"])assert.ok(after.includes("'"+c+"'"));
  assert.equal(after,addValidCountries(after));assert.throws(()=>addValidCountries("$valid=['sk'];"));
});
