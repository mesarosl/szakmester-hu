// Native text only. Source structure, identifiers, callbacks and category taxonomy stay untouched.
const fs=require('node:fs'),crypto=require('node:crypto');
const acorn=require('../../node_modules/.pnpm/acorn@8.16.0/node_modules/acorn');
const sourceFiles=['job-seeker-toolkit-v1.js','job-seeker-tests-ui-v1.js','job-seeker-layout-v1.js'];
const manifestFiles=['job-seeker-resources/manifest.json','job-seeker-tests/manifest.json'];
const root='artifacts/szakmester/public/';
const nativeText=s=>typeof s==='string'&&(/[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/.test(s)||/^[A-Z][a-z]+\s+[a-z]{3,}/.test(s));
const strings=new Map();
function collect(s){if(nativeText(s)&&!strings.has(s))strings.set(s,'text'+String(strings.size).padStart(4,'0'));}
function walk(node){if(!node||typeof node!=='object')return;if(node.type==='Literal'&&typeof node.value==='string')collect(node.value);for(const v of Object.values(node)){if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v);}}
for(const f of sourceFiles)walk(acorn.parse(fs.readFileSync(root+'js/'+f,'utf8'),{ecmaVersion:'latest'}));
function jsonWalk(value){if(typeof value==='string')collect(value);else if(Array.isArray(value))value.forEach(jsonWalk);else if(value&&typeof value==='object')Object.values(value).forEach(jsonWalk);}
for(const f of manifestFiles)jsonWalk(JSON.parse(fs.readFileSync(root+f)));
const source=Object.fromEntries([...strings].map(([text,id])=>[id,text]));
const locales={de:'German',ro:'Romanian',pl:'Polish',nl:'Dutch',hr:'Croatian',sl:'Slovenian',bs:'Bosnian Latin',sr:'Serbian Latin','sr-Cyrl':'Serbian Cyrillic',cnr:'Montenegrin Latin',mk:'Macedonian Cyrillic'};
const file=__dirname+'/native-copy.json',hash=crypto.createHash('sha256').update(JSON.stringify(source)).digest('hex');
const saved=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{};
if(saved.hash!==hash){
 const oldKeys=new Map(Object.entries(saved.source||{}).map(([id,text])=>[text,id]));
 for(const locale of Object.keys(locales))if(saved[locale]){
  const remapped={};for(const [id,text]of Object.entries(source)){const old=oldKeys.get(text);if(old&&saved[locale][old])remapped[id]=saved[locale][old];}saved[locale]=remapped;
 }
 saved.hash=hash;saved.source=source;
}
let cursor=0;
(async()=>{
 const pending=Object.keys(locales).filter(k=>!saved[k]||Object.keys(source).some(id=>!saved[k][id]));
 await Promise.all(Array.from({length:3},async()=>{while(cursor<pending.length){
  const locale=pending[cursor++];
  const missing=Object.fromEntries(Object.entries(source).filter(([id])=>!saved[locale]?.[id]));
  const request={model:'gpt-5.4-mini',max_completion_tokens:24000,response_format:{type:'json_object'},messages:[
   {role:'system',content:'Translate every Hungarian public worker career-hub UI/document-manifest text into natural '+locales[locale]+'. Return ONLY a JSON object with exactly the input keys and nonempty translated strings. Preserve embedded HTML tags/attributes, identifiers, filepaths, numerals, placeholders, domain names and brand names. Do not turn unpaid registration into guaranteed employment/publication. Preserve10CV5letters,20categories35questions18seconds, consent/privacy, local-device-only CV storage, fictitious demo and self-assessment notices. Replace0Ft in displayed prices with0EUR for German,Dutch,Croatian,Slovenian,Montenegrin;0lei Romanian,0zł Polish,0RSD Serbian,0KM Bosnian,0den Macedonian. Keep tested language names as actual subjects, not all replaced with viewer language. No added features, legal claims or deletions. Requested writing system throughout.'},
   {role:'user',content:JSON.stringify(missing)}]};
  const response=await fetch(process.env.AI_INTEGRATIONS_OPENAI_BASE_URL.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+process.env.AI_INTEGRATIONS_OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(240000)});
  if(!response.ok)throw Error('Native career labels failed '+locale+' HTTP '+response.status);
  const body=await response.json(),translated=JSON.parse(body.choices[0].message.content);
  if(Object.keys(missing).sort().join('|')!==Object.keys(translated).sort().join('|'))throw Error('Incomplete keyed career translation '+locale);
  for(const value of Object.values(translated))if(typeof value!=='string'||!value.trim())throw Error('Empty career label '+locale);
  saved[locale]=Object.assign(saved[locale]||{},translated);fs.writeFileSync(file,JSON.stringify(saved,null,2)+'\n');
  console.log(locale+': '+Object.keys(source).length+' native career labels prepared');
 }}));
})().catch(e=>{console.error(e.message);process.exitCode=1});
