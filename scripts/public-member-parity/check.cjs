// Read-only national API and published module parity check. No account data is persisted.
const fs=require("node:fs/promises"),crypto=require("node:crypto");
const countries={"szakmester.hu":["hu"],"fachmeister.eu":["at","de"],"mojmajstor.eu":["hr","rs","si","ba","me","mk"],"masterbun.ro":["ro"],"dobrymistrz.pl":["pl"],"werkbijons.eu":["nl"]};
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
async function check(){
 const reports=[],expected=sha(await fs.readFile("scripts/public-member-parity/public-member-parity.js"));
 for(const [host,markets]of Object.entries(countries)){
  try{
   const asset=await fetch(`https://www.${host}/js/public-member-parity.js?check=${Date.now()}`,{signal:AbortSignal.timeout(25000)});
   if(!asset.ok||sha(Buffer.from(await asset.arrayBuffer()))!==expected)throw Error("Published public member module differs.");
   for(const country of markets)for(const type of ["workers","masters"]){
    const path=country==="hu"?(type==="workers"?"/php/public-workers.php?sort=latest&limit=6":"/php/map-master-search.php?country=hu"):`/php/public-member-listings.php?country=${country}&type=${type}`;
    const res=await fetch(`https://www.${host}${path}`,{signal:AbortSignal.timeout(25000),headers:{Accept:"application/json"}});
    if(!res.ok)throw Error(`${country}/${type}: HTTP ${res.status}`);
    if(!res.headers.get("content-type")?.includes("application/json"))throw Error(`${country}/${type}: non-JSON response`);
    const data=await res.json();
    if(!Array.isArray(data.items)||!Number.isInteger(data.total))throw Error(`${country}/${type}: invalid public schema`);
    if(data.items.some(row=>row?.isApproved===false||row?.approved===false||row?.rejected===true))throw Error(`${country}/${type}: withdrawn profile exposed`);
    reports.push({host,country,type,total:data.total,publicationState:data.publicationState??"approved-source",status:"ok"});
   }
  }catch(error){reports.push({host,status:"error",error:error.message});}
 }
 const report={checkedAt:new Date().toISOString(),reports};
 await fs.mkdir("generated-artifacts/public-member-parity",{recursive:true});
 await fs.writeFile("generated-artifacts/public-member-parity/health.json",JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
 return reports.every(row=>row.status==="ok");
}
(async()=>{
 if(process.argv.includes("--daily")){
  // Intended for a persistent managed process; a sleeping workspace cannot guarantee scheduled production checks.
  for(;;){await check();await new Promise(resolve=>setTimeout(resolve,24*60*60*1000));}
 }else process.exitCode=await check()?0:1;
})().catch(error=>{console.error(error.message);process.exitCode=1;});
