const fs=require('node:fs/promises'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root='artifacts/szakmester/public';
const files={'LogoFactory.php':'services/LogoFactory.php','admin-bootstrap.php':'admin/logo-media-admin.php',
 'admin-panel.php':'admin/logo-media-panel.php','logo-media-panel.css':'css/logo-media-panel.css',
 'moderator-index.php':'moderator/index.php'};
(async()=>{
 for(const [from,to] of Object.entries(files)){
  const target=path.join(root,to);await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.copyFile(path.join('scripts/logo-factory',from),target);
 }
 const fontDir=path.join(root,'services/fonts');await fs.mkdir(fontDir,{recursive:true});
  await fs.copyFile('scripts/slogan-engine/SloganEngine.php',path.join(root,'services/SloganEngine.php'));
  await fs.copyFile('scripts/slogan-engine/config.json',path.join(root,'services/platform-slogans.json'));
 for(const file of ['Inter-Black.ttf','Inter-LICENSE.txt','Caveat.ttf','Caveat-OFL.txt'])
  await fs.copyFile(path.join('scripts/logo-factory/fonts',file),path.join(fontDir,file));
 execFileSync('php',[path.join(root,'services/LogoFactory.php')],{stdio:'inherit'});
 const countries=['fachmeister','mojmajstor','masterbun','dobrymistrz','werkbijons','mastrolavoro'];
 const config=JSON.parse(await fs.readFile('scripts/slogan-engine/config.json'));
 for(const country of countries){
  const target='artifacts/'+country+'/public';
  for(const [from,to] of Object.entries(files)){
   // Do not create new management entries in a pre-launch artifact.
   if(to==='moderator/index.php')continue;
   await fs.mkdir(path.dirname(path.join(target,to)),{recursive:true});
   await fs.copyFile(path.join('scripts/logo-factory',from),path.join(target,to));
  }
  for(const file of ['Inter-Black.ttf','Inter-LICENSE.txt','Caveat.ttf','Caveat-OFL.txt']){
   await fs.mkdir(path.join(target,'services/fonts'),{recursive:true});
   await fs.copyFile(path.join('scripts/logo-factory/fonts',file),path.join(target,'services/fonts',file));
  }
  execFileSync('php',[path.join(target,'services/LogoFactory.php'),path.join(target,'assets/logos'),
   '--host='+config.preview_domains[country]],{stdio:'inherit'});
 }
 for(const host of ['frisspiac.ro','frischmarkt.eu']){
  const target='generated-artifacts/uppercase-logo-nodes/'+host;
  for(const [source,dest] of [['scripts/logo-factory/LogoFactory.php','services/LogoFactory.php'],
   ['scripts/slogan-engine/SloganEngine.php','services/SloganEngine.php'],
   ['scripts/slogan-engine/config.json','services/platform-slogans.json']]){
   await fs.mkdir(path.dirname(path.join(target,dest)),{recursive:true});
   await fs.copyFile(source,path.join(target,dest));
  }
  for(const file of ['Inter-Black.ttf','Inter-LICENSE.txt','Caveat.ttf','Caveat-OFL.txt']){
   await fs.mkdir(path.join(target,'services/fonts'),{recursive:true});
   await fs.copyFile(path.join('scripts/logo-factory/fonts',file),path.join(target,'services/fonts',file));
  }
  execFileSync('php',[path.join(target,'services/LogoFactory.php'),path.join(target,'assets/logos'),
   '--host='+host],{stdio:'inherit'});
 }
})().catch(e=>{console.error(e.message);process.exitCode=1;});
