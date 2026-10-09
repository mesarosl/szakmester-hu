const fs=require('node:fs/promises'),path=require('node:path');
const sites=['szakmester','fachmeister','mojmajstor','masterbun','dobrymistrz','werkbijons','mastrolavoro'];
const assets={'SloganEngine.php':'services/SloganEngine.php','config.json':'services/platform-slogans.json',
  'platform-slogan.php':'php/platform-slogan.php','platform-slogan.js':'js/platform-slogan.js','meghivo.php':'admin/meghivo.php'};
(async()=>{
  const shell=await fs.readFile('artifacts/szakmester/public/js/platform-shell-v1.js');
  const slider=await fs.readFile('scripts/ad-slider/network-ad-slider.js');
  for(const site of sites){
    const root='artifacts/'+site+'/public';
    for(const [source,dest]of Object.entries(assets)){
      await fs.mkdir(path.dirname(path.join(root,dest)),{recursive:true});
      await fs.copyFile('scripts/slogan-engine/'+source,path.join(root,dest));
    }
    await fs.writeFile(path.join(root,'js/platform-shell-v1.js'),shell);
    await fs.writeFile(path.join(root,'js/network-ad-slider.js'),slider);
  }
  console.log('Shared host-only slogan configuration and consumers synchronized across seven existing country artifacts.');
})().catch(e=>{console.error(e.message);process.exitCode=1});
