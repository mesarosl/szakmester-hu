// Generated preview mirrors; production portraits remain on their own published country domains.
const fs=require('node:fs/promises'),{dataset}=require('./locales.cjs');
const sites=['szakmester','masterbun','dobrymistrz','werkbijons','fachmeister','mojmajstor'];
(async()=>{
 for(const site of sites){
  const root='artifacts/'+site+'/public';
  const domain=site+(['szakmester'].includes(site)?'.hu':site==='masterbun'?'.ro':site==='dobrymistrz'?'.pl':'.eu');
  const data=dataset();
  data.records=data.records.filter(r=>r.domain===domain).map(r=>({...r,imageUrl:'https://www.'+r.domain+r.imageUrl}));
  await fs.mkdir(root+'/data',{recursive:true});
  await fs.mkdir(root+'/css',{recursive:true});await fs.mkdir(root+'/js',{recursive:true});
  await fs.writeFile(root+'/data/worker-promo-ads.json',JSON.stringify(data));
  for(const [source,file]of [
   ['artifacts/szakmester/public/js/worker-promo-ads-v1.js','js/worker-promo-ads-v1.js'],
   ['artifacts/szakmester/public/css/worker-promo-ads-v1.css','css/worker-promo-ads-v1.css'],
   ['artifacts/mojmajstor/public/js/bosnia-layout-repair-v1.js','js/bosnia-layout-repair-v1.js'],
   ['artifacts/mojmajstor/public/css/bosnia-layout-repair-v1.css','css/bosnia-layout-repair-v1.css'],
   ['scripts/platform-category-ads/ui/mobile-navigation.js','services/platform-category-ads/ui/mobile-navigation.js'],
   ['scripts/platform-category-ads/ui/public.js','services/platform-category-ads/ui/public.js'],
  ]){if(source!==root+'/'+file){await fs.mkdir(root+'/'+file.split('/').slice(0,-1).join('/'),{recursive:true});await fs.copyFile(source,root+'/'+file);}}
 }
 console.log('Six country previews synchronized; actual member data and large portrait outputs not copied into repository.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
