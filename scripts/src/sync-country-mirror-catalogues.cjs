/* Native translation lookup derived ONLY from the captured active primary catalogue. */
const fs=require("node:fs/promises");
const path=require("node:path");
const crypto=require("node:crypto");
const baseline="/tmp/official-country-mirror-baseline";
function nativeText(row,locale) {
  const text=row.localizations?.[locale];
  if(!text || !["name","shortDescription","description"].every(key=>typeof text[key]==="string" && text[key].trim()))
    throw Error("Missing approved native primary translation: "+row.slug+" / "+locale);
  return text;
}
async function sync() {
  const bytes=await fs.readFile(path.join(baseline,"core-categories.json"));
  const categories=JSON.parse(bytes).filter(row=>row.isActive!==false);
  const children=JSON.parse(await fs.readFile(path.join(baseline,"core-subcategories.json")));
  const dutchTranslations=JSON.parse(await fs.readFile(path.resolve(__dirname,"../../.local/approved-primary-dutch-child-translations.json")));
  const dutchById=new Map(dutchTranslations.rows.map(row=>[row.id,row]));
  for(const [site,locale] of [["dobrymistrz","pl"],["masterbun","ro"],["werkbijons","nl"]]) {
    const file=path.resolve(__dirname,`../../artifacts/${site}/src/data/category-catalog.${locale}.json`);
    const data=JSON.parse(await fs.readFile(file));
    const known=new Set(data.parents.map(row=>row.sourceSlug));
    const knownIds=new Set(data.parents.map(row=>String(row.id)));
    let addedParents=0,addedChildren=0;
    for(const row of categories) if(!known.has(row.slug) && !knownIds.has(String(row.id))) {
      const text=nativeText(row,locale);
      data.parents.push({id:String(row.id),groupId:row.group,sortOrder:row.sortOrder,sourceSlug:row.slug,sourceName:row.name,
        name:text.name,shortDescription:text.shortDescription,description:text.description,
        ...(locale==="nl" ? {urlSlug:text.slug,routeAliases:[],sourceAliases:[],seoTitle:text.metaTitle,seoDescription:text.metaDescription,keywords:text.keywords} : {})});
      known.add(row.slug);addedParents++;
    }
    const parents=new Map(data.parents.map(row=>[row.sourceSlug,row]));
    for(const row of categories) {
      const existing=data.parents.find(parent=>String(parent.id)===String(row.id));
      if(existing) parents.set(row.slug,existing);
    }
    const childKeys=new Set(data.children.map(row=>row.parentId+"/"+row.sourceSlug));
    const childIds=new Set(data.children.map(row=>String(row.id)));
    for(const row of children) {
      const parent=parents.get(row.parentSlug);
      if(!parent) throw Error("Active primary child parent missing");
      const key=parent.id+"/"+row.slug;
      if(row.isActive===false || childKeys.has(key) || childIds.has(String(row.id))) continue;
      const preparedDutch=locale==="nl" ? dutchById.get(String(row.id)) : undefined;
      const text=preparedDutch ? { ...preparedDutch,slug:preparedDutch.urlSlug,metaTitle:preparedDutch.seoTitle,metaDescription:preparedDutch.seoDescription,keywords:preparedDutch.name } : nativeText(row,locale);
      if(data.children.some(child=>child.id===String(row.id))) throw Error("Child ID conflict");
      data.children.push({id:String(row.id),parentId:parent.id,sortOrder:row.sortOrder,sourceSlug:row.slug,sourceName:row.name,
        name:text.name,shortDescription:text.shortDescription,description:text.description,
        ...(locale==="nl" ? {urlSlug:text.slug,routeAliases:[],seoTitle:text.metaTitle,seoDescription:text.metaDescription,keywords:text.keywords} : {})});
      childKeys.add(key);addedChildren++;
    }
    if(data.parents.length!==categories.length) throw Error("Public mirror must retain exactly the active primary catalogue");
    data.meta={...data.meta,sourceUrl:"https://www.szakmester.hu/data/categories.json",
      capturedAt:new Date().toISOString(),fingerprint:crypto.createHash("sha256").update(bytes).digest("hex"),
      status:"Owner-authorized public mirror; primary taxonomy unchanged; native translation lookup only"};
    await fs.writeFile(file,JSON.stringify(data,null,2)+"\n");
    console.log(JSON.stringify({site,parents:data.parents.length,children:data.children.length,addedParents,addedChildren}));
  }
}
module.exports={sync,nativeText};
if(require.main===module)sync().catch(error=>{console.error(error.message);process.exitCode=1;});
