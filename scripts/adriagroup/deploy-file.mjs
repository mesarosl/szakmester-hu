/** File-mode release. Credentials stay in memory/private temporary files, never logs or Git. */
import { Client } from "../node_modules/basic-ftp/dist/index.js";
import { Readable } from "node:stream";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {createRequire} from "node:module";
const {patchNative}=createRequire(import.meta.url)('./patch-team.cjs');
const ftp=new Client(20000), temp=mkdtempSync(join(tmpdir(),"adr-file-release-"));
const backup=new Map(), changed=[];
const hash=b=>createHash("sha256").update(b).digest("hex");
const domains=[
  ["szakmester.hu",["hu"],false],["masterbun.ro",["ro"],false],
  ["fachmeister.eu",["de","at"],true],["mojmajstor.eu",["rs","hr","si","me","ba","mk"],true],
  ["dobrymistrz.pl",["pl"],false],["werkbijons.eu",["nl"],false],
];
const shared=["file-store.php","team.php","native-source.php","native-guard.php","staff-inbox.php"];
const ownerFiles=[...shared,"country-registry.php","file-nexus.php","file-controller.php","insurance-admin.php","core.php","schema.php","mail.php","email-template.php","ui.php","ui.js","ui.css",
  "database-config.php","setup-controller.php","setup-view.php","setup.css"];
