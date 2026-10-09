const fs=require('node:fs/promises');
const path=require('node:path');
const files={
  'page.php':'sos-mentoszolgalat.php','api.php':'php/sos.php','core.php':'php/sos-core.php',
  'view.php':'php/sos-view.php','sos.css':'css/sos.css','sos.js':'js/sos.js',
};
(async()=>{for(const [from,to] of Object.entries(files)){
  const target=path.join('artifacts/szakmester/public',to);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.copyFile(path.join('scripts/sos',from),target);
} console.log('SOS page and private API prepared. Existing menus and categories unchanged.');})();
