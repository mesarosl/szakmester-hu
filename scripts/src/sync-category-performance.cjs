/* Generate identical shared controllers from the audited primary implementation. */
const fs=require("node:fs/promises"),path=require("node:path");
const sites=["szakmester","fachmeister","mojmajstor","werkbijons","dobrymistrz","masterbun","mastrolavoro"];
async function run(){
 for(const file of ["CategoryStore.php","CategoryUpdateController.php"]){
  const old=await fs.readFile("scripts/category-manager/"+file);
  const next=await fs.readFile("artifacts/szakmester/public/admin/category-manager/"+file);
  for(const site of sites.slice(1)){
   const target=`artifacts/${site}/public/admin/category-manager/${file}`;
   if(!(await fs.readFile(target)).equals(old))throw Error("Country source diverged: "+site+"/"+file);
  }
  for(const site of sites.slice(1))await fs.writeFile(`artifacts/${site}/public/admin/category-manager/${file}`,next);
  await fs.writeFile("scripts/category-manager/"+file,next);
 }
 for(const site of sites){
  const note=path.join("artifacts",site,"notes","performance-optimization.md");
  await fs.mkdir(path.dirname(note),{recursive:true});
  await fs.writeFile(note,"# Teljesítmény-optimalizálás\n\nA közös kategóriavezérlő védett fájlcache-t használ, ország/nyelv szerint különítve. A kategóriamentés atomi fájlcseréje automatikusan érvényteleníti a cache-t. A szülő- és leíráskeresés lineáris indexelt tömböket használ. Az XML sitemap statikus, nem igényel adatbázis-lekérdezést látogatónként. Adatbáziscserére vagy kategóriatartalom-változtatásra nem került sor.\n");
 }
 console.log("Generated shared performance controllers for all seven country products.");
}
run().catch(e=>{console.error(e.message);process.exitCode=1;});
