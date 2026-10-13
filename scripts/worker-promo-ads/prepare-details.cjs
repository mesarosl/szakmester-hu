// Offline native UI/label preparation only; never changes the category taxonomy or private data.
const fs=require('node:fs'),crypto=require('node:crypto');
const {copyHu,sourceCategories,languages}=require('./details.cjs');
const caches={ro:'masterbun',de:'fachmeister-de',pl:'dobrymistrz',nl:'werkbijons',hr:'mojmajstor-hr',sl:'mojmajstor-si',bs:'mojmajstor-ba','sr-Latn':'mojmajstor-rsLat','sr-Cyrl':'mojmajstor-rsCyr',me:'mojmajstor-me',mk:'mojmajstor-mk'};
const languageNames={ro:'Romanian',de:'German',pl:'Polish',nl:'Dutch',hr:'Croatian',sl:'Slovenian',bs:'Bosnian Latin','sr-Latn':'Serbian Latin','sr-Cyrl':'Serbian Cyrillic',me:'Montenegrin Latin',mk:'Macedonian Cyrillic'};
const file=__dirname+'/details-labels.json';
const stamp=crypto.createHash('sha256').update(JSON.stringify([copyHu,sourceCategories.map(c=>[c.id,c.name])])).digest('hex');
const output=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{};if(output._sourceHash!==stamp){for(const key of Object.keys(output))delete output[key];output._sourceHash=stamp;}
let cursor=0;
(async()=>{
 const targets=languages.filter(l=>l!=='hu'&&!output[l]);
 await Promise.all(Array.from({length:3},async()=>{while(cursor<targets.length){
  const language=targets[cursor++],existing={};
  const cache='generated-artifacts/category-parity/translations/'+caches[language]+'-translated.json';
  const entries=fs.existsSync(cache)?JSON.parse(fs.readFileSync(cache)).entries:[];
  const lookup=new Map(entries.filter(e=>e.kind==='category').map(e=>[e.slug,e.name]));
  for(const c of sourceCategories){
   const name=c.names?.[language]||[c.slug,...(c.aliases||[])].map(s=>lookup.get(s)).find(Boolean);
   if(name)existing[c.id]=name;
  }
  const missing=Object.fromEntries(sourceCategories.filter(c=>!existing[c.id]).map(c=>[String(c.id),c.name]));
  const request={model:'gpt-5.4-mini',max_completion_tokens:12000,response_format:{type:'json_object'},messages:[
   {role:'system',content:'Translate public job-ad example UI and existing profession labels into '+languageNames[language]+'. Return ONLY JSON {copy:{same exact keys: translated strings},categories:{same exact numeric ID keys: translated strings}}. Do not invent/delete keys or professions. Preserve occupation meanings, CEFR levels, age38, times, anonym/demo disclosure, non-guaranteed international visibility and platform-not-person email explanation. Use natural local terminology, no Hungarian/English fallback and requested writing system throughout. Keep Anonym as a chosen nickname. Never translate a category into a different trade.'},
   {role:'user',content:JSON.stringify({copy:copyHu,categories:missing})}]};
  const response=await fetch(process.env.AI_INTEGRATIONS_OPENAI_BASE_URL.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+process.env.AI_INTEGRATIONS_OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(240000)});
  if(!response.ok)throw Error('Native-copy generation failed: '+language+' HTTP '+response.status);
  const result=await response.json(),parsed=JSON.parse(result.choices[0].message.content);
  for(const [group,reference]of Object.entries({copy:copyHu,categories:missing})){
   if(!parsed[group]||Object.keys(parsed[group]).sort().join('|')!==Object.keys(reference).sort().join('|'))throw Error('Incomplete native keyset '+language+':'+group);
   for(const [key,value]of Object.entries(parsed[group]))if(typeof value!=='string'||!value.trim())throw Error('Empty native label '+language+':'+key);
  }
  output[language]={copy:parsed.copy,categories:{...existing,...parsed.categories}};
  fs.writeFileSync(file,JSON.stringify(output,null,2)+'\n');
  console.log(language+': all '+sourceCategories.length+' existing category labels and detailed demo UI prepared');
 }}));
})().catch(e=>{console.error(e.message);process.exitCode=1});
