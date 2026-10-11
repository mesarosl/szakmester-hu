// Narrow code preparation. No logo regeneration, catalog seeding or account/schema changes.
const fs=require('node:fs/promises'),path=require('node:path');
const helpers=['PremiumShopMedia.php','PremiumShopSeo.php','PremiumShopCatalog.php'];
const artifacts=['szakmester','fachmeister','mojmajstor','masterbun','dobrymistrz','werkbijons','mastrolavoro'];
(async()=>{
  for(const artifact of artifacts) {
    const root='artifacts/'+artifact+'/public/services';
    await fs.mkdir(root,{recursive:true});
    for(const name of helpers)await fs.copyFile('scripts/shop-catalog/'+name,root+'/'+name);
    await fs.copyFile('scripts/logo-factory/LogoFactory.php',root+'/LogoFactory.php');
  }
  for(const name of ['product.php','image.php']) {
    await fs.copyFile('scripts/shop-catalog/'+name,'artifacts/szakmester/public/premium-shop/'+name);
  }
  console.log('Shared media/SEO services prepared; only HU has marketplace endpoints. No live data seeded.');
})().catch(()=>{console.error('Marketplace preparation failed.');process.exitCode=1});
