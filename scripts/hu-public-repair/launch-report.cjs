const fs=require("node:fs/promises");
const escape=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
(async()=>{
 const source=await fs.readFile("docs/szakmester-eles-inditas-2026-10-18.md","utf8");
 const text=source.split("\n").map(line=>{
   if(line.startsWith("# "))return "<h1>"+escape(line.slice(2))+"</h1>";
   if(line.startsWith("## "))return "<h2>"+escape(line.slice(3))+"</h2>";
   if(line.startsWith("|"))return "<p class=technical>"+escape(line)+"</p>";
   if(!line)return "";
   return "<p>"+escape(line).replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/(https:\/\/www\.szakmester\.hu\/[^ <]*)/g,'<a href="$1">$1</a>')+"</p>";
 }).join("\n");
 const html='<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Szakmester.hu – éles indítás és hibanapló</title><style>body{margin:0;background:#f5f6f8;color:#172849;font:16px/1.65 system-ui,sans-serif}main{max-width:1000px;margin:auto;background:white;padding:40px}h1{font-size:30px;border-bottom:5px solid #f97316;padding-bottom:20px}h2{margin-top:34px;color:#10244b}p{overflow-wrap:anywhere}.technical{background:#f3f5fa;padding:9px 12px;font-size:14px}a{color:#174fa3}@media(max-width:600px){main{padding:20px}h1{font-size:25px}}@media print{body{background:white}main{padding:0}}</style><main>'+text+"</main></html>";
 await fs.writeFile("generated-artifacts/hu-live-launch/szakmester-eles-inditas-es-hibanaplo-2026-10-18.html",html);
 console.log("Self-contained Hungarian launch report generated");
})().catch(error=>{console.error(error.message);process.exitCode=1});
