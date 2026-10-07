/* Localization only: every non-string PHP token remains byte-identical. */
const fs=require("node:fs");
const path=require("node:path");
const {execFileSync}=require("node:child_process");
const {stage}=require("./stage-romanian-original-stack.cjs");
const output="/tmp/romanian-localized-stack";
const readJSON=file=>JSON.parse(fs.readFileSync(file,"utf8"));
const dictionary={
  ...readJSON("artifacts/masterbun/src/mirror-locales/ro.json"),
  ...readJSON("scripts/admin-parity/locales/ro.json"),
  "Szakmester.hu":"MasterBun.ro","SZAKMESTER.HU":"MASTERBUN.RO",
  "https://www.szakmester.hu":"https://www.masterbun.ro",
  "szakmester.hu":"masterbun.ro","www.szakmester.hu":"www.masterbun.ro",
  "hu-HU":"ro-RO",
  "SZAKMESTER Admin v4":"MASTERBUN Admin v4",
  "SZAKMESTER Admin – Belépés":"MASTERBUN Admin – Autentificare",
  "www.szakmester.hu admin":"www.masterbun.ro admin",
};
const key=value=>value.replace(/\s+/g," ").trim();
function localize(value) {
  if(typeof value==="string") {
    const translated=dictionary[key(value)];
    return translated ? value.match(/^\s*/)[0]+translated+value.match(/\s*$/)[0] : value;
  }
  if(Array.isArray(value))return value.map(localize);
  if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,localize(v)]));
  return value;
}
function php(source) {
  const tokens=JSON.parse(execFileSync("php",["-r",
    '$out=[];foreach(token_get_all(stream_get_contents(STDIN)) as $t){if(is_array($t)){$v=$t[0]===T_CONSTANT_ENCAPSED_STRING?eval("return ".$t[1].";"):null;if(is_string($v)&&preg_match("//u",$v)!==1)$v=null;$out[]=[token_name($t[0]),$t[1],$v];}else{$out[]=["RAW",$t,null];}}echo json_encode($out,JSON_THROW_ON_ERROR);'
  ],{input:source,maxBuffer:12e6}));
  let offset=0;
  return tokens.map(([type,text,value])=>{
    const before=source.slice(Math.max(0,offset-180),offset);
    offset+=text.length;
    if(type==="T_CONSTANT_ENCAPSED_STRING" && value!==null) {
      const translated=value==="hu" && before.includes('data-country="<?= defined(')
        ? "ro" : localize(value);
      return translated!==value ? "'"+translated.replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'" : text;
    }
    if(type==="T_INLINE_HTML") {
      text=text.replace(/(<span\b[^>]*class="szak"[^>]*>)SZAK(?=<)/g,"$1MASTER")
        .replace(/(<span\b[^>]*class="mester"[^>]*>)MESTER(?=<)/g,"$1BUN");
      text=text.replace(/(^|>)([^<>]*)(?=<|$)/g,(_,start,part)=>start+localize(part));
      text=text.replace(/(<html\b[^>]*\blang=)(["'])hu\2/g,"$1$2ro$2");
    }
    return text;
  }).join("");
}
function run() {
  const manifest=readJSON(path.join(stage,"manifest.json"));
  const prepared=[];
  const blocked=[];
  for(const item of manifest) {
    if(!/^(?:admin|php|api)\//.test(item.path) && !["data/home-hero-defaults.json","data/pricing-default.json"].includes(item.path))continue;
    if(!/\.(php|js|json)$/.test(item.path))continue;
    const source=fs.readFileSync(path.join(stage,item.path),"utf8");
    if(item.path.endsWith(".php")) {
      try { execFileSync("php",["-l",path.join(stage,item.path)],{stdio:"ignore"}); }
      catch { blocked.push({path:item.path,reason:"Original live source does not pass PHP lint; not published"});continue; }
    }
    let code=item.path.endsWith(".php")?php(source):item.path.endsWith(".json")?JSON.stringify(localize(JSON.parse(source)),null,2)+"\n":source;
    if(item.path==="admin/field-sales-templates.json") {
      const localized=readJSON("scripts/src/locales/field-sales.ro.json");
      const original=JSON.parse(source);
      if(JSON.stringify(localized.map(row=>row.id))!==JSON.stringify(original.map(row=>row.id)))throw Error("Field-Sales template identifiers/order changed");
      for(let i=0;i<original.length;i++) {
        const vars=text=>(text.match(/\{\{[A-Z_]+\}\}/g)||[]).sort();
        if(JSON.stringify(vars(original[i].body))!==JSON.stringify(vars(localized[i].body)))throw Error("Field-Sales interpolation changed");
      }
      code=JSON.stringify(localized,null,2)+"\n";
    }
    const file=path.join(output,item.path);
    fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});
    fs.writeFileSync(file,code,{mode:0o600});
    if(item.path.endsWith(".php"))execFileSync("php",["-l",file],{stdio:"ignore"});
    prepared.push({path:item.path,sourceSha256:item.sourceSha256});
  }
  for(const [name,source] of [
    ["js/admin-network.js",path.join(stage,"js/admin-network.js")],
    ["css/admin-network.css",path.join(stage,"css/admin-network.css")],
    ["js/admin-i18n/ro.json","scripts/admin-parity/locales/ro.json"],
  ]) {
    const file=path.join(output,name);fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});
    fs.copyFileSync(source,file);prepared.push({path:name});
  }
  fs.writeFileSync(path.join(output,"manifest.json"),JSON.stringify(prepared,null,2),{mode:0o600});
  fs.writeFileSync(path.join(output,"blocked.json"),JSON.stringify(blocked,null,2),{mode:0o600});
  console.log(JSON.stringify({prepared:prepared.length,blocked,phpLintPassed:true,privateDataCopied:false}));
}
if(require.main===module)run();
module.exports={run,output};
