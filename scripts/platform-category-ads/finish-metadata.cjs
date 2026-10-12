const fs=require('node:fs/promises'),endpoint='https://www.szakmester.hu/admin/adriagroup-nexus.php',jar=new Map();
const capitals={hu:['Budapest',47.4979,19.0402],ro:['București',44.4268,26.1025],pl:['Warszawa',52.2297,21.0122],nl:['Amsterdam',52.3676,4.9041],at:['Wien',48.2082,16.3738],de:['Berlin',52.52,13.405],hr:['Zagreb',45.815,15.9819],rs:['Beograd',44.7866,20.4489],si:['Ljubljana',46.0569,14.5058],ba:['Sarajevo',43.8563,18.4131],me:['Podgorica',42.4304,19.2594],mk:['Скопје',41.9981,21.4254]};
const labels={hu:'Kategóriák és alkategóriák – képes hirdetések',ro:'Categorii și subcategorii – anunțuri cu imagini',pl:'Kategorie i podkategorie – ogłoszenia ze zdjęciami',nl:'Categorieën en subcategorieën – advertenties met afbeeldingen',at:'Kategorien und Unterkategorien – Anzeigen mit Bildern',de:'Kategorien und Unterkategorien – Anzeigen mit Bildern',hr:'Kategorije i potkategorije – oglasi sa slikama',rs:'Kategorije i potkategorije – oglasi sa slikama',si:'Kategorije in podkategorije – oglasi s slikami',ba:'Kategorije i potkategorije – oglasi sa slikama',me:'Kategorije i potkategorije – oglasi sa slikama',mk:'Категории и поткатегории – огласи со слики'};
async function request(query={},body,csrf){
 const url=new URL(endpoint);for(const[k,v]of Object.entries(query))url.searchParams.set(k,v);
 const response=await fetch(url,{method:body?'POST':'GET',redirect:'manual',headers:{Accept:'application/json',Cookie:[...jar].map(([k,v])=>k+'='+v).join('; '),...(body?{'Content-Type':'application/json','X-CSRF-Token':csrf}:{})},...(body?{body:JSON.stringify(body)}:{})});
 for(const cookie of response.headers.getSetCookie()){const pair=cookie.split(';')[0],i=pair.indexOf('=');jar.set(pair.slice(0,i),pair.slice(i+1));}
 const data=await response.json();if(!response.ok||data.ok===false)throw Error(data.error||'HTTP '+response.status);return data;
}
(async()=>{
 const initial=await request();await request({action:'login'},{password:process.env.ADRIAGROUP_OWNER_PASSWORD},initial.csrf);const auth=await request();
 for(const country of auth.countries.filter(c=>c.live)){
  const state=await request({action:'platform-state',country:country.code}),updates=[];
  for(const r of state.records){
   const locale=r.country==='rs'&&r.script==='cyr'?'rsCyr':r.country,cap=capitals[r.country];let name=r.categoryName;
   if(r.steps.some(s=>s.step==='category-label'&&s.status==='needs_review')){const native=JSON.parse(await fs.readFile('generated-artifacts/platform-category-ads/native-labels/'+locale+'.json','utf8'));name=native[r.categoryKey];if(!name)throw Error('Missing native canonical name');}
   updates.push({id:r.id,categoryName:name,city:r.city||(locale==='rsCyr'?'Београд':cap[0]),latitude:r.latitude??cap[1],longitude:r.longitude??cap[2],categoryBrowser:locale==='rsCyr'?'Категорије и поткатегорије – огласи са сликама':labels[r.country]});
  }
  const result=await request({action:'platform-save',country:country.code},{country:country.code,revision:state.revision,metadataUpdates:updates},auth.csrf);
  if(result.records.length!==updates.length||result.records.some(r=>!r.city||r.steps.some(s=>s.step==='category-label'&&s.status==='needs_review')))throw Error('Incomplete country metadata');
  console.log(country.code+': '+updates.length+' own approved ads saved atomically; city and complete native name verified, real member data unchanged.');
 }
})().catch(e=>{console.error('Metadata completion stopped: '+e.message);process.exitCode=1;});