let stage="preflight";
async function get(path) {
  const local=join(temp,randomBytes(10).toString("hex"));
  await ftp.downloadTo(local,path);
  const bytes=readFileSync(local); rmSync(local,{force:true}); return bytes;
}
async function exists(path) {
  const n=path.lastIndexOf("/");
  try { return (await ftp.list(path.slice(0,n)||"/")).some(x=>x.name===path.slice(n+1)); }
  catch(error) { if(error.code===550)return false; throw error; }
}
async function put(path,bytes) {
  if (!backup.has(path)) backup.set(path,await exists(path)?await get(path):null);
  await ftp.uploadFrom(Readable.from(bytes),path); changed.push(path);
  if(hash(await get(path))!==hash(bytes)) throw new Error("File verification");
}
async function ensure(path) { await ftp.ensureDir(path); await ftp.cd("/"); }
const guard="RewriteEngine On\nRewriteRule ^ - [F,L]\n";
const wrapper=`/* ADR_NEXUS_GUARD_V1: country-local revocation, including existing cookies. */
function getAuthUser(): ?array {
    $user = adr_legacy_getAuthUser();
    if ($user === null) return null;
    $root = dirname(__DIR__);
    $marker = $root . '/admin-data/adriagroup-bridge/config.php';
    if (!is_file($marker)) return $user;
    $guard = $root . '/services/adriagroup/module/native-guard.php';
    if (!is_file($guard)) return null;
    require_once $guard;
    return adr_nexus_filter_auth($user);
}

function adr_legacy_getAuthUser(): ?array {`;
try {
  for(const f of ownerFiles.filter(x=>x.endsWith(".php"))) execFileSync("php",["-l","scripts/adriagroup/module/"+f],{stdio:"ignore"});
  execFileSync("php",["-l","scripts/adriagroup/bridge.php"],{stdio:"ignore"});
  stage="ftp";
  await ftp.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
  const ownerPath="/szakmester.hu/public_html/admin-data/adriagroup-nexus/owner.php";
  const ownerBytes=await get(ownerPath);
  const localOwner=join(temp,"owner.php"); writeFileSync(localOwner,ownerBytes,{mode:0o600});
  const key64=execFileSync("php",["-r","define('ADRIAGROUP_INTERNAL',true);$o=require $argv[1];echo $o['encryption_key'];",localOwner],{encoding:"utf8",stdio:["ignore","pipe","ignore"]});
  const key=Buffer.from(key64,"base64"); if(key.length!==32)throw new Error("Key");
  const baselines=new Map();
  for(const [domain,countries,regional] of domains) {
    stage=domain;
    const root="/"+domain+"/public_html";
    const privateDir=root+"/admin-data/adriagroup-bridge";
    await ensure(privateDir);
    if(!(await exists(privateDir+"/.htaccess")))await put(privateDir+"/.htaccess",Buffer.from(guard));
    const bridgeKey=createHmac("sha256",key).update("ADRIA-BRIDGE:"+domain).digest("base64");
    const php=`<?php\nif(!defined('ADRIAGROUP_INTERNAL')){http_response_code(404);exit;}\nreturn ['key'=>'${bridgeKey}','countries'=>${JSON.stringify(countries).replaceAll('"',"'")},'regional'=>${regional?"true":"false"}];\n`;
    const configPath=privateDir+"/config.php";
    if(await exists(configPath)) {
      // Preserve the key if already provisioned; mismatches require investigation, not reset.
      if(hash(await get(configPath))!==hash(Buffer.from(php)))throw new Error("Existing bridge differs");
    } else await put(configPath,Buffer.from(php));
    await ensure(root+"/services/adriagroup/module");
    for(const f of shared)await put(root+"/services/adriagroup/module/"+f,readFileSync("scripts/adriagroup/module/"+f));
    await put(root+"/services/adriagroup/bridge.php",readFileSync("scripts/adriagroup/bridge.php"));
    for(const country of countries) {
      const creds=root+"/admin-data"+(regional?"-"+country:"")+"/admin-credentials.php";
      if(await exists(creds))baselines.set(creds,hash(await get(creds)));
    }
    const index=root+"/admin/index.php";
    if(await exists(index)) {
      const original=(await get(index)).toString();
      const patched=patchNative(original);
      if(patched!==original) {
        const local=join(temp,"native.php");writeFileSync(local,patched,{mode:0o600});
        execFileSync("php",["-l",local],{stdio:"ignore"});
        await put(index,Buffer.from(patched));
      }
    } else if(['dobrymistrz.pl','werkbijons.eu'].includes(domain)) {
      await put(index,readFileSync('scripts/adriagroup/country-portal.php'));
    }
    const host="www."+domain;
    const response=await fetch("https://"+host+"/services/adriagroup/bridge.php",{redirect:"manual",signal:AbortSignal.timeout(20000)});
    if(response.status!==404 || (await response.text()).trim()!=='{"ok":false}')throw new Error("Anonymous bridge");
    const country=countries[0];
    const body=JSON.stringify({country,action:"accounts",payload:{},timestamp:Math.floor(Date.now()/1000),nonce:randomBytes(32).toString("hex")});
    const r=await fetch("https://"+host+"/services/adriagroup/bridge.php",{method:"POST",headers:{"Content-Type":"application/json","X-Adria-Signature":createHmac("sha256",Buffer.from(bridgeKey,"base64")).update(body).digest("hex")},body,redirect:"manual",signal:AbortSignal.timeout(20000)});
    const result=await r.json();if(r.status!==200||result.ok!==true)throw new Error("Country bridge read");
    console.log(JSON.stringify({domain,bridge_read:true,admins:result.admins.length,moderators:result.moderators.length}));
  }
  stage="owner-module";
  const root="/szakmester.hu/public_html";
  for(const f of ownerFiles)await put(root+"/services/adriagroup/module/"+f,readFileSync("scripts/adriagroup/module/"+f));
  await put(root+"/php/insurance-routing.php",readFileSync("artifacts/szakmester/public/php/insurance-routing.php"));
  // Keep the user-provided database name for the optional SQL settings, without probing SQL.
  const draft=root+"/admin-data/adriagroup-nexus/config/prefill.php";
  const draftLocal=join(temp,"prefill.php");
  const data=await exists(draft)?await get(draft):Buffer.from("<?php return [];");
  writeFileSync(draftLocal,data,{mode:0o600});
  const updated=execFileSync("php",["-r","define('ADRIAGROUP_INTERNAL',true);$v=require $argv[1];if(empty($v['DB_NAME']))$v['DB_NAME']='szakmester_hu';echo \"<?php\\nif(!defined('ADRIAGROUP_INTERNAL')){http_response_code(404);exit;}\\nreturn \".var_export($v,true).\";\\n\";",draftLocal],{stdio:["ignore","pipe","ignore"]});
  await put(draft,updated);
  await put(root+"/admin/adriagroup-nexus.php",readFileSync("scripts/adriagroup/adriagroup-nexus.php"));
  for(const [path,before] of baselines)if(hash(await get(path))!==before)throw new Error("Credentials changed");
  if(hash(await get(ownerPath))!==hash(ownerBytes))throw new Error("Owner changed");
  const res=await fetch("https://www.szakmester.hu/admin/adriagroup-nexus.php",{signal:AbortSignal.timeout(20000)});
  const html=await res.text();
  if(res.status!==200||!html.includes('id="adriagroup-app"'))throw new Error("Dashboard page");
  console.log("Fájlos vezérlőpult és országkapcsolatok feltöltve; meglévő jelszófájlok változatlanok; SQL-adatbázist nem módosítottunk.");
} catch(error) {
  console.error("A fájlos feltöltés nem teljes ("+stage+"); titkokat nem naplóztunk.");
  // Only revert this release's explicit files, not user data or credentials.
  for(const path of [...new Set(changed)].reverse()) {
    try { const bytes=backup.get(path);if(bytes===null)await ftp.remove(path);else await ftp.uploadFrom(Readable.from(bytes),path); }
    catch {console.error("Egy modul fájljának visszaállítása nem igazolt.");}
  }
  process.exitCode=1;
} finally {ftp.close();rmSync(temp,{recursive:true,force:true});}
