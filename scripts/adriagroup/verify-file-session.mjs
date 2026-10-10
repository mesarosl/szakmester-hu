import {writeFileSync} from "node:fs";
const url="https://www.szakmester.hu/admin/adriagroup-nexus.php";
let cookie="";
function capture(r){for(const c of r.headers.getSetCookie())if(c.startsWith("adr_nexus_owner="))cookie=c.split(";")[0];}
async function api(action="",body=null,csrf="",country="hu"){
  const u=new URL(url);if(action)u.searchParams.set("action",action);if(country)u.searchParams.set("country",country);
  const r=await fetch(u,{method:body===null?"GET":"POST",headers:{Accept:"application/json",Cookie:cookie,...(body===null?{}:{"Content-Type":"application/json","X-CSRF-Token":csrf})},body:body===null?undefined:JSON.stringify(body),redirect:"manual",signal:AbortSignal.timeout(30000)});
  capture(r);return {status:r.status,data:await r.json()};
}
try {
  let r=await api();if(r.status!==200||r.data.authenticated!==false||!r.data.csrf)throw new Error();
  r=await api("login",{password:process.env.ADRIAGROUP_OWNER_PASSWORD},r.data.csrf,"");
  if(r.status!==200||!r.data.csrf)throw new Error();
  const csrf=r.data.csrf;
  const initial=await api();if(initial.data.storage!=="files"||initial.data.configured!==true||initial.data.source_error)throw new Error();
  const clean={};for(const [k,v]of Object.entries(initial.data.settings))if(!k.startsWith("has_"))clean[k]=v;
  r=await api("save-settings",{country:"hu",settings:clean,imap_password:"",smtp_password:"",settings_revision:initial.data.settings_revision},"invalid");
  if(r.status!==403)throw new Error();
  r=await api("save-settings",{country:"hu",settings:clean,imap_password:"",smtp_password:"",settings_revision:initial.data.settings_revision},csrf);
  if(r.status!==200||!r.data.settings_revision||Object.keys(r.data.settings).some(k=>k.endsWith("_password")&&!k.startsWith("has_")))throw new Error();
  const reload=await api();if(JSON.stringify(reload.data.settings)!==JSON.stringify(initial.data.settings))throw new Error();
  r=await api("delete-account",{country:"hu",role:"admin",id:"primary",confirmation:"invalid-confirmation"},csrf);
  if(r.status!==400)throw new Error();
  r=await api("save-account-email",{country:"hu",role:"admin",id:"primary",email:"not-an-email"},csrf);
  if(r.status!==400)throw new Error();
  for(const country of ["hu","ro","de","at","rs","hr","si","me","ba","mk","pl","nl","it","tr","es"]){
    r=await api("",null,"",country);
    console.log(JSON.stringify({country,success:r.status===200,account_source_available:!r.data.source_error,settings_available:!!r.data.settings,admins:r.data.admins?.length,moderators:r.data.moderators?.length}));
    if(r.status!==200||!r.data.settings||r.data.source_error)throw new Error();
  }
  for(const path of ["/admin-data/adriagroup-nexus/state.php","/admin-data/adriagroup-bridge/config.php"]){
    const res=await fetch("https://www.szakmester.hu"+path,{redirect:"manual",signal:AbortSignal.timeout(20000)});
    const text=await res.text();if(![403,404,500].includes(res.status)||text.includes("ADRIAGROUP_INTERNAL")||text.includes("return "))throw new Error();
  }
  const value=cookie.slice("adr_nexus_owner=".length);
  writeFileSync("/tmp/adriagroup-file-owner-browser.json",JSON.stringify({cookies:[{name:"adr_nexus_owner",value,domain:"www.szakmester.hu",path:"/admin/",httpOnly:true,secure:true,sameSite:"Strict",expires:-1}],origins:[]}),{mode:0o600});
  console.log("Éles fájlos belépés, mentés-visszaolvasás, országforrások, CSRF és privát fájlvédelem ellenőrizve; jelszót nem írtunk ki és nem változtattunk.");
} catch {
  console.error("A fájlos éles ellenőrzés nem teljes; titkos adatot nem naplóztunk.");process.exitCode=1;
}
