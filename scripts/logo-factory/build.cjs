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
})().catch(e=>{console.error(e.message);process.exitCode=1;});
