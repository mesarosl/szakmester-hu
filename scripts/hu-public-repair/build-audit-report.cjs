"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const dir="generated-artifacts/szakmester-audit-20261017";
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const inline=s=>esc(s).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>");
function markdown(text){
 const lines=text.split("\n"),out=[];let i=0;
 while(i<lines.length){
  const l=lines[i];
  if(!l.trim()){i++;continue;}
  const h=l.match(/^(#{1,4}) (.+)$/);if(h){out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);i++;continue;}
  if(l.startsWith("|")){
   const rows=[];while(i<lines.length&&lines[i].startsWith("|"))rows.push(lines[i++]);
   const cells=s=>s.split("|").slice(1,-1).map(x=>x.trim());
   out.push('<div class="table-wrap"><table><thead><tr>'+cells(rows[0]).map(c=>"<th>"+inline(c)+"</th>").join("")+"</tr></thead><tbody>"+
    rows.slice(2).map(r=>"<tr>"+cells(r).map(c=>"<td>"+inline(c)+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>");continue;
  }
  if(/^[-] /.test(l)||/^\d+\. /.test(l)){
   const ordered=/^\d+\. /.test(l),items=[];
   while(i<lines.length&&(ordered?/^\d+\. /.test(lines[i]):/^[-] /.test(lines[i])))items.push(lines[i++].replace(ordered?/^\d+\. /:/^[-] /,""));
   out.push("<"+(ordered?"ol":"ul")+">"+items.map(x=>"<li>"+inline(x)+"</li>").join("")+"</"+(ordered?"ol":"ul")+">");continue;
  }
  const p=[];while(i<lines.length&&lines[i].trim()&&!/^(#{1,4} |\||- |\d+\. )/.test(lines[i]))p.push(lines[i++]);
  out.push("<p>"+inline(p.join(" "))+"</p>");
 }
 return out.join("\n");
}
function table(headers,rows){
 return '<div class="table-wrap"><table><thead><tr>'+headers.map(s=>"<th>"+esc(s)+"</th>").join("")+"</tr></thead><tbody>"+
 rows.map(r=>"<tr>"+r.map(s=>"<td>"+esc(s)+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>";
}
(async()=>{
 const pages=JSON.parse(await fs.readFile(dir+"/pages.json")),http=JSON.parse(await fs.readFile(dir+"/http.json"));
 let body=markdown(await fs.readFile(dir+"/jelentes.md","utf8"));
 let header="A külön mobilos/asztali ellenőrzés eredménye még nincs hozzáadva.";
 try{header=await fs.readFile(dir+"/header-audit.md","utf8");}catch{}
 body+='<section class="appendix"><h2>Fejléc és mobilnavigáció – böngészős bizonyíték</h2>'+markdown(header)+"</section>";
 body+='<section class="appendix"><h2>Felkeresett oldalak</h2><p>'+pages.length+' oldalminta. Az URL-ek a végső, böngészőben mért címek. A 401-es válasz vendégként önmagában nem hiba; az asztalos rövid slug negatív kontroll.</p>';
 body+=table(["Oldal / URL","Cím és főcím","Megfigyelés"],pages.map(p=>[
  p.url,p.title+"\n"+(p.h1||[]).join(" / "),
  `${p.cards} hirdetéskártya; ${(p.forms||[]).length} űrlap; ${p.errors.length} böngészős kivétel; `+
  `${p.overflow?"Vízszintes túlcsordulás":"Nincs mért vízszintes túlcsordulás"}; `+
  (p.failures.length?p.failures.map(f=>f.status+" "+new URL(f.url).pathname+new URL(f.url).search).join("; "):"Nincs ebben a mérésben 400+ hálózati válasz")
 ]))+"</section>";
 body+='<section class="appendix"><h2>Nyilvános adatforrások – HTTP-bizonyíték</h2><p>A méretek a válasz kicsomagolt UTF-8 törzsének bájtjai, nem a tömörített átvitel. Az idő egyszeri mérés a vizsgálati környezetből, nem SLA vagy általános felhasználói sebesség.</p>';
 body+=table(["Útvonal","Státusz / típus","Méret / egyszeri idő","Tartalom összegzése"],http.map(r=>[
  r.path,(r.status??r.error)+" / "+(r.type||""),
  (r.bytes??"?")+" bájt / "+r.milliseconds+" ms",JSON.stringify(r.summary)
 ]))+"</section>";
 const labels={0:"Főoldal – felső képernyőrész",8:"Kapcsolat – felső képernyőrész",11:"Natív online piac – kategóriahibák",12:"SOS – eltérő oldalkeret",
 13:"Árjegyzék – csomagok",16:"Impresszum",19:"A fő fejléc belépési céloldala",20:"E-mailes mesterregisztráció",23:"Mesteri felület – vendégnézet"};
 body+='<section class="appendix"><h2>Képernyőképes melléklet</h2><p>A képek az ellenőrzés során készültek. A fejléc/kártya látványa nem igazolja a bejelentkezés vagy a kézbesítés teljes működését.</p>';
 for(const [index,label]of Object.entries(labels)){
  const p=pages[Number(index)];if(!p?.screenshot)continue;
  const bytes=await fs.readFile(path.join(dir,p.screenshot));
  body+='<figure><img alt="'+esc(label)+'" src="data:image/jpeg;base64,'+bytes.toString("base64")+'"><figcaption>'+esc(label+" · "+p.url)+"</figcaption></figure>";
 }
 try{
  const extras=JSON.parse(await fs.readFile(dir+"/header-images.json","utf8"));
  for(const item of extras){const b=await fs.readFile(item.path);body+='<figure><img alt="'+esc(item.caption)+'" src="data:image/'+(item.path.endsWith(".png")?"png":"jpeg")+';base64,'+b.toString("base64")+'"><figcaption>'+esc(item.caption)+"</figcaption></figure>";}
 }catch{}
 body+="</section>";
 const generated=new Date().toLocaleString("hu-HU",{timeZone:"Europe/Vienna"});
 const html='<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Szakmester.hu – részletes állapotjelentés · 2026.10.17.</title><style>'+
 `*{box-sizing:border-box}body{margin:0;background:#edf1f5;color:#17243b;font:16px/1.7 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
 .cover{background:#101f3e;color:#fff;padding:44px max(24px,calc((100vw - 1080px)/2));border-bottom:6px solid #f97316}.cover small{letter-spacing:.15em;color:#e6c36b}.cover p{max-width:800px;color:#d4ddeb;margin-bottom:0}.cover h1{font-size:34px;line-height:1.2;color:white;margin:12px 0}
 main{max-width:1160px;background:white;margin:auto;padding:36px 44px 64px}main>h1{font-size:28px}h2{font-size:25px;line-height:1.3;margin:44px 0 18px;padding-bottom:10px;border-bottom:2px solid #e4e9f0;break-after:avoid}h3{font-size:19px;margin-top:30px;line-height:1.4;break-after:avoid}p{margin:12px 0}li{margin:8px 0}code{font:13px/1.5 ui-monospace,monospace;overflow-wrap:anywhere;background:#eef2f7;padding:2px 4px;border-radius:3px}strong{color:#11213e}
 nav{background:#f5f7fb;padding:16px 22px;border:1px solid #dce3ed;margin:20px 0 32px}nav a{display:inline-block;margin:4px 18px 4px 0;color:#1f4777}
 .table-wrap{width:100%;overflow:auto;margin:22px 0}table{width:100%;border-collapse:collapse;font-size:13px;line-height:1.5}th{background:#172b4d;color:white;text-align:left}th,td{padding:11px 12px;border:1px solid #dce3ed;vertical-align:top;overflow-wrap:anywhere;white-space:pre-line}tr:nth-child(even){background:#f5f7fb}td:first-child{font-weight:600}thead{display:table-header-group}.appendix table{table-layout:fixed}
 figure{margin:28px 0;break-inside:avoid}figure img{max-width:100%;max-height:750px;object-fit:contain;display:block;margin:auto;border:1px solid #d5dce7}figcaption{font-size:12px;color:#52627a;margin-top:8px;overflow-wrap:anywhere}footer{border-top:1px solid #dce3ed;margin-top:40px;padding-top:14px;color:#52627a;font-size:12px}
 @media(max-width:700px){main{padding:24px 18px}.cover{padding:30px 18px}.cover h1{font-size:28px}h2{font-size:22px}.table-wrap table{min-width:640px}}
 @media print{@page{size:A4;margin:14mm 12mm}body{background:white;font-size:10px;line-height:1.55}.cover{padding:15px 20px;break-after:page}.cover h1{font-size:29px}main{padding:0;max-width:none}nav{display:none}h1{font-size:23px}h2{font-size:19px;margin-top:27px}h3{font-size:14px;margin-top:20px}table{font-size:8px;line-height:1.4}th,td{padding:6px}tr,figure{break-inside:avoid}.table-wrap{overflow:visible}figure img{max-height:220mm}code{font-size:8px}a{color:inherit}p,li{orphans:3;widows:3}}
 `+'</style></head><body><header class="cover"><small>ÉLES ÁLLAPOTFELMÉRÉS · CSAK SZAKMESTER.HU</small><h1>Mi működik, mi hiányzik,<br>és mi tér el az utasításoktól?</h1><p>2026. október 17. · Nyilvános felületek, működési hiányosságok, fejléc és zászlók, dokumentált bizonyítékok. A felmérés nem javítás és nem teljes belépett biztonsági teszt.</p></header><main>'+body+
 '<footer>Összeállítva: '+esc(generated)+' · Europe/Vienna. A jelentés önálló pillanatkép; megnyitásakor nem kér adatot az éles oldalról.</footer></main></body></html>';
 if(Buffer.byteLength(html)>5242880)throw Error("Report exceeds 5 MiB");
 await fs.writeFile(dir+"/szakmester-hu-allapotjelentes-2026-10-17.html",html);
 console.log("REPORT",Buffer.byteLength(html),"bytes;",pages.length,"page samples;",http.length,"endpoint samples");
})();
