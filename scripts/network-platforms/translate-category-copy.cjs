"use strict";
// Public editorial translations only. Taxonomy IDs, slugs and links are immutable.
const fs=require("node:fs/promises"),crypto=require("node:crypto"),path=require("node:path");
const locales=process.argv.includes("--remaining")?{
  "fachmeister-de":["de","German"],"fachmeister-at":["at","Austrian German"],
  "mojmajstor-si":["si","Slovenian"],"mojmajstor-hr":["hr","Croatian"],"mojmajstor-ba":["ba","Bosnian"],
  "mojmajstor-rsLat":["rsLat","Serbian Latin"],"mojmajstor-rsCyr":["rsCyr","Serbian Cyrillic"],
  "mojmajstor-me":["me","Montenegrin"],"mojmajstor-mk":["mk","Macedonian"],
}:{werkbijons:["nl","Dutch"],dobrymistrz:["pl","Polish"],masterbun:["ro","Romanian"]};
const fields=["name","shortDescription","longDescription","groupLabel","seoTitle","seoDescription","title","description","itemName","parentName","fullDescription","keywords"];
const sha=s=>crypto.createHash("sha256").update(s).digest("hex");
async function translate(site){
  const [locale,language]=locales[site],artifact=site.split("-")[0],file="artifacts/"+artifact+"/public/php/category-extension/catalogue-"+locale+".json";
  const raw=await fs.readFile(file,"utf8"),data=JSON.parse(raw),hash=sha(raw),batches=[];
  const selected=data.entries.map((entry,index)=>({entry,index})).filter(({entry})=>!process.argv.includes("--remaining")||/[őű]|szőnyeg|tisztítás|földmunka|fűkasz|nyílászár|tetováló|cukrás|autó|masszázs|asztalos|festő|szigetel|fürdő|takarít|karbantart|védőfólia|kémény|javítás|köröm|villany|épít|belső|kártevő|kert|készítés|szerelő|szúnyog|burkol|gipsz|drón/i.test(entry.name));
  for(let start=0;start<selected.length;start+=20)batches.push({start,rows:selected.slice(start,start+20).map(({entry,index})=>({index,...Object.fromEntries(fields.filter(f=>typeof entry[f]==="string").map(f=>[f,entry[f]]))}))});
  await fs.mkdir("generated-artifacts/category-parity/translations",{recursive:true});
  async function batch({start,rows}){
    const cache="generated-artifacts/category-parity/translations/"+site+"-"+sha(hash+fields.join(",")).slice(0,12)+"-"+start+".json";
    let output;try{output=JSON.parse(await fs.readFile(cache,"utf8"))}catch{
      let prior;
      try{prior=JSON.parse(await fs.readFile("generated-artifacts/category-parity/translations/"+site+"-"+hash.slice(0,12)+"-"+start+".json","utf8")).rows}catch{}
      const pending=rows.map(row=>Object.fromEntries(Object.entries(row).filter(([field])=>field==="index"||!(field in(prior?.find(p=>p.index===row.index)||{})))));
      let response;
      for(let attempt=0;attempt<3;attempt++){
        response=await fetch(process.env.AI_INTEGRATIONS_OPENAI_BASE_URL.replace(/\/$/,"")+"/chat/completions",{
        method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+process.env.AI_INTEGRATIONS_OPENAI_API_KEY},
        body:JSON.stringify({model:"gpt-5.6-terra",reasoning_effort:"none",max_completion_tokens:16000,response_format:{type:"json_object"},
          messages:[{role:"system",content:"Translate all supplied public trade-category text faithfully into natural "+language+". Return JSON {rows:[...]} with exactly the same indexes and string fields. Preserve EVERY sentence, paragraph and line break, meaning, and qualifications. Do not summarize, remove content, invent laws, assurances, or add commentary. Translate occupation names even when the input is Hungarian. Already correct "+language+" text can remain unchanged. Do not translate brand names or domains. No markdown."},{role:"user",content:JSON.stringify({rows:pending})}]}),
        signal:AbortSignal.timeout(180000)
        });
        if(response.status!==429)break;
        const reason=await response.json().catch(()=>({}));
        if(reason.error?.code==="insufficient_quota")throw Error(site+" translation quota unavailable");
        console.log("Translation rate limit; reducing request frequency");
        await new Promise(resolve=>setTimeout(resolve,15000*(attempt+1)));
      }
      if(!response.ok)throw Error(site+" translation HTTP "+response.status);
      const result=await response.json();
      if(result.choices?.[0]?.finish_reason!=="stop")throw Error(site+" incomplete translation");
      output=JSON.parse(result.choices[0].message.content);
      if(prior)output.rows=output.rows.map(row=>({...prior.find(p=>p.index===row.index),...row}));
    }
    if(!Array.isArray(output.rows)||output.rows.length!==rows.length)throw Error(site+" translation row mismatch");
    const seen=new Set();
    for(const row of output.rows){
      const source=rows.find(s=>s.index===row.index);
      if(!source||seen.has(row.index))throw Error(site+" translation identity mismatch");
      seen.add(row.index);
      for(const field of fields.filter(f=>f in source)){
        if(typeof row[field]!=="string"||source[field].trim()&&!row[field].trim())throw Error(site+" missing translated field");
        if(/Description$/.test(field)&&row[field].length<source[field].length*.55)throw Error(site+" truncated description");
      }
      if(/[őű]/i.test(row.name))throw Error(site+" untranslated name");
    }
    await fs.writeFile(cache,JSON.stringify(output));
    console.log("Translated "+site+" "+start+"-"+(start+rows.length));
    return output.rows;
  }
  // Limit simultaneous requests while keeping independent languages moving.
  const output=[];
  for(const block of batches)output.push(...await batch(block));
  for(const row of output){
    const entry=data.entries[row.index];
    entry.translationOriginal=Object.fromEntries(fields.filter(f=>typeof entry[f]==="string").map(f=>[f,entry[f]]));
    for(const field of fields.filter(f=>f in row))entry[field]=row[field];
  }
  const target="generated-artifacts/category-parity/translations/"+site+"-translated.json";
  await fs.writeFile(target,JSON.stringify(data,null,2));
  console.log("COMPLETE "+site+" "+output.length+" "+target);
}
(async()=>{const keys=Object.keys(locales);for(let i=0;i<keys.length;i+=3)await Promise.all(keys.slice(i,i+3).map(translate))})().catch(error=>{console.error(error.message.replace(/https?:\/\/\S+/g,"[private endpoint]"));process.exitCode=1});
