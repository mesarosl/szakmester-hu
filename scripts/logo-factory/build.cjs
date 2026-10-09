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
 await fs.copyFile('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',path.join(fontDir,'DejaVuSans-Bold.ttf'));
 await fs.copyFile('/usr/share/doc/fonts-dejavu-core/copyright',path.join(fontDir,'FONT-LICENSE.txt'));
 execFileSync('php',[path.join(root,'services/LogoFactory.php')],{stdio:'inherit'});
})().catch(e=>{console.error(e.message);process.exitCode=1;});
