"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {execFileSync}=require("node:child_process");
const {parseHTML}=require("../node_modules/linkedom");
const filename="artifacts/szakmester/public/registration.php";
const before=execFileSync("git",["show","HEAD:"+filename],{encoding:"utf8"});
const after=fs.readFileSync(filename,"utf8");
const quote=value=>"'"+value.replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'";
function render(source,query,host="www.szakmester.hu"){
 const code='$_SERVER["HTTP_HOST"]='+quote(host)+';$_GET=json_decode('+quote(JSON.stringify(query))+',true);'
  +'$source=stream_get_contents(STDIN);$source=str_replace("__DIR__",'+quote(quote(path.resolve(path.dirname(filename))))+',$source);eval(substr($source,5));';
 return parseHTML(execFileSync("php",["-r",code],{input:source,encoding:"utf8",maxBuffer:1024*1024})).document;
}
const fields=document=>Array.from(document.querySelectorAll("form,input,select,textarea,button"),element=>({
 tag:element.tagName,text:element.tagName==="BUTTON"?element.textContent:null,
 attributes:Array.from(element.attributes,attribute=>[attribute.name,attribute.value])
}));
for(const test of [
 {country:"hu",role:"master"},
 {country:"hu",role:"master",mode:"login"},
 {country:"hu",role:"master",email_start:"a".repeat(64)},
 {country:"hu",role:"worker"},
 {country:"hu",role:"megrendelo"}
]){
 const original=render(before,test),current=render(after,test);
 const themed=test.role==="master";
 assert.equal(current.body.getAttribute("data-registration-theme")==="master-green",themed);
 assert.equal(!!current.head.querySelector('link[href*="master-registration-entry-green-v1.css"]'),themed);
 assert.deepEqual(fields(current),fields(original),"Existing field/button contracts must not change");
 assert.equal(current.body.textContent,original.body.textContent,"Existing text must not change");
 assert(current.querySelector("footer"),"Footer must remain present");
 console.log("PASS HU "+test.role+" "+(test.mode||test.email_start&&"verification"||"signup")+": correct theme, unchanged fields/text/footer");
}
const foreign=render(after,{country:"de",role:"master"},"www.fachmeister.eu");
assert.equal(foreign.body.hasAttribute("data-registration-theme"),false);
assert.equal(!!foreign.querySelector('link[href*="master-registration-entry-green-v1.css"]'),false);
console.log("PASS foreign master registration remains unchanged");
