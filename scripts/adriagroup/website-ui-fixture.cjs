// Isolated UI test host using the real PHP controller/classes. No production secrets/data.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'adr-website-ui-'));
fs.chmodSync(folder,0o700);
const root=folder+'/public_html',privateDir=root+'/admin-data/adriagroup-nexus';
for(const dir of [privateDir,root+'/admin-data/adriagroup-bridge',root+'/admin',root+'/services/adriagroup/billing'])fs.mkdirSync(dir,{recursive:true});
fs.cpSync('scripts/adriagroup/module',root+'/services/adriagroup/module',{recursive:true});
fs.copyFileSync('scripts/adriagroup/billing/panel.js',root+'/services/adriagroup/billing/panel.js');
const init=`<?php
$key=random_bytes(32);
file_put_contents(${JSON.stringify(privateDir+'/owner.php')},'<?php return '.var_export(['password_hash'=>password_hash('IsolatedWebsiteTestOnly!',PASSWORD_DEFAULT),'encryption_key'=>base64_encode($key)],true).';');
file_put_contents(${JSON.stringify(root+'/admin-data/adriagroup-bridge/config.php')},'<?php return '.var_export(['key'=>base64_encode($key),'countries'=>['hu'],'regional'=>false],true).';');
`;
fs.writeFileSync(folder+'/init.php',init,{mode:0o600});
execFileSync('php',[folder+'/init.php']);
fs.writeFileSync(root+'/admin/index.php',"<?php function canDo(string $permission): bool { return true; } canDo('news');canDo('articles');");
fs.writeFileSync(root+'/admin/adriagroup-nexus.php',`<?php
define('ADRIAGROUP_PRIVATE_DIR',${JSON.stringify(privateDir)});
if(isset($_GET['action'])||str_contains($_SERVER['HTTP_ACCEPT']??'','application/json')) {require dirname(__DIR__).'/services/adriagroup/module/file-controller.php';exit;}
?><!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><?php require dirname(__DIR__).'/services/adriagroup/module/ui.php';?></body></html>`);
fs.writeFileSync('/tmp/adr-website-ui-root',root,{mode:0o600});
console.log('Isolated UI document root saved privately at /tmp/adr-website-ui-root; no production settings or account records copied.');
