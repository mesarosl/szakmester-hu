const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable}=require('node:stream');
const {connect,download}=require('../src/official-country-mirror.cjs');
const domains=['szakmester.hu','masterbun.ro','dobrymistrz.pl','fachmeister.eu','mojmajstor.eu','werkbijons.eu'];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const folder='/tmp/owner-overview-release';
function once(text,needle,replacement){if(text.split(needle).length!==2)throw Error('Expected unique code anchor missing');return text.replace(needle,replacement);}
function patchIndex(s){
 if(s.includes('function portal_h(')){
  if(s.includes("require __DIR__.'/owner-overview-controller.php'"))return s;
  s=once(s,"ob_start();","if($tab==='owner-overview'&&$user)require __DIR__.'/owner-overview-controller.php';\nob_start();");
  s=once(s,"    if($tab==='banners'&&canDo('banners')) {","    if($tab==='owner-overview'&&isAdmin()){require __DIR__.'/../services/adriagroup/overview-ui/panel.php';}\n    elseif($tab==='banners'&&canDo('banners')) {");
  s=once(s,"<?php foreach(['banners','articles','pending']","<?php if(isAdmin()):?><a href=\"?tab=owner-overview\"><?= COUNTRY==='pl'?'Przegląd właściciela – rejestracje i analityka':'Eigenaarsoverzicht – registraties en analyse' ?></a><?php endif;?>\n<?php foreach(['banners','articles','pending']");
  return s;
 }
 if(!s.includes("'owner-overview' => 'admin_only'"))s=once(s,"'analytics'    => 'admin_only',","'analytics'    => 'admin_only',\n    'owner-overview' => 'admin_only',");
 if(!s.includes("require __DIR__.'/owner-overview-controller.php'")){
  const anchor="if ($tab === 'master-registration' && isset($_GET['mr-media'])) {";
  const fallback="$tabPerms = [";
  const target=s.includes(anchor)?anchor:fallback;
  s=once(s,target,"if ($tab === 'owner-overview') { require __DIR__.'/owner-overview-controller.php'; }\n"+target);
 }
 if(!s.includes("elseif ($tab === 'owner-overview'")){
  const target="elseif ($tab === 'master-registration' && isAdmin()):";
  const fallback="elseif ($tab === 'pending'):";
  const match=s.includes(target)?target:fallback;
  s=once(s,match,"elseif ($tab === 'owner-overview' && isAdmin()):\n require __DIR__.'/../services/adriagroup/overview-ui/panel.php';\n"+match);
 }
 // Keep the first menu item. Remove only identical duplicate links, never the data.
 let count=0;s=s.replace(/^[ \t]*<a href="\?tab=analytics" class="<\?= \$tab==='analytics'\?'active':'' \?>">[^\n]+<\/a>\r?\n/gm,line=>++count===1?line:'');
 if(!s.includes('Nexus – minden ország áttekintése')){
  const needle='<nav class="mt-1">';
  if(s.split(needle).length!==2)throw Error('Pricing menu anchor not unique');
  s=s.replace(needle,needle+'\n<?php if(isAdmin()):?><a href="?tab=owner-overview">Országos főadmin – jelentkezők</a>\n<a href="https://www.szakmester.hu/admin/adriagroup-nexus.php?view=owner-overview">Nexus – minden ország áttekintése</a><?php endif;?>\n');
 }
 s=s.replace("$totalSessions = count(array_unique(array_column($events, 'session')));","$totalSessions = count(array_unique(array_filter(array_column(array_filter($events, static fn($e)=>(int)($e['duration']??0)===0), 'session'), static fn($s)=>is_string($s)&&$s!=='')));");
 s=s.replace("static fn($e)=>(int)($e['duration']??0)===0), 'session'","static fn($e)=>(int)($e['duration']??0)===0 && ($e['type']??'')!=='duration'), 'session'");
 if(!s.includes('$ownerSeenAnalyticsEvents=[];') && s.includes('foreach ($events as $e) {'))
  s=once(s,'foreach ($events as $e) {',"$ownerSeenAnalyticsEvents=[];\nforeach ($events as $e) {\n    if(($e['type']??'')==='duration' && (int)($e['duration']??0)===0)continue;\n    $ownerEventId=(string)($e['eventId']??'');\n    if($ownerEventId!=='' && isset($ownerSeenAnalyticsEvents[$ownerEventId]))continue;\n    if($ownerEventId!=='')$ownerSeenAnalyticsEvents[$ownerEventId]=true;");
 s=s.replace("$cc  = $e['country'] ?? 'HU';","$cc  = $e['country'] ?? 'unknown';").replace('arsort($byCountry);',"uasort($byCountry,static fn($a,$b)=>$b['count']<=>$a['count']);");
 return s;
}
async function main(){
 const client=await connect();const plans=[];
 await fs.mkdir(folder,{recursive:true,mode:0o700});
 async function optional(remote){try{return await download(client,remote);}catch(e){if(e.code===550)return null;throw e;}}
 async function add(remote,bytes){const before=await optional(remote);if(before&&before.equals(bytes))return;plans.push({remote,before,bytes});}
 async function patch(remote,transform){const before=await download(client,remote);let bytes;try{bytes=Buffer.from(transform(before.toString()));}catch(e){throw Error(remote+': '+e.message);}if(!bytes.equals(before))plans.push({remote,before,bytes});}
 try{
  const nativeFile=await fs.readFile('scripts/adriagroup/module/native-source.php','utf8');
  const nativeMethod=nativeFile.slice(nativeFile.indexOf('    public function ownerOverview('),nativeFile.indexOf('    private function directory('));
  const ownerFile=await fs.readFile('scripts/adriagroup/module/file-controller.php','utf8');
  const ownerHtml=ownerFile.slice(ownerFile.indexOf("        if($auth && ($_GET['view']??'')==='owner-overview'){"),ownerFile.indexOf('        session_write_close();\n        $assetPrefix'));
  for(const host of domains){
   console.log('Checking code anchors: '+host);
   const root='/'+host+'/public_html';
   for(const f of ['owner-country-overview.php']){
    await add(root+'/php/'+f,await fs.readFile('artifacts/szakmester/public/php/'+f));
   }
   // Only install absent backend dependencies. Existing country-specific code is preserved.
   const needed=new Set(['master-registration-core.php','master-onboarding-core.php','worker-account-core.php','image-upload-context.php','master-specialties.php']);
   for(const f of needed){
    const local=await fs.readFile('artifacts/szakmester/public/php/'+f,'utf8');
    for(const match of local.matchAll(/require(?:_once)?\s+(?:__DIR__\s*\.\s*)['"]([^'"]+)['"]/g)){
     const dependency=path.posix.normalize(path.posix.dirname(f)+'/'+match[1]);
     if(dependency.startsWith('../'))continue;
     if(dependency.endsWith('.php'))needed.add(dependency);
    }
    if(!(await optional(root+'/php/'+f)))await add(root+'/php/'+f,await fs.readFile('artifacts/szakmester/public/php/'+f));
   }
   await add(root+'/admin/owner-overview-controller.php',await fs.readFile('artifacts/szakmester/public/admin/owner-overview-controller.php'));
   for(const f of ['panel.php','panel.js','panel.css'])await add(root+'/services/adriagroup/overview-ui/'+f,await fs.readFile('scripts/adriagroup/overview-ui/'+f));
   await patch(root+'/services/adriagroup/module/native-source.php',s=>s.includes('public function ownerOverview(')?s:once(s,'    private function directory(',nativeMethod+'    private function directory('));
   await patch(root+'/services/adriagroup/bridge.php',s=>s.includes("'owner-overview'")?s:once(s,"'accounts' => $source->accounts($country),","'owner-overview','owner-verify-email','owner-review'=>$source->ownerOverview($country,(string)$request['action'],$p),\n        'accounts' => $source->accounts($country),"));
   const tracker=await optional(root+'/php/track.php');
   const patchTracker=s=>{
    s=s.replaceAll("'countryCode'=>'HU','country'=>'Magyarország'","'countryCode'=>'unknown','country'=>'Ismeretlen'").replaceAll("?? 'HU'","?? 'unknown'").replaceAll("?? 'Magyarország'","?? 'Ismeretlen'");
    if(!s.includes("'pageViewId'"))s=once(s,"'duration'     => $duration,","'duration'     => $duration,\n    'type'=>($data['type']??'')==='duration'?'duration':'pageview',\n    'eventId'=>substr(preg_replace('/[^a-zA-Z0-9_-]/','',(string)($data['eventId']??'')),0,80),\n    'pageViewId'=>substr(preg_replace('/[^a-zA-Z0-9_-]/','',(string)($data['pageViewId']??'')),0,64),");
    return s;
   };
   if(tracker)await patch(root+'/php/track.php',patchTracker);
   else await add(root+'/php/track.php',await fs.readFile('artifacts/szakmester/public/php/track.php'));
   await add(root+'/js/analytics-tracker-v2.js',await fs.readFile('artifacts/szakmester/public/js/analytics-tracker-v2.js'));
   await patch(root+'/index.html',s=>{
    if(s.includes('analytics-tracker-v2.js'))return s;
    const old=/\(function\(\) \{\s*try \{\s*var t0 = Date\.now\(\);[\s\S]*?\}\)\(\);/;
    if(old.test(s))return s.replace(old,'');
    return s;
   });
   const indexPlan=plans.find(p=>p.remote===root+'/index.html');
   if(indexPlan && !indexPlan.bytes.toString().includes('analytics-tracker-v2.js'))indexPlan.bytes=Buffer.from(once(indexPlan.bytes.toString(),'</body>','<script src="./js/analytics-tracker-v2.js?v=2"></script></body>'));
   else if(!indexPlan){await patch(root+'/index.html',s=>s.includes('analytics-tracker-v2.js')?s:once(s,'</body>','<script src="./js/analytics-tracker-v2.js?v=2"></script></body>'));}
   const regCore=await optional(root+'/php/master-registration-core.php');
   if(regCore && !regCore.toString().includes("'_expectedStatus'"))await patch(root+'/php/master-registration-core.php',s=>once(s,"$row = &$state['applications'][$id];","$row = &$state['applications'][$id];\n        if(isset($input['_expectedStatus']) && $row['status']!==$input['_expectedStatus'])throw new InvalidArgumentException('A kérelem állapota közben megváltozott.');"));
   const onboarding=await optional(root+'/php/master-onboarding-core.php');
   if(onboarding&&!onboarding.toString().includes('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP'))await patch(root+'/php/master-onboarding-core.php',s=>{
    const pattern=/require_once\s+__DIR__\s*\.\s*['"]\/image-upload-context\.php['"]\s*;/;
    if(!pattern.test(s))throw Error('Media bootstrap anchor missing');
    return s.replace(pattern,match=>"if(!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP'))"+match);
   });
   await patch(root+'/admin/index.php',patchIndex);
  }
  const base='/szakmester.hu/public_html/services/adriagroup/module/';
  await patch(base+'file-nexus.php',s=>s.includes("'owner-overview'")?s:once(s,"'accounts'=>$source->accounts($country),","'owner-overview','owner-verify-email','owner-review'=>$source->ownerOverview($country,$action,$payload),\n                'accounts'=>$source->accounts($country),"));
  await patch(base+'file-controller.php',s=>{
   s=s.replace("['ok'=>true,'authenticated'=>false,'csrf'=>$_SESSION['csrf']]","['ok'=>true,'authenticated'=>false,'configured'=>true,'csrf'=>$_SESSION['csrf']]");
   if(!s.includes("($_GET['view']??'')==='owner-overview'"))s=once(s,"    if ($method==='GET' && !$json) {\n","    if ($method==='GET' && !$json) {\n"+ownerHtml);
   if(!s.includes("$action==='owner-overview'"))s=once(s,"    if ($action==='staff-state' && $method==='GET') adr_reply(['ok'=>true]+$nexus->source($country));","    if ($action==='staff-state' && $method==='GET') adr_reply(['ok'=>true]+$nexus->source($country));\n    if($action==='owner-overview' && $method==='GET'){session_write_close();adr_reply(['ok'=>true]+$nexus->source($country,$action,['days'=>(int)($_GET['days']??30)]));}");
   if(!s.includes("in_array($action,['owner-verify-email','owner-review']"))s=once(s,"    if ($method!=='POST') adr_reply(['ok'=>false,'error'=>'A módosításhoz POST szükséges.'],405);","    if ($method!=='POST') adr_reply(['ok'=>false,'error'=>'A módosításhoz POST szükséges.'],405);\n    if(in_array($action,['owner-verify-email','owner-review'],true)){session_write_close();adr_reply(['ok'=>true]+$nexus->source($country,$action,$input));}");
   return s;
  });
  await patch(base+'ui.php',s=>s.includes('Nexus – országos főadmin')?s:once(s,'    <nav class="section-nav" aria-label="Vezérlőpult nézetek">','    <nav class="section-nav" aria-label="Vezérlőpult nézetek">\n      <a class="nav-tab" href="adriagroup-nexus.php?view=owner-overview">Nexus – országos főadmin: jelentkezők és analitika</a>'));
  const {execFileSync}=require('node:child_process');
  for(let i=0;i<plans.length;i++){const p=plans[i];if(!p.remote.endsWith('.php'))continue;const lint=folder+'/lint-'+i+'.php';await fs.writeFile(lint,p.bytes,{mode:0o600});execFileSync('php',['-l',lint],{stdio:'ignore'});}
  await fs.writeFile(folder+'/inventory.json',JSON.stringify(plans.map(p=>({remote:p.remote,before:p.before?hash(p.before):null,after:hash(p.bytes)})),null,2),{mode:0o600});
  for(const p of plans)if(p.before){const backup=folder+'/baseline'+p.remote;await fs.mkdir(path.dirname(backup),{recursive:true,mode:0o700});await fs.writeFile(backup,p.before,{mode:0o600});}
  console.log('Staged '+plans.length+' code-only updates across '+domains.length+' active sites; no data, credentials or configuration uploads.');
  if(!process.argv.includes('--activate'))return;
  for(const p of plans){
   const current=await optional(p.remote);
   if((current?hash(current):null)!==(p.before?hash(p.before):null))throw Error('Concurrent code change; stopped safely.');
   await client.ensureDir(path.posix.dirname(p.remote));
   const stage=p.remote+'.overview-'+crypto.randomBytes(6).toString('hex');
   await client.uploadFrom(Readable.from(p.bytes),stage);
   if(hash(await download(client,stage))!==hash(p.bytes))throw Error('Staged readback verification failed.');
   await client.rename(stage,p.remote);
   if(hash(await download(client,p.remote))!==hash(p.bytes))throw Error('Published readback verification failed.');
   console.log('Verified '+p.remote);
  }
 }finally{client.close();}
}
if(require.main===module)main().catch(e=>{console.error('Owner overview release stopped: '+(/password|credential|token|secret/i.test(e.message)?'private details suppressed':e.message));process.exitCode=1;});
module.exports={patchIndex};
