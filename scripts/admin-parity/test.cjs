const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),assert=require("node:assert/strict"),cp=require("node:child_process"),vm=require("node:vm");
const {inject}=require("./install.cjs");
const fixture=Buffer.from('<?php $mail="<html><head></head><body>Email stays untouched</body></html>"; function login(){?><html><head></head><body>Login</body></html><?php } ?><html><head></head><body>Admin</body></html>');
const changed=inject(fixture,"de");
assert(changed.includes(Buffer.from('$mail="<html><head></head><body>Email stays untouched</body></html>"')));
assert.equal((changed.toString().match(/src="\/js\/admin-network.js/g)||[]).length,2);
assert(changed.equals(inject(changed,"de")));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"admin-shell-test-"));
fs.writeFileSync(path.join(tmp,"fixture.php"),changed);
cp.execFileSync("php",["-l",path.join(tmp,"fixture.php")]);
const expected=JSON.parse(fs.readFileSync("scripts/admin-parity/source-labels.json"));
for(const file of fs.readdirSync("scripts/admin-parity/locales")){
  const labels=JSON.parse(fs.readFileSync("scripts/admin-parity/locales/"+file));
  assert.equal(Object.keys(labels).length,expected.length);
  expected.forEach(key=>assert.equal(typeof labels[key],"string"));
}
(async()=>{
  for(const [country,stored,language,search] of [["de",null,"de",""],["rs","cyr","sr-Cyrl",""],["rs","cyr","sr-Latn","?script=lat"],["me",null,"sr-Latn-ME",""],["mk",null,"mk-Latn",""]]){
    const ui={nodeValue:"Mentés",parentElement:{closest:selector=>selector.startsWith("input,")?null:{}}};
    const content={nodeValue:"Mentés",parentElement:{closest:selector=>selector.startsWith("input,")?{}:{}}};
    let nodes=[ui,content],loadedUrl;
    const document={currentScript:{dataset:{country},src:"https://example.test/js/admin-network.js?v=1"},documentElement:{},body:{},querySelector:()=>null,querySelectorAll:()=>[],createTreeWalker:()=>({nextNode:()=>nodes.shift()||null})};
    vm.runInNewContext(fs.readFileSync("scripts/admin-parity/admin-network.js","utf8"),{
      document,NodeFilter:{SHOW_TEXT:4},location:{search},URL,URLSearchParams,
      localStorage:{getItem:()=>stored},window:{},MutationObserver:class{observe(){}},setTimeout,console,
      fetch:async url=>{loadedUrl=url.toString();return {ok:true,json:async()=>({"Mentés":"Localized save"})};}
    });
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(document.documentElement.lang,language);
    assert(loadedUrl.endsWith("/admin-i18n/"+language+".json"));
    assert.equal(ui.nodeValue,"Localized save");
    assert.equal(content.nodeValue,"Mentés");
  }
  console.log("PHP/email byte preservation, idempotence, all dictionaries, country/script routing and owner-content protection passed.");
})().catch(e=>{console.error(e);process.exitCode=1;});