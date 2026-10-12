// Isolated PHP owner-console test host. Copies code only; never real users/secrets.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'adr-owner-overview-'));
fs.chmodSync(folder,0o700);
const root=folder+'/public_html',privateDir=root+'/admin-data/adriagroup-nexus',accounts=folder+'/accounts';
for(const dir of [privateDir,root+'/admin-data/adriagroup-bridge',root+'/admin',root+'/php',root+'/data',accounts])fs.mkdirSync(dir,{recursive:true});
fs.cpSync('scripts/adriagroup/module',root+'/services/adriagroup/module',{recursive:true});
fs.cpSync('scripts/adriagroup/overview-ui',root+'/services/adriagroup/overview-ui',{recursive:true});
for(const f of ['owner-country-overview.php','master-registration-core.php','master-onboarding-core.php','worker-account-core.php','email-account-primitives.php','image-upload-context.php','master-specialties.php'])fs.copyFileSync('artifacts/szakmester/public/php/'+f,root+'/php/'+f);
fs.cpSync('artifacts/szakmester/public/php/services',root+'/php/services',{recursive:true});
fs.copyFileSync('artifacts/szakmester/public/admin/owner-overview-controller.php',root+'/admin/owner-overview-controller.php');
const init=`<?php
$key=random_bytes(32);
file_put_contents(${JSON.stringify(privateDir+'/owner.php')},'<?php return '.var_export(['password_hash'=>password_hash('IsolatedOverviewTestOnly!',PASSWORD_DEFAULT),'encryption_key'=>base64_encode($key)],true).';');
file_put_contents(${JSON.stringify(root+'/admin-data/adriagroup-bridge/config.php')},'<?php return '.var_export(['key'=>base64_encode($key),'countries'=>['hu'],'regional'=>false],true).';');
require ${JSON.stringify(root+'/services/adriagroup/module/file-nexus.php')};
$store=new AdriaFileStore(${JSON.stringify(privateDir)},$key);
$store->transaction(function(&$s){foreach(AdriaNexus::COUNTRIES as $code=>$unused)if($code!=='hu')$s['countries'][$code]=['code'=>$code,'live'=>false];});
`;
fs.writeFileSync(folder+'/init.php',init,{mode:0o600});execFileSync('php',[folder+'/init.php']);
const account={id:'qa-master',role:'master',country:'hu',name:'QA Master',email:'master-probe@invalid.test',verified:false,sessionVersion:1,passwordHash:'PRIVATE-NEVER-IN-DTO',emailRegistrationTokenHash:'PRIVATE-NEVER-IN-DTO',createdAt:new Date().toISOString()};
fs.writeFileSync(accounts+'/worker-accounts.json',JSON.stringify({version:1,accounts:{'qa-master':account},rateLimits:{}}),{mode:0o600});
fs.writeFileSync(accounts+'/master-registration.json',JSON.stringify({version:1,applications:{'qa-application':{id:'qa-application',ownerId:'qa-master',country:'HU',email:account.email,status:'pending',draft:{plan:'profi'},createdAt:account.createdAt,history:[]}},giftUsed:{},sequences:{},outbox:[]}),{mode:0o600});
fs.writeFileSync(root+'/admin-data/pending-mester.json',JSON.stringify([{id:31,name:account.name,email:account.email,status:'pending'}]));
fs.writeFileSync(root+'/admin-data/pending-munkas.json',JSON.stringify([{id:32,name:'QA Worker',displayName:'W12345',email:'worker-probe@invalid.test',status:'pending',publicSearchConsent:true,categorySlugs:['festes'],workTypes:['full'],workerStatus:'other',workCountries:['HU'],workCounties:['Budapest']}]));
fs.writeFileSync(root+'/admin-data/pending-megrendelo.json','[]');
const today=new Date().toISOString().slice(0,10);
fs.writeFileSync(root+'/admin-data/analytics.json',JSON.stringify([{date:today,ts:new Date().toISOString(),session:'qa-session',page:'/#/mesterek',duration:0,country:'AT',device:'mobile',browser:'safari',ref_cat:'social'},{date:today,session:'qa-session',duration:8,page:'/#/mesterek',country:'AT'}]));
fs.writeFileSync(root+'/admin/index.php',`<?php
function canDo(string $permission): bool {return true;}
function isAdmin(): bool {return true;}
function getAuthUser(): array {return ['username'=>'QA-native-owner'];}
define('AUTH_COOKIE','qa-only-native-owner');$_COOKIE[AUTH_COOKIE]='qa-native-cookie';
require __DIR__.'/owner-overview-controller.php';
?><!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><?php require dirname(__DIR__).'/services/adriagroup/overview-ui/panel.php';?></body></html>`);
fs.writeFileSync(root+'/admin/adriagroup-nexus.php',`<?php define('ADRIAGROUP_PRIVATE_DIR',${JSON.stringify(privateDir)});require dirname(__DIR__).'/services/adriagroup/module/file-controller.php';`);
fs.writeFileSync(folder+'/router.php',`<?php
$_SERVER['HTTPS']='on';$_SERVER['HTTP_HOST']='www.szakmester.hu';$_SERVER['DOCUMENT_ROOT']=__DIR__.'/public_html';
$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if(str_contains($path,'/admin-data/')||str_contains($path,'/accounts/')||str_contains($path,'..')){http_response_code(404);exit;}
return false;
`);
fs.writeFileSync('/tmp/adr-owner-overview-fixture.json',JSON.stringify({root,folder,accounts,router:folder+'/router.php'}),{mode:0o600});
console.log('Isolated owner UI fixture prepared; paths saved privately in /tmp/adr-owner-overview-fixture.json.');
