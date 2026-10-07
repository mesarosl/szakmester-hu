/* Complete literal translations. No paragraph summarization or content redesign. */
const fs=require("node:fs/promises");
const path=require("node:path");
const ts=require("typescript");
const OpenAI=require("../node_modules/openai").default;
const target=path.resolve(__dirname,"../../artifacts/masterbun/src/mirror-locales/ro.json");
const primary=path.resolve(__dirname,"../../artifacts/szakmester/src");
const reference=path.resolve(__dirname,"../../artifacts/masterbun/reference/hu-live");
const textKey=text=>text.replace(/\s+/g," ").trim();
function sourceTexts(content,file) {
  const source=ts.createSourceFile(file,content,ts.ScriptTarget.Latest,true,
    file.endsWith("tsx")?ts.ScriptKind.TSX:file.endsWith(".ts")?ts.ScriptKind.TS:ts.ScriptKind.JS);
  const found=new Set();
  function visit(node){
    if(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node)||ts.isJsxText(node)){
      const value=textKey(node.text);
      let owner=node.parent;
      if(owner&&ts.isArrayLiteralExpression(owner))owner=owner.parent;
      const visibleProperty=owner&&ts.isPropertyAssignment(owner)&&
        /^(?:title|label|name|text|description|desc|subtitle|heading|eyebrow|kicker|message|compactLabel|caption|lead|cta|buttonText|emptyText)$/.test(owner.name.getText(source).replace(/["']/g,""));
      const visibleAttribute=owner&&ts.isJsxAttribute(owner)&&
        /^(?:title|alt|placeholder|aria-label)$/.test(owner.name.getText(source));
      const visible=ts.isJsxText(node)||visibleProperty||visibleAttribute;
      if(value&&(/[áéíóöőúüű]/i.test(value)||(visible&&/[a-z]/i.test(value)))&&value.length<14000&&
        !/^(?:https?:|\/|\.\/|data:|@)/.test(value)&&
        !/(?:querySelector|@keyframes|<style|function\s*\(|=>)/.test(value))
        found.add(value);
    }
    if(ts.isTemplateHead(node)||ts.isTemplateMiddle(node)||ts.isTemplateTail(node)){
      const raw=node.text;
      if(raw.includes("<")){
        for(const part of raw.matchAll(/(?:^|>)([^<>]*)(?=<|$)/g)){
          const value=textKey(part[1]);
          if(value&&/[áéíóöőúüű]/i.test(value)&&!/[{}=;]/.test(value)&&value.length<14000)found.add(value);
        }
      }else{
        const value=textKey(raw);
        if(value&&/[áéíóöőúüű]/i.test(value)&&value.length<14000&&!/^(?:https?:|\/|\.\/|data:|@)/.test(value))found.add(value);
      }
    }
    ts.forEachChild(node,visit);
  }
  visit(source);
  return found;
}
async function collect(dir,items) {
  for(const entry of await fs.readdir(dir,{withFileTypes:true})){
    if(entry.isDirectory()){
      if(!["assets","data","node_modules"].includes(entry.name))await collect(path.join(dir,entry.name),items);
    }else if(/\.(?:tsx?|js|cjs)$/.test(entry.name)){
      const file=path.join(dir,entry.name);
      if((await fs.stat(file)).size>8000000)continue;
      for(const value of sourceTexts(await fs.readFile(file,"utf8"),file))items.add(value);
    }
  }
}
async function run(){
  const items=new Set();
  await collect(primary,items);
  try{await collect(path.join(reference,"js"),items);}catch(e){if(e.code!=="ENOENT")throw e;}
  const publicSettingsResponse=await fetch("https://www.szakmester.hu/data/site-settings.json");
  if(!publicSettingsResponse.ok)throw Error("Public reference settings unavailable");
  const publicSettings=await publicSettingsResponse.json();
  function collectPublicLabels(value){
    if(typeof value==="string"&&/[a-záéíóöőúüű]/i.test(value)&&
      !/^(?:https?:|\/|tel:|mailto:)/.test(value)&&!/\.(?:png|webp|jpe?g|svg)$/.test(value)){
      items.add(textKey(value));
    }else if(Array.isArray(value))value.forEach(collectPublicLabels);
    else if(value&&typeof value==="object")Object.values(value).forEach(collectPublicLabels);
  }
  ["sliders","info_messages","slogan","header_registration_label"].forEach(key=>collectPublicLabels(publicSettings[key]));
  const pricingResponse=await fetch("https://www.szakmester.hu/php/pricing.php");
  if(!pricingResponse.ok)throw Error("Public package reference unavailable");
  collectPublicLabels(await pricingResponse.json());
  const bannersResponse=await fetch("https://www.szakmester.hu/api/banners.php");
  if(!bannersResponse.ok)throw Error("Public banner reference unavailable");
  collectPublicLabels(await bannersResponse.json());
  const previous=await fs.readFile(target,"utf8").then(JSON.parse).catch(e=>{if(e.code==="ENOENT")return {};throw e;});
  const pending=[...items].filter(key=>!previous[key]);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.writeFile(path.join(path.dirname(target),"hu-manifest.json"),JSON.stringify([...items],null,2)+"\n");
  const client=new OpenAI({baseURL:process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    apiKey:process.env.AI_INTEGRATIONS_OPENAI_API_KEY,timeout:180000,maxRetries:2});
  let cursor=0;
  const batches=[];
  let current=[],bytes=0;
  for(const value of pending){
    if(current.length>=45||bytes+value.length>9000){batches.push(current);current=[];bytes=0;}
    current.push(value);bytes+=value.length;
  }
  if(current.length)batches.push(current);
  console.log(JSON.stringify({uniquePrimaryTexts:items.size,pending:pending.length,batches:batches.length}));
  await Promise.all(Array.from({length:3},async()=>{
    while(cursor<batches.length){
      const index=cursor++,batch=batches[index];
      const data=Object.fromEntries(batch.map((value,i)=>[String(i),value]));
      const result=await client.chat.completions.create({
        model:"gpt-5.4-mini",reasoning_effort:"none",max_completion_tokens:14000,
        response_format:{type:"json_object"},
        messages:[{role:"system",content:
          "Translate every Hungarian text into natural Romanian in FULL. This is a strict mirror, never shorten, summarize, simplify, omit or invent text. Preserve numbers, package conditions, punctuation, HTML tags, variables, placeholders, brands and external URLs. For the identity of the current portal only, Szakmester.hu becomes MasterBun.ro and Hungary becomes Romania; do not change other named network countries or their domains. Preserve proper package names where applicable, translating explanatory text. Respect text fragments (do not invent missing endings). Return a flat JSON object with exactly the supplied numeric keys and complete Romanian translated values, no explanation."},
          {role:"user",content:JSON.stringify(data)}]
      });
      const translated=JSON.parse(result.choices[0].message.content);
      for(let i=0;i<batch.length;i++){
        const value=translated[String(i)];
        if(typeof value!=="string"||!value.trim())throw Error("Missing complete Romanian translation");
        previous[batch[i]]=value;
      }
      await fs.writeFile(target,JSON.stringify(previous,null,2)+"\n");
      console.log(JSON.stringify({translatedTexts:Object.keys(previous).length,completedBatch:index+1,totalBatches:batches.length}));
    }
  }));
}
if(require.main===module)run().catch(e=>{console.error("Complete mirror translation failed: "+(e instanceof SyntaxError?"invalid JSON":"provider or validation failure"));process.exitCode=1});
module.exports={sourceTexts,textKey};
