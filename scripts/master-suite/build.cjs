const fs=require('node:fs/promises'),path=require('node:path');
const files={
  'preserved-head.php':'php/master-suite-preserved-head.php',
  'footer-view.php':'php/master-suite-footer-view.php',
  'core.php':'php/master-suite-core.php','api.php':'php/master-suite.php',
  'dashboard.php':'master/dashboard.php','market.php':'premium-shop/index.php',
  'dashboard-view.php':'php/master-suite-dashboard-view.php','market-view.php':'php/master-suite-market-view.php',
  'dashboard.js':'js/master-suite-dashboard.js','market.js':'js/master-suite-market.js',
  'suite.css':'css/master-suite.css','integration.js':'js/master-suite-integration.js',
  'integration.css':'css/master-suite-integration.css',
};
(async()=>{for(const [from,to] of Object.entries(files)){
  const target=path.join('artifacts/szakmester/public',to);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.copyFile(path.join('scripts/master-suite',from),target);
}console.log('Master suite code prepared; no live data or fixtures included.');})().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={files};
