// Owner explicitly authorized completing the existing national categories.
// Only names of approved canonical nodes; never introduce a trade or change IDs.
const fs=require('node:fs/promises');
const dir='generated-artifacts/platform-category-ads',languages={ro:'Romanian (Romania)',pl:'Polish',nl:'Dutch (Netherlands)',at:'German (Austria)',de:'German (Germany)',hr:'Croatian',rs:'Serbian, Latin script',rsCyr:'Serbian, Cyrillic script',si:'Slovenian',ba:'Bosnian, Latin script',me:'Montenegrin, Latin script',mk:'Macedonian, Cyrillic script'};
(async()=>{
 const response=await fetch('https://www.szakmester.hu/php/category-manager-public.php?feed=1');const catalogue=await response.json();
 if(!response.ok||!catalogue.ok||!Array.isArray(catalogue.nodes))throw Error('Approved central source unavailable');
 const approved=new Map(catalogue.nodes.filter(n=>n.isActive&&['category','subcategory'].includes(n.kind)).map(n=>[n.key,n]));
 const tasks=[],results={};await fs.mkdir(dir+'/native-labels',{recursive:true});
 for(const host of ['masterbun.ro','dobrymistrz.pl','fachmeister.eu','mojmajstor.eu','werkbijons.eu']){
  const store=JSON.parse(await fs.readFile(dir+'/'+host+'/manifest.json','utf8'));
  for(const locale of new Set(store.records.map(r=>r.country==='rs'&&r.script==='cyr'?'rsCyr':r.country))){
   try{results[locale]=JSON.parse(await fs.readFile(dir+'/native-labels/'+locale+'.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;results[locale]={};}
   const rows=store.records.filter(r=>(r.country==='rs'&&r.script==='cyr'?'rsCyr':r.country)===locale&&r.steps.some(s=>s.step==='category-label'&&s.status==='needs_review')&&!results[locale][r.categoryKey]);
   for(let i=0;i<rows.length;i+=25)tasks.push({locale,rows:rows.slice(i,i+25),attempt:0});
  }
 }
 let cursor=0;
 await Promise.all(Array.from({length:6},async()=>{
  while(cursor<tasks.length){
   const task=tasks[cursor++],items=task.rows.map(r=>{const n=approved.get(r.categoryKey);if(!n||n.id!==r.categoryId||n.slug!==r.categorySlug)throw Error('Canonical mismatch');return{key:n.key,name:n.name,parent:n.parentSlug||''};});
   const r=await fetch(process.env.AI_INTEGRATIONS_OPENAI_BASE_URL.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.AI_INTEGRATIONS_OPENAI_API_KEY},body:JSON.stringify({model:'gpt-5.4-mini',max_completion_tokens:12000,response_format:{type:'json_object'},messages:[{role:'system',content:'Translate approved Hungarian trade/category names accurately into '+languages[task.locale]+'. Use natural professional directory labels in the specified country. Preserve meaning and specificity. Do not invent trades, IDs, descriptions or claims. Keep every key exactly. Return JSON {\"translations\":[{\"key\":\"...\",\"name\":\"...\"}]}. No Markdown. Serbian/Macedonian must use the requested script.'},{role:'user',content:JSON.stringify(items)}]}),signal:AbortSignal.timeout(180000)});
   const data=await r.json();if(!r.ok)throw Error('Translation service HTTP '+r.status);
   const translated=JSON.parse(data.choices?.[0]?.message?.content||'{}').translations;
   if(!Array.isArray(translated)||translated.length!==items.length||new Set(translated.map(t=>t.key)).size!==items.length){if(task.attempt<2){tasks.push({...task,attempt:task.attempt+1});console.log(task.locale+': incomplete batch rejected; retrying only these canonical names.');continue;}throw Error('Incomplete native labels after bounded retries');}
   for(const t of translated)if(!items.some(i=>i.key===t.key)||typeof t.name!=='string'||t.name.trim().length<2||t.name.length>180||/[<>\r\n]/.test(t.name))throw Error('Invalid native label');
   results[task.locale]??={};for(const t of translated)results[task.locale][t.key]=t.name.trim();
   await fs.writeFile(dir+'/native-labels/'+task.locale+'.json',JSON.stringify(results[task.locale],null,2));
   console.log(task.locale+': '+Object.keys(results[task.locale]).length+' canonical names completed.');
  }
 }));
 console.log('Completed '+Object.values(results).reduce((n,r)=>n+Object.keys(r).length,0)+' names; canonical IDs and taxonomy unchanged.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
