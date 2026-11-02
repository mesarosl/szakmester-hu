"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/hu-owner-audit";
async function main(){
 const spec=`require_once 'artifacts/szakmester/public/php/worker-account-core.php';
$a=['id'=>'unit','role'=>'worker','firstName'=>'private.login','lastName'=>'','username'=>'private.login','emailRegistrationConsentAt'=>'unit'];
if(workerAccountPublicIdentity($a)['firstName']!=='')exit(11);
$a['firstName']='Anna';$a['lastName']='Nagy';if(workerAccountPublicIdentity($a)['firstName']!=='Anna')exit(12);
$a['firstName']='private.login';if(workerAccountPublicIdentity($a)['firstName']!=='private.login')exit(13);
unset($a['emailRegistrationConsentAt']);$a['lastName']='';if(workerAccountPublicIdentity($a)['firstName']!=='private.login')exit(14);
echo 'Name projection contracts: 4 passed';`;
 for(const library of ["worker-account-core.php","email-account-primitives.php"])
  console.log(execFileSync("php",["-r",spec.replace("worker-account-core.php",library)],{encoding:"utf8"}));
  const profileOnly=process.argv.includes("--private-profile-only");
  if(profileOnly){
   const spec=`require_once 'artifacts/szakmester/public/php/advertiser-details-core.php';
   $d=advertiserDetailsEmpty();$d['birthDate']='1990-01-01';$d['timezone']='Europe/Budapest';$d['availability']=[['day'=>1,'slots'=>[['from'=>'10:00','to'=>'16:00']]]];$d['contacts']=[['country'=>'HU','email'=>'unit@example.invalid','phone'=>'+9991234567','whatsapp'=>'','viber'=>'','consent'=>false]];
   $v=advertiserDetailsValidate($d);if($v['contacts'][0]['consent']!==false)exit(21);
   $p=advertiserDetailsPublic($v,'HU');if($p['contacts']!==[]||isset($p['birthDate'])||$p['availability']!==[])exit(22);
   $d['contacts'][0]['consent']=true;if(count(advertiserDetailsPublic($d,'HU')['contacts'])!==1)exit(23);
   $d['availability'][0]['slots'][]=['from'=>'13:00','to'=>'17:00'];try{advertiserDetailsValidate($d);exit(24);}catch(InvalidArgumentException $e){if($e->getMessage()!=='AVAILABILITY')exit(25);}
   echo 'Private/public contact and overlap contracts: 4 passed';`;
   console.log(execFileSync("php",["-r",spec],{encoding:"utf8"}));
  }
  const previous=JSON.parse(await fs.readFile("generated-artifacts/hu-live-launch/receipt.json"));
 if((await fetch("https://www.szakmester.hu/"+previous.backup+"/manifest.json")).status!==403)throw Error("Backup protection failed");
 const c=await connect(),backup=previous.backup+"/owner-functional-"+Date.now(),changes=[];
 try{
  const copyOnly=process.argv.includes("--identity-copy-only");
  for(const file of profileOnly?["js/advertiser-details-v1.js","registration.php","advertiser-details.php","munkakereso-jelentkezes.php","advertiser-language-profile.php"]:copyOnly?["php/email-account-primitives.php"]:["php/email-registration-api.php","php/worker-account-core.php","php/master-suite-market-view.php"]){
   const before=await read(c,root+"/"+file),local=await fs.readFile("artifacts/szakmester/public/"+file);
   if(!before)throw Error("Live source unavailable");
   let expected=before.toString();
   if(profileOnly){
    if(file.endsWith(".js")){
     expected=expected.replace('slots[n]?.from || (n===0?"08:00":"13:00")','slots[n]?.from ?? ""').replace('slots[n]?.to || (n===0?"12:00":"17:00")','slots[n]?.to ?? ""').replace(/^      const nonempty = .*;\n/m,"");
     const begin=expected.indexOf("      const invalid = value.contacts.findIndex(item => nonempty(item) && !item.consent);"),end=expected.indexOf("      const snapshot = normalize(value);",begin);
     if(begin<0||end<0)throw Error("Private save contract changed");
     expected=expected.slice(0,begin)+"      // Public-display consent controls the approved public projection, not private draft storage.\n"+expected.slice(end);
    }else expected=expected.replace('advertiser-details-v1.js?v=2','advertiser-details-v1.js?v=owner-private-schedule-20261102');
   }else if(file.endsWith("/email-registration-api.php"))expected=expected.replace("$row['username']=$username; $row['firstName']=$username; $row['passwordHash']=$hash;","$row['username']=$username; $row['passwordHash']=$hash;");
   else if(file.endsWith("/worker-account-core.php")||file.endsWith("/email-account-primitives.php")){
    const begin="function workerAccountPublicIdentity(array $account): array\n{\n",at=local.toString().indexOf(begin)+begin.length;
    const addition=local.toString().slice(at,local.toString().indexOf("    return [",at));
    if(!addition.includes("generated placeholder"))throw Error("Name privacy contract missing");
    const start=expected.indexOf(begin);if(start<0)throw Error("Identity function changed");
    const prefix=expected.slice(0,start),tail=expected.slice(start).replace(begin,begin+addition).replace("'firstName' => (string)($account['firstName'] ?? ''),","'firstName' => $firstName,");
    expected=prefix+tail;
   }else expected=expected.replace('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&amp;family=Inter:wght@400;500;600;700;800;900&amp;display=swap">\n',"");
   if(!local.equals(Buffer.from(expected)))throw Error("Unexpected live/local difference: "+file);
   execFileSync(file.endsWith(".js")?"node":"php",[file.endsWith(".js")?"--check":"-l","artifacts/szakmester/public/"+file],{stdio:"pipe"});
   await c.ensureDir(root+"/"+backup+"/"+(file.includes("/")?file.slice(0,file.lastIndexOf("/")):""));
   await c.uploadFrom(Readable.from(before),root+"/"+backup+"/"+file);
   if(sha(await read(c,root+"/"+backup+"/"+file))!==sha(before))throw Error("Backup readback failed");
   const stage=root+"/"+file+".owner-functional-stage";
   await c.uploadFrom(Readable.from(local),stage);
   if(sha(await read(c,stage))!==sha(local))throw Error("Stage readback failed");
   await c.rename(stage,root+"/"+file);
   if(sha(await read(c,root+"/"+file))!==sha(local))throw Error("Live source readback failed");
   changes.push({file,before:sha(before),after:sha(local)});
   await fs.writeFile(out+(profileOnly?"/private-profile-ui-release.json":copyOnly?"/projection-copy-release.json":"/functional-release.json"),JSON.stringify({at:new Date().toISOString(),backup,changes,namePrivacyContracts:8,privateContactContracts:profileOnly?4:0},null,2),{mode:0o600});
  }
 }finally{c.close();}
 console.log(JSON.stringify({released:changes.length,namePrivacyContracts:8,realNamesPreserved:true}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
