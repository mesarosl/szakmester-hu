// Build guarded, additive candidates from the captured LIVE catalogue, never from an old seed.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
const base='/tmp/category-extension-baseline';
const out='/tmp/category-extension-release';
const baseline=JSON.parse(await readFile(`${base}/manifest.json`,'utf8'));
const payload=JSON.parse(await readFile('scripts/category-extension/payload.json','utf8'));
payload.aliases=JSON.parse(await readFile('scripts/category-extension/approved.json','utf8')).existingAliases;
await writeFile('scripts/category-extension/payload.json',JSON.stringify(payload,null,2));
await mkdir(out,{recursive:true,mode:0o700});
const fingerprint=bytes=>createHash('sha256').update(bytes).digest('hex');
const variants={
  szakmester:[['hu','data','/szakember-kategoria-mester-kategoriak-mestersegek-leirasai','hu']],
  fachmeister:[['de','data-de','/de/gewerke','de'],['at','data-at','/at/gewerke','de-AT']],
  mojmajstor:[['si','data-si','/slovenija/kategorije','sl'],['hr','data-hr','/hrvatska/zanati','hr'],
    ['ba','data-ba','/bosna/zanati','bs'],['rsLat','data-rs','/srbija/kategorije','sr-Latn'],
    ['rsCyr','data-rs-cyr','/srbija/kategorije','sr-Cyrl'],['me','data-me','/crna-gora/zanati','cnr'],['mk','data-mk','/makedonija/zanati','mk']],
  werkbijons:[['nl','data','/categorieen','nl']],dobrymistrz:[['pl','data','/kategorie','pl']],
  masterbun:[['ro','data','/categorii','ro']],mastrolavoro:[['it','data','/categorie','it']]
};
const groupNames={
  hu:['Ház & Lakás','Autó & Jármű','Egyéb szolgáltatások'],de:['Haus und Wohnen','Auto und Fahrzeuge','Weitere Dienstleistungen'],
  at:['Haus und Wohnen','Auto und Fahrzeuge','Weitere Dienstleistungen'],nl:['Huis en wonen','Auto en voertuigen','Overige diensten'],
  pl:['Dom i mieszkanie','Samochody i pojazdy','Pozostałe usługi'],ro:['Casă și locuință','Auto și vehicule','Alte servicii'],
  it:['Casa e abitazione','Auto e veicoli','Altri servizi'],si:['Hiša in dom','Avto in vozila','Druge storitve'],
  hr:['Kuća i dom','Automobili i vozila','Ostale usluge'],ba:['Kuća i dom','Automobili i vozila','Ostale usluge'],
  rsLat:['Kuća i dom','Automobili i vozila','Ostale usluge'],rsCyr:['Кућа и дом','Аутомобили и возила','Остале услуге'],
  me:['Kuća i dom','Automobili i vozila','Ostale usluge'],mk:['Куќа и дом','Автомобили и возила','Други услуги']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const manifest=[];
async function candidate(site,remote,bytes) {
  bytes=Buffer.isBuffer(bytes)?bytes:Buffer.from(bytes);
  const local=`${out}/${site}/${remote}`;await mkdir(path.dirname(local),{recursive:true,mode:0o700});await writeFile(local,bytes,{mode:0o600});
  if(remote.endsWith('.php'))execFileSync('php',['-l',local],{stdio:'pipe'});
  manifest.push({site,remote,local,sha:fingerprint(bytes),expected:baseline[site].files[remote]?.sha??null});
}
function insertOnce(text,needle,extra) {
  if(text.split(needle).length!==2)throw Error('Unique additive insertion marker missing');
  return text.replace(needle,extra+needle);
}
const source=baseline.szakmester.files;
const childInput=source['admin-data/subcategories.json'].local;
const pageInput=source['admin-data/category-pages.json'].local||source['data/category-pages.json'].local;
if(!childInput||!pageInput)throw Error('Live authoritative inputs missing');
const reports={};
for(const [site,langs]of Object.entries(variants)) {
  const routes={};const iconViews=[];const iconGroups=[];
  reports[site]={locales:[],adminInstalled:!!baseline[site].files['admin/index.php'].local};
  for(const [locale,dataDir,prefix,lang]of langs) {
    const work=`${out}/work-${locale}`;
    execFileSync('php',['scripts/category-extension/patch-json.php','scripts/category-extension/payload.json',locale,
      source['data/categories.json'].local,childInput,pageInput,work],{stdio:'pipe'});
    const cats=JSON.parse(await readFile(`${work}/categories.json`,'utf8'));
    const children=JSON.parse(await readFile(`${work}/children.json`,'utf8'));
    const pages=JSON.parse(await readFile(`${work}/pages.json`,'utf8'));
    const mapping=JSON.parse(await readFile(`${work}/mapping.json`,'utf8'));
    const groups=groupNames[locale];
    for(const p of pages) {
      const c=cats.find(c=>c.slug===p.slug);
      if(p.expansionKey&&c) p.groupLabel=groups[['haz','auto','egyeb'].indexOf(c.group)];
    }
    if(site==='szakmester') {
      await candidate(site,'data/categories.json',JSON.stringify(cats,null,2));
      await candidate(site,'admin-data/subcategories.json',JSON.stringify(children,null,2));
      await candidate(site,'admin-data/category-pages.json',JSON.stringify(pages,null,2));
    } else {
      // Previously absent country exports are new files, not overwrites of local admin data.
      const narrow=c=>c.expansionKey?{...c,localizations:{[locale]:c.localizations[locale]},
        localizedNames:{[locale]:c.localizedNames[locale]}}:c;
      const nativeCats=cats.map(c=>c.expansionKey?narrow({...c,name:payload.translations[locale][c.expansionKey].name}):c);
      const nativeChildren=children.map(c=>c.expansionKey?narrow({...c,name:payload.translations[locale][c.expansionKey].name}):c);
      for(const [file,data]of [['categories',nativeCats],['subcategories',nativeChildren],['category-pages',pages.map(narrow)]]) {
        if(!baseline[site].files[`${dataDir}/${file}.json`]?.local) await candidate(site,`${dataDir}/${file}.json`,JSON.stringify(data,null,2));
      }
      await candidate(site,`${dataDir}/category-extension.json`,JSON.stringify({locale,nodes:payload.translations[locale],mapping},null,2));
    }
    const entries=[];
    for(const node of payload.nodes) {
      const text=payload.translations[locale][node.key];
      const binding=mapping[node.key];
      const cat=node.kind==='category'?cats.find(c=>c.slug===binding):cats.find(c=>c.slug===binding.split('/')[0]);
      const child=node.kind==='child'?children.find(c=>`${c.parentSlug}/${c.slug}`===binding):null;
      const urlPath=prefix+'/'+(node.kind==='category'?text.slug:`${cat.slug}/${text.slug}`);
      const canonical=`https://www.${baseline[site].domain}${urlPath}`;
      const groupLabel=groups[['haz','auto','egyeb'].indexOf(cat.group)];
      const page={
        title:text.metaTitle,description:text.metaDescription,canonical,lang,
        name:text.name,itemName:text.name,parentName:text.name,fullDescription:text.description,
        shortDescription:text.shortDescription,longDescription:text.description,
        keywords:text.keywords,groupLabel,group:cat.group,
        breadcrumbs:[{name:baseline[site].domain,url:`https://www.${baseline[site].domain}/`},
          {name:groupLabel,url:`https://www.${baseline[site].domain}${prefix}`},{name:text.name,url:canonical}]
      };
      const route=routes[urlPath]??{defaultLocale:locale,variants:{}};
      route.variants[locale]=page;routes[urlPath]=route;
      // Preserve existing canonical source-slug paths as aliases; no old route is removed.
      const basePath=prefix+'/'+binding;
      const baseRoute=routes[basePath]??{defaultLocale:locale,variants:{}};
      baseRoute.variants[locale]={...page,canonical:`https://www.${baseline[site].domain}${basePath}`};routes[basePath]=baseRoute;
      entries.push({nodeKey:node.key,slug:node.slug,parentSlug:cat.slug,kind:node.kind,...page});
      if(node.kind==='category') {
        const label=text.name.split(/[\s/(]+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
        const shapes=node.group==='haz'?'<path d="M12 38 32 18 52 38M18 33v25h28V33M28 58V44h8v14"/>':
          node.group==='auto'?'<path d="m14 44 5-15h26l5 15v12H14zm0 0h36M22 51h1m18 0h1"/><circle cx="21" cy="57" r="3"/><circle cx="43" cy="57" r="3"/>':
          '<path d="m18 20 10 10-9 9-10-10a15 15 0 0 0 19 18l15 15 8-8-15-15a15 15 0 0 0-18-19Z"/>';
        if(locale===langs[0][0]) {
          const y=iconViews.length*80;
          iconViews.push(`<view id="${esc(node.slug)}" viewBox="0 ${y} 64 80"/>`);
          iconGroups.push(`<g transform="translate(0 ${y})"><title>${esc(text.name)}</title><g fill="none" stroke="#174e70" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${shapes}</g><text x="32" y="77" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#174e70">${esc(label)}</text></g>`);
        }
      }
    }
    await candidate(site,`php/category-extension/catalogue-${locale}.json`,JSON.stringify({locale,lang,entries},null,2));
    reports[site].locales.push(locale);
  }
  await candidate(site,'images/category-extension/catalogue.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80">${iconViews.join('')}${iconGroups.join('')}</svg>`);
  await candidate(site,'php/category-extension/routes.json',JSON.stringify({routes},null,2));
  await candidate(site,'php/category-extension/route.php',await readFile('scripts/category-extension/route.php'));
  if(!baseline[site].files['index.php'].local) {
    await candidate(site,'php/category-extension/page.php',await readFile('scripts/category-extension/page.php'));
    const original=baseline[site].files['.htaccess'].local
      ? await readFile(baseline[site].files['.htaccess'].local,'utf8') : '';
    const paths=Object.keys(routes).map(p=>p.slice(1).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    const additions=['# BEGIN approved additive category lookup','RewriteEngine On'];
    for(let i=0;i<paths.length;i+=20) additions.push(`RewriteRule ^(?:${paths.slice(i,i+20).join('|')})/?$ php/category-extension/page.php [L]`);
    additions.push('# END approved additive category lookup','');
    await candidate(site,'.htaccess',additions.join('\n')+original);
  }
  const remoteAdmin=baseline[site].files['admin/index.php'].local;
  if(remoteAdmin) {
    let code=await readFile(remoteAdmin,'utf8');
    if(!code.includes('href="?tab=field-sales"')) {
    code=insertOnce(code,'    if (!$u) return false;', "    if ($p === 'field-sales' && ($u = getAuthUser()) && in_array($u['role'], ['admin','moderator'], true)) return true;\n");
    code=insertOnce(code,"if ($tab === 'dashboard'): ?>","if ($tab === 'field-sales' && canDo('field-sales')) { require __DIR__ . '/field-sales.php'; }\n");
    code=insertOnce(code,'    <a href="?tab=subcategories" class="<?= $tab',`    <?php if (canDo('field-sales')): ?><a href="?tab=field-sales" class="<?= $tab==='field-sales'?'active':'' ?>">Üzenetsablonok / Field-Sales</a><?php endif; ?>\n`);
    }
    // Preserve appended language/SEO metadata on subsequent child edits.
    const start=code.indexOf("if ($tab === 'subcategories'");
    if(start>=0) {
      const end=code.indexOf('if (',start+70); // limit replacement to the existing named entry block below
      const block=code.slice(start);
      const open=block.indexOf('$entry = [');
      if(open>=0) {
        const close=block.indexOf("            ];",open);
        if(close<0)throw Error('Child entry close marker missing');
        const absolute=start+open;
        code=code.slice(0,absolute)+block.slice(open,close).replace('$entry = [','$entry = array_merge($old ?? [], [')+
          "            ]);"+block.slice(close+"            ];".length);
      }
    }
    await candidate(site,'admin/index.php',code);
    for(const file of ['field-sales.php','field-sales.js','field-sales-templates.json']) await candidate(site,'admin/'+file,await readFile('artifacts/szakmester/public/admin/'+file));
  }
  if(['fachmeister','mojmajstor'].includes(site)) {
    const file='php/country-category-seo.php';
    let code=await readFile(baseline[site].files[file].local,'utf8');
    if(!code.includes('category_extension_routes()')) code=insertOnce(code,"    $route = $manifest['routes'][$routePath] ?? null;",
      "    require_once __DIR__ . '/category-extension/route.php';\n    $manifest['routes'] += category_extension_routes();\n");
    await candidate(site,file,code);
  }
  for(const file of ['trap.php','content-protection.js']) await candidate(site,'php/content-protection/'+file,
    await readFile('scripts/content-protection/module/'+file));
}
// All targets unique; old data file replacements must have a captured baseline.
if(new Set(manifest.map(f=>f.site+'/'+f.remote)).size!==manifest.length)throw Error('Duplicate release target');
await writeFile(`${out}/manifest.json`,JSON.stringify(manifest,null,2),{mode:0o600});
await writeFile('scripts/category-extension/reconciliation.json',JSON.stringify(reports,null,2));
console.log(`Prepared ${manifest.length} guarded targets; no live writes yet.`);
