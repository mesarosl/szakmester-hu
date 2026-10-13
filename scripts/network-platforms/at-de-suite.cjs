"use strict";
// Country-adapted canonical services. SQL taxonomy stays authoritative in Hungary.
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const {collect}=require("./at-de-services.cjs"),{literals,isHuman,translate}=require("./at-de-question-localization.cjs");
const source="artifacts/szakmester/public",target="artifacts/fachmeister/public";
const entries=["php/sos.php","php/master-suite.php","php/sos-view.php","php/master-suite-dashboard-view.php","php/master-suite-market-view.php","php/master-suite-footer-view.php","php/master-suite-preserved-head.php"];
function scope(text){
 text=text.replace("if (!in_array($host, ['szakmester.hu','www.szakmester.hu'], true)) throw new RuntimeException('Ez a szolgáltatás a szakmester.hu magyar oldalához tartozik.');\n    return ['country'=>'HU','domain'=>'szakmester.hu','brand'=>'Szakmester.hu'];",
 `if (!in_array($host, ['fachmeister.eu','www.fachmeister.eu'], true)) throw new RuntimeException('Ungültiger Diensthost.');
    $country=strtoupper((string)($_GET['country'] ?? 'AT'));
    if(!in_array($country,['AT','DE'],true)) throw new InvalidArgumentException('Ungültiges Land.');
    return ['country'=>$country,'domain'=>'fachmeister.eu','brand'=>'Fachmeister.eu'];`);
 text=text.replace("if (!is_finite($lat) || !is_finite($lng) || $lat < 45.7 || $lat > 48.7 || $lng < 16.0 || $lng > 23.0) throw new InvalidArgumentException('Magyarországi helykoordinátákat adjon meg.');",
 `$bounds=sosContext()['country']==='DE' ? [47.27,55.10,5.86,15.05] : [46.35,49.10,9.45,17.20];
    if (!is_finite($lat) || !is_finite($lng) || $lat < $bounds[0] || $lat > $bounds[1] || $lng < $bounds[2] || $lng > $bounds[3]) throw new InvalidArgumentException('Bitte geben Sie Koordinaten im gewählten Land an.');`);
 text=text.replace("string $country='HU'): bool {","string $country=''): bool {\n    if($country==='')$country=sosContext()['country'];");
 return text;
}
function phpItems(text){
 const tokens=JSON.parse(execFileSync("php",["-r","$s=stream_get_contents(STDIN);$p=0;$a=[];foreach(token_get_all($s) as $t){$v=is_array($t)?$t[1]:$t;if(is_array($t)&&($t[0]===T_CONSTANT_ENCAPSED_STRING||$t[0]===T_INLINE_HTML))$a[]=['start'=>$p,'end'=>$p+strlen($v),'type'=>$t[0]===T_INLINE_HTML?'html':'literal','raw'=>$v];$p+=strlen($v);}echo json_encode($a,JSON_UNESCAPED_UNICODE);"],{input:text,maxBuffer:4000000}).toString());
 const items=[];for(const token of tokens){
  if(token.type==="literal"){
   const v=token.raw.slice(1,-1).replace(/\\'/g,"'").replace(/\\\\/g,"\\");
   if(isHuman(v)&&!v.includes("$"))items.push({...token,text:v});
  }else{
   for(const m of token.raw.matchAll(/>([^<>]+)</g))if(isHuman(m[1])&&!m[1].includes("<?"))items.push({start:token.start+Buffer.byteLength(token.raw.slice(0,m.index+1)),end:token.start+Buffer.byteLength(token.raw.slice(0,m.index+1+m[1].length)),text:m[1],type:"htmltext"});
   for(const m of token.raw.matchAll(/(?:placeholder|title|aria-label|alt)="([^"]+)"/g))if(isHuman(m[1])){const at=m.index+m[0].indexOf(m[1]);items.push({start:token.start+Buffer.byteLength(token.raw.slice(0,at)),end:token.start+Buffer.byteLength(token.raw.slice(0,at+m[1].length)),text:m[1],type:"attribute"});}
  }
 }return items;
}
async function build(){
 const files=new Map();for(const entry of entries)await collect(entry,files);
 for(const file of ["sos-mentoszolgalat.php","master/dashboard.php","premium-shop/index.php","js/sos.js","js/master-suite-dashboard.js","js/master-suite-market.js","js/master-suite-integration.js","css/master-suite.css","css/master-suite-integration.css"])files.set(file,await fs.readFile(source+"/"+file));
 const parsed=[];
 for(const [file,bytes] of files){
  if(file==="services/PremiumShopCatalog.php")continue;
  let text=scope(bytes.toString()),items=[];
  if(file.endsWith(".php"))items=phpItems(text);
  if(file.endsWith(".js"))items=literals(file,text).map(x=>({...x,type:"js"}));
  parsed.push({file,text,items});
 }
 const out="generated-artifacts/at-de-parity/suite";await fs.mkdir(out,{recursive:true});
 const dictionary=await translate([...new Set(parsed.flatMap(f=>f.items.map(i=>i.text)))],out+"/de-service-text.json");
 const result=new Map();
 for(const file of parsed){
  let bytes=Buffer.from(file.text);
  for(const i of file.items.sort((a,b)=>b.start-a.start)){
   let translated=dictionary[i.text],replacement;
   if(i.type==="literal")replacement="'"+translated.replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'";
   else if(i.type==="js"){
    if(i.template){translated=translated.replace(/\\/g,"\\\\").replace(/`/g,"\\`");for(let n=0;n<i.expressions.length;n++)translated=translated.replaceAll("__EXPR_"+n+"__",i.expressions[n]);replacement="`"+translated+"`";}
    else replacement=JSON.stringify(translated);
    // TS positions are UTF-16; perform JS edits as text, not byte offsets.
    continue;
   }else replacement=translated.replace(/"/g,i.type==="attribute"?"&quot;":'"');
   bytes=Buffer.concat([bytes.subarray(0,i.start),Buffer.from(replacement),bytes.subarray(i.end)]);
  }
  let text=bytes.toString();
  if(file.file.endsWith(".js"))for(const i of file.items.sort((a,b)=>b.start-a.start)){
   let value=dictionary[i.text],replacement;
   if(i.template){value=value.replace(/\\/g,"\\\\").replace(/`/g,"\\`");for(let n=0;n<i.expressions.length;n++)value=value.replaceAll("__EXPR_"+n+"__",i.expressions[n]);replacement="`"+value+"`";}else replacement=JSON.stringify(value);
   text=text.slice(0,i.start)+replacement+text.slice(i.end);
  }
  text=text.replaceAll('lang="hu"','lang="de"').replaceAll("Szakmester.hu","Fachmeister.eu").replaceAll("SZAKMESTER.HU","FACHMEISTER.EU").replaceAll("hu-HU","de-DE").replaceAll("sos-mentoszolgalat.php","sos-notdienst.php");
   text=text.replaceAll("https://www.szakmester.hu/sos-notdienst.php","https://www.fachmeister.eu/sos-notdienst.php");
  if(file.file.endsWith(".js")||file.file.endsWith("-view.php"))text=text.replaceAll(" Ft"," €").replaceAll("(Ft)","(€)");
  if(file.file.endsWith("-view.php"))text=text.replace("</head>",'<script src="/js/fachmeister-service-country.js?v=at-de-service-1"></script></head>').replace('Szak<span>Mester</span><b>.hu</b>','Fach<span>Meister</span><b>.eu</b>');
  if(file.file==="sos-mentoszolgalat.php")result.set("sos-notdienst.php",Buffer.from(text));else result.set(file.file,Buffer.from(text));
 }
 result.set("js/fachmeister-service-country.js",await fs.readFile(target+"/js/fachmeister-service-country.js"));
 result.set("services/PremiumShopCatalog.php",await fs.readFile(target+"/services/PremiumShopCatalog.php"));
 for(const [file,bytes]of result){await fs.mkdir(path.dirname(out+"/files/"+file),{recursive:true});await fs.writeFile(out+"/files/"+file,bytes);if(file.endsWith(".php"))execFileSync("php",["-l",out+"/files/"+file],{stdio:"pipe"});}
 return result;
}
if(require.main===module)build().then(m=>console.log("COUNTRY SUITE STAGED",m.size)).catch(e=>{console.error("COUNTRY_SUITE_FAILED",e.message);process.exitCode=1;});
module.exports={build,scope};
