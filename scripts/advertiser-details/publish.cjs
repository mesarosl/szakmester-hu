/* Targeted Loopia release. Only code/assets; never uploads private stores or admin-data. */
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {execFileSync}=require("node:child_process");
const {Readable}=require("node:stream");
const {connect,download}=require("../src/official-country-mirror.cjs");
const sites={"szakmester.hu":"szakmester","masterbun.ro":"masterbun","fachmeister.eu":"fachmeister","mojmajstor.eu":"mojmajstor","dobrymistrz.pl":"dobrymistrz","werkbijons.eu":"werkbijons"};
const mappings={
 "core.php":"php/advertiser-details-core.php","review.php":"php/advertiser-details-review.php",
 "ui.js":"js/advertiser-details-v1.js","ui.css":"css/advertiser-details-v1.css","locales.json":"data/advertiser-details-locales.json",
 "api.php":"php/advertiser-details.php","page.php":"advertiser-details.php",
 "public.php":"php/advertiser-details-public.php","public.js":"js/advertiser-details-public-v1.js","public-page.php":"advertiser-language-profile.php",
};
const commonPatches={
 "registration.php":"scripts/email-registration/page.php",
 "js/email-registration-form.js":"scripts/email-registration/form.js",
 "php/email-registration-api.php":"scripts/email-registration/api.php",
 "php/master-onboarding-core.php":"artifacts/szakmester/public/php/master-onboarding-core.php",
 "php/master-onboarding.php":"artifacts/szakmester/public/php/master-onboarding.php",
 "php/master-registration-core.php":"artifacts/szakmester/public/php/master-registration-core.php",
 "admin/master-registration-panel.php":"artifacts/szakmester/public/admin/master-registration-panel.php",
};
const huPatches={
 "admin/index.php":"artifacts/szakmester/public/admin/index.php",
 "php/worker-profile-submit-v1.php":"artifacts/szakmester/public/php/worker-profile-submit-v1.php",
 "php/public-workers.php":"artifacts/szakmester/public/php/public-workers.php",
 "js/worker-search-live-v1.js":"artifacts/szakmester/public/js/worker-search-live-v1.js",
 "js/worker-register-live-v2.js":"artifacts/szakmester/public/js/worker-register-live-v2.js",
 "js/master-onboarding-form-v1.js":"artifacts/szakmester/public/js/master-onboarding-form-v1.js",
 "munkakereso-jelentkezes.php":"artifacts/szakmester/public/munkakereso-jelentkezes.php",
};
async function read(client,file){return Buffer.from(await download(client,file));}
// Apply only exact, unique context hunks to the downloaded LIVE baseline.
function transform(remote,source){
  if(["scripts/email-registration/page.php","scripts/email-registration/form.js","scripts/email-registration/api.php"].includes(source)){
   const local=source.endsWith("page.php")?"registration.php":source.endsWith("form.js")?"js/email-registration-form.js":"php/email-registration-api.php";
   const previous=Object.values(sites).map(slug=>require("node:fs").readFileSync("artifacts/"+slug+"/public/"+local,"utf8"));
   for(const site of Object.keys(sites)){
    const baseline="generated-artifacts/advertiser-privacy-shared-baseline/"+site+"/"+local;
    if(require("node:fs").existsSync(baseline))previous.push(require("node:fs").readFileSync(baseline,"utf8"));
   }
   const next=require("node:fs").readFileSync(source,"utf8");
   if(!previous.includes(remote)&&remote!==next)throw Object.assign(new Error("Unknown shared registration baseline"),{safeStage:source});
   return next;
  }
 if(source.endsWith("/master-onboarding.php")){
  const anchor="        $draft = masterOnboardingValidateDraft($request['draft'] ?? null);";
  if(!remote.includes(anchor))throw Object.assign(new Error("Unknown draft validator"),{safeStage:source});
  if(!remote.includes("advertiserDetailsForOwner"))remote=remote.replaceAll(anchor,anchor+"\n        if (!array_key_exists('advertiserDetails',$draft)) $draft['advertiserDetails']=advertiserDetailsForOwner($account['id']);");
  const statusAnchor="        masterOnboardingJson(200, [\n            'csrfToken'";
  if(!remote.includes("$saved['draft']['advertiserDetails']")&&remote.includes(statusAnchor))
   remote=remote.replace(statusAnchor,"        if($account && !array_key_exists('advertiserDetails',$saved['draft'] ?? [])) {\n            $saved['draft'] ??= ['version'=>1];\n            $saved['draft']['advertiserDetails']=advertiserDetailsForOwner($account['id']);\n        }\n"+statusAnchor);
  return remote;
 }
 if(source.endsWith("/munkakereso-jelentkezes.php")&&remote.includes("worker-register-live-v1.js")){
   remote=remote.replace('<label>Telefonszám <input name="phone" type="tel" autocomplete="tel" maxlength="40" required></label>','<label>Telefonszám (nem kötelező) <input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>');
  if(!remote.includes("advertiser-details-v1.js")){
   remote=remote.replace("</head>",'<link rel="stylesheet" href="/css/advertiser-details-v1.css?v=1"><script defer src="/js/advertiser-details-v1.js?v=1"></script>\n</head>');
   remote=remote.replace("</main>",'<section><p><a href="/advertiser-details.php?country=hu&amp;role=worker">Nyelvtudás és választott nyilvános elérhetőségek a saját fiókban</a></p><div data-advertiser-details data-country="hu" data-role="worker" data-locale="hu"></div></section>\n</main>');
  }
   remote=remote.replace(/<label>Nyilvánosan megjelenő név <input name="displayName"[^>]*><\/label>/,
    '<label>Választott nyilvános név (nem kötelező) <input name="displayName" maxlength="100" placeholder="Becenév is lehet"></label>');
   if(!remote.includes('name="birthDate"')){
    const anchor='<label>E-mail-cím <input name="email"';
    if(!remote.includes(anchor))throw Error("Unknown private registration date anchor");
    remote=remote.replace(anchor,'<label>Születési dátum <input type="date" name="birthDate" required></label><p>A születési dátum privát. A nyilvános hirdetésben csak az életkor (években) jelenik meg; a választott név és a nyilvános kapcsolatok nem kötelezők.</p>\n            '+anchor);
   }
    return remote.replaceAll('advertiser-details-v1.js?v=1','advertiser-details-v1.js?v=2').replaceAll('advertiser-details-v1.css?v=1','advertiser-details-v1.css?v=2').replace(/worker-register-live-v1\.js(\?[^"]*)?/g,(_,query="")=>'worker-register-live-v1.js'+(query.includes('privacy=2')?query:query+(query?'&':'?')+'privacy=2'));
 }
 if(source.endsWith("/public-workers.php")&&!remote.includes("'publicProfileVersion'] ?? null) === 3")){
  if(!remote.includes("require_once __DIR__ . '/advertiser-details-core.php';"))
   remote=remote.replace("declare(strict_types=1);","declare(strict_types=1);\nrequire_once __DIR__ . '/advertiser-details-core.php';");
  if(!remote.includes("$public['advertiserDetails']")){
   const anchor="    if (is_int($worker['id'] ?? null) && $worker['id'] > 0) $public['id'] = $worker['id'];";
   if(!remote.includes(anchor))throw Object.assign(new Error("Unknown legacy projection"),{safeStage:source});
   remote=remote.replace(anchor,"    $detailsMarket=is_string($_GET['market'] ?? null)?strtoupper($_GET['market']):'HU';\n    $public['advertiserDetails']=advertiserDetailsPublic($worker['advertiserDetails'] ?? null,$detailsMarket);\n"+anchor);
  }
   if(!remote.includes("$public['advertiserDetails']['age']")){
    const marker="    $public['advertiserDetails']=advertiserDetailsPublic($worker['advertiserDetails'] ?? null,$detailsMarket);";
    if(!remote.includes(marker))throw Error("Unknown legacy age projection anchor");
    remote=remote.replace(marker,marker+"\n    $public['age']=$public['advertiserDetails']['age'] ?? advertiserDetailsAge($worker['birthDate'] ?? '') ?? ($worker['age'] ?? null);\n    if(is_array($worker['advertiserDetails'] ?? null)&&array_key_exists('publicName',$worker['advertiserDetails']))$public['displayName']=$public['advertiserDetails']['publicName'] ?: 'Munkakereső';");
   }
   return remote.replaceAll('advertiser-details-v1.js?v=1','advertiser-details-v1.js?v=2').replaceAll('advertiser-details-v1.css?v=1','advertiser-details-v1.css?v=2').replace(/worker-register-live-v1\.js(?:\?[^"]*)?/g,'worker-register-live-v1.js?v=privacy-age-1');
 }
 if(source.endsWith("/master-onboarding-core.php"))remote=remote.replace(
  "if(!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP'))require_once __DIR__ . '/image-upload-context.php';",
  "if(!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP'))\n    require_once __DIR__ . '/image-upload-context.php';");
  const previous="generated-artifacts/advertiser-privacy-source-baseline/"+source;
  let diff;
  if(require("node:fs").existsSync(previous)){
   try{diff=execFileSync("git",["diff","--no-index","--unified=3",previous,source],{encoding:"utf8",maxBuffer:8e6});}
   catch(e){if(e.status!==1)throw e;diff=e.stdout;}
  }else diff=execFileSync("git",["diff","--unified=3","--",source],{encoding:"utf8",maxBuffer:8e6});
 const hunks=[];let active=null;
 for(const line of diff.split("\n")){
  if(line.startsWith("@@")){active={old:[],next:[]};hunks.push(active);continue;}
  if(!active)continue;
  if(line.startsWith(" ")){active.old.push(line.slice(1));active.next.push(line.slice(1));}
  if(line.startsWith("-"))active.old.push(line.slice(1));
  if(line.startsWith("+"))active.next.push(line.slice(1));
 }
 let result=remote;
 for(const h of hunks){
  const before=h.old.join("\n")+"\n",after=h.next.join("\n")+"\n";
  const index=result.indexOf(before);
  if(index<0){
   if(result.includes(after))continue;
   throw Object.assign(new Error("Live baseline differs"),{safeStage:source});
  }
  if(result.indexOf(before,index+1)>=0)throw Object.assign(new Error("Nonunique live context"),{safeStage:source});
  result=result.slice(0,index)+after+result.slice(index+before.length);
 }
 return result;
}
async function main(){
 const resume=process.argv.find(arg=>arg.startsWith("--from="))?.slice(7);
 if(resume&&!Object.hasOwn(sites,resume))throw Error("Unknown release resume domain");
 const publish=process.argv.includes("--publish"),client=await connect();
 const backup=path.resolve("generated-artifacts","advertiser-details-release");
 const plans=[];let stage="prepare";
 try{
   const selected=Object.entries(sites).slice(resume?Object.keys(sites).indexOf(resume):0);
   for(const [site,slug] of selected){
   const root="/"+site+"/public_html";const files=[];
   for(const [from,to] of Object.entries(mappings))files.push({to,data:await fs.readFile("scripts/advertiser-details/"+from),newFile:true});
   for(const [to,source] of Object.entries({...commonPatches,...(site==="szakmester.hu"?huPatches:{})})){
    stage=site+" "+to;
    let baseline;
    try{baseline=await read(client,root+"/"+to);}
     catch(error){if(String(error.code)==="550"&&!["registration.php","js/email-registration-form.js","php/email-registration-api.php"].includes(to)){console.log(site+": existing optional module absent: "+to);continue;}throw error;}
    await fs.mkdir(path.join(backup,site,path.dirname(to)),{recursive:true});
    await fs.writeFile(path.join(backup,site,to),baseline);
    const next=transform(baseline.toString(),source);
    files.push({to,data:Buffer.from(next),baseline,newFile:false});
   }
   plans.push({site,slug,root,files});
   if(site==="szakmester.hu"){
     const jsTo="js/worker-register-live-v1.js";stage=site+" "+jsTo;
     const jsBefore=await read(client,root+"/"+jsTo);let jsNext=jsBefore.toString();
     if(!jsNext.includes("birthDate: form.elements.birthDate")){
      const anchor="      displayName: form.elements.displayName.value.trim(),";
      if(!jsNext.includes(anchor))throw Error("Unknown worker legacy form");
      jsNext=jsNext.replace(anchor,anchor+"\n      birthDate: form.elements.birthDate.value,");
     }
     await fs.mkdir(path.join(backup,site,"js"),{recursive:true});await fs.writeFile(path.join(backup,site,jsTo),jsBefore);
     files.push({to:jsTo,data:Buffer.from(jsNext),baseline:jsBefore,newFile:false});
    const to="php/submit.php";stage=site+" "+to;
    const baseline=await read(client,root+"/"+to);let next=baseline.toString();
     next=next.replace("'phone' => [40, true]","'phone' => [40, false]")
       .replace("|| strlen(preg_replace('/\\D/', '', $data['phone'])) < 6)","|| ($data['phone'] !== '' && strlen(preg_replace('/\\D/', '', $data['phone'])) < 6))");
     next=next.replace("'displayName' => [100, true]","'displayName' => [100, false]");
     if(!next.includes("/* anonymous-age-private-date */")){
      const anchor="function validateWorkerSubmission(";
      if(!next.includes(anchor))throw Error("Unknown legacy worker validator");
      next=next.replace(anchor,"require_once __DIR__.'/advertiser-details-core.php';\n"+anchor);
      const marker="        'displayName' => $data['displayName'],";
      next=next.replace(marker,marker+"\n        'birthDate' => $data['birthDate'],\n        'age' => $data['age'],");
      const valid="        'bio' => [1500, false], 'experienceDescription' => [3000, false],";
      if(!next.includes(valid))throw Error("Unknown legacy validation fields");
      next=next.replace(valid,"        'birthDate' => [10, true],\n"+valid);
      const after="    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)";
      if(!next.includes(after))throw Error("Unknown legacy date validation location");
      const location=next.indexOf(after,next.indexOf(anchor));
      if(location<0)throw Error("Unknown scoped worker date validation");
      next=next.slice(0,location)+"    /* anonymous-age-private-date */\n    $data['age']=advertiserDetailsAge($data['birthDate']);\n    if($data['age']===null)return 'Adja meg a privát születési dátumát (16–99 éves életkor). Csak az életkor jelenik meg.';\n    if($data['displayName']==='')$data['displayName']='Munkakereső';\n"+next.slice(location);
     }
    if(!next.includes("advertiserDetailsAttachSubmission")){
     for(const role of ["worker","master"]){
      const marker="    case 'register-"+role+"':";
      if(!next.includes(marker))throw Error("Unknown legacy submitter");
      next=next.replace(marker,marker+"\n        require_once __DIR__ . '/advertiser-details-core.php';\n        advertiserDetailsAttachSubmission($data,'"+role+"');");
     }
    }
    // This changes only the supplementary, explicitly consented contact permission.
    // The legacy private registration contact remains private.
    await fs.writeFile(path.join(backup,site,to),baseline);
    files.push({to,data:Buffer.from(next),baseline,newFile:false});
   }
  }
   // Every site's patch baseline and PHP syntax is checked before any live write.
   for(const {files} of plans)for(const file of files)if(file.to.endsWith(".php")){
    execFileSync("php",["-l"],{input:file.data,encoding:"utf8",maxBuffer:1e6});
   }
  for(const {site,slug,root,files} of plans){
   for(const file of files){
    const local=path.resolve("artifacts",slug,"public",file.to);
    await fs.mkdir(path.dirname(local),{recursive:true});
    // Keep a newer staged HU implementation; remote compatibility patches stay in the release backup.
     if(file.newFile||site!=="szakmester.hu"||["registration.php","js/email-registration-form.js","php/email-registration-api.php"].includes(file.to))await fs.writeFile(local,file.data);
    if(!publish)continue;
    stage=site+" "+file.to;
    if(file.baseline&&!Buffer.from(await read(client,root+"/"+file.to)).equals(file.baseline))throw Error("Live changed after preflight");
    const directory=root+"/"+path.dirname(file.to);
    await client.ensureDir(directory);
    const temporary=root+"/"+file.to+".staged-"+crypto.randomBytes(6).toString("hex");
    await client.uploadFrom(Readable.from(file.data),temporary);
    if(!Buffer.from(await read(client,temporary)).equals(file.data))throw Error("Staging readback mismatch");
    await client.rename(temporary,root+"/"+file.to);
    if(!Buffer.from(await read(client,root+"/"+file.to)).equals(file.data))throw Error("Final readback mismatch");
   }
   console.log(site+": "+files.length+" targeted code/asset files "+(publish?"published and readback verified":"prepared"));
  }
  let fixture=await fs.readFile("scripts/advertiser-details/preview.html","utf8");
  fixture=fixture.replace('href="ui.css"','href="css/advertiser-details-v1.css"').replace('src="ui.js"','src="js/advertiser-details-v1.js"').replaceAll('"locales.json"','"data/advertiser-details-locales.json"').replaceAll("'locales.json'","'data/advertiser-details-locales.json'");
   fixture=fixture.replace('data-locale-url="data/','data-locale-url="../data/');
  await fs.writeFile("artifacts/szakmester/public/advertiser-details-preview.html",fixture);
 }catch(error){
  console.error("Advertiser details release stopped safely at "+stage+"; class="+error.name+"; no private stores uploaded.");
  if(error.safeStage)console.error("Mismatched code context: "+error.safeStage);
  process.exitCode=1;
 }finally{client.close();}
}
main();
