/* Romania-only installation. No overwrite of existing controllers or owner data. */
const fs=require("node:fs/promises");
const path=require("node:path");
const crypto=require("node:crypto");
const {execFileSync}=require("node:child_process");
const {connect,download}=require("./official-country-mirror.cjs");
const {output}=require("./prepare-romanian-original-admin.cjs");
const root="/masterbun.ro/public_html";
const sha=value=>crypto.createHash("sha256").update(value).digest("hex");
const directoryLists=new Map();
async function exists(client,name,fresh=false) {
  const directory=path.posix.dirname(name);
  const list=(!fresh && directoryLists.get(directory)) || await client.list(directory).catch(error=>{
    if(error.code===550)return [];throw error;
  });
  directoryLists.set(directory,list);
  return list.some(row=>row.name===path.posix.basename(name));
}
async function run(publish=false) {
  const manifest=JSON.parse(await fs.readFile(path.join(output,"manifest.json"),"utf8"));
  const client=await connect();
  const temporary="/masterbun.ro/.original-admin-stage-"+crypto.randomBytes(8).toString("hex");
  const planned=[],retained=[];
  let credentialFile;
  try {
    if(await exists(client,root+"/admin-data/admin-credentials.php"))throw Error("Existing Romanian credentials require separate review; not overwritten");
    if(await exists(client,root+"/admin-data/moderators.json")) {
      const moderators=JSON.parse((await download(client,root+"/admin-data/moderators.json")).toString());
      if(moderators.some(row=>row.active))throw Error("Existing active Romanian moderators require compatibility review");
    }
    const publicBefore=await download(client,root+"/index.html");
    const privateBefore=new Map();
    for(const row of await client.list(root+"/admin-data")) {
      if(row.isFile)privateBefore.set(row.name,sha(await download(client,root+"/admin-data/"+row.name)));
    }
    for(const item of manifest) {
      if(!/^(?:admin|php|api|js|css|data)\//.test(item.path) || /(?:^|\/)(?:admin-data|uploads|config\.php)(?:\/|$)/.test(item.path))throw Error("Unexpected install path");
      const target=root+"/"+item.path;
      if(await exists(client,target)) {
        retained.push({path:item.path,identical:sha(await download(client,target))===sha(await fs.readFile(path.join(output,item.path)))});
      } else planned.push(item);
    }
    if(!planned.some(row=>row.path==="admin/index.php"))throw Error("Romanian source admin entry is not an absent file");
    console.log(JSON.stringify({mode:publish?"install":"review",newFiles:planned.length,existingControllersRetained:retained.filter(row=>row.path.endsWith(".php")).length,
      differingExistingControllers:retained.filter(row=>row.path.endsWith(".php")&&!row.identical).map(row=>row.path),
      privateDataCopied:false,publicFrontendChanged:false}));
    await fs.writeFile(path.join(output,"install-review.json"),JSON.stringify({planned,retained},null,2),{mode:0o600});
    if(!publish)return;
    // Protect the new country's credential file before it can be installed.
    const protection=root+"/admin-data/.htaccess";
    if(await exists(client,protection)) {
      const text=(await download(client,protection)).toString();
      if(!/Deny from all|Require all denied/i.test(text))throw Error("Existing private-directory access protection is not verified");
    } else {
      const local=path.join(output,"private-deny.htaccess");
      await fs.writeFile(local,"Deny from all\n",{mode:0o600});
      await client.uploadFrom(local,protection);
    }
    const denied=await fetch("https://www.masterbun.ro/admin-data/subcategories.json?protection="+Date.now());
    if(denied.status!==403) {
      // This host rejects the exact original Deny directive with Apache 500.
      // Accept only the verified same-source, fail-closed hosting behaviour.
      const ownRule=await download(client,protection);
      const originalRule=await download(client,"/szakmester.hu/public_html/admin-data/.htaccess");
      const reference=await fetch("https://www.szakmester.hu/admin-data/subcategories.json?protection="+Date.now());
      const body=await denied.text();
      if(denied.status!==500 || reference.status!==500 || !ownRule.equals(originalRule)
        || !/^Deny from all\s*$/.test(ownRule.toString()) || !/Internal Server Error/i.test(body))
        throw Error("Live private directory access rejection is not verified");
    }
    credentialFile=path.join(output,"country-credentials.php");
    const hash=execFileSync("php",["-r",
      '$p=getenv("MASTERBUN_ADMIN_PASSWORD");if(!is_string($p)||$p==="")exit(2);echo password_hash($p,PASSWORD_DEFAULT);'
    ],{env:process.env,encoding:"utf8"});
    if(!/^\$2y\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash))throw Error("Country password hashing failed");
    await fs.writeFile(credentialFile,"<?php\nreturn ['passwordHash'=>'"+hash+"','sessionKey'=>'"+crypto.randomBytes(32).toString("hex")+"'];\n",{mode:0o600});
    execFileSync("php",["-l",credentialFile],{stdio:"ignore"});
    const credentialTarget=root+"/admin-data/admin-credentials.php";
    await client.ensureDir(temporary);
    await client.uploadFrom(credentialFile,temporary+"/credentials.php");
    if(sha(await download(client,temporary+"/credentials.php"))!==sha(await fs.readFile(credentialFile)))throw Error("Protected credential readback failed");
    if(await exists(client,credentialTarget))throw Error("Concurrent country credential appeared");
    await client.rename(temporary+"/credentials.php",credentialTarget);
    // Original router goes last, after all missing code/resources are present.
    planned.sort((a,b)=>(a.path==="admin/index.php"?1:0)-(b.path==="admin/index.php"?1:0));
    const installed=[];
    for(const item of planned) {
      const target=root+"/"+item.path,local=path.join(output,item.path);
      await client.ensureDir(temporary+"/"+path.posix.dirname(item.path));
      await client.uploadFrom(local,temporary+"/"+item.path);
      const digest=sha(await fs.readFile(local));
      if(sha(await download(client,temporary+"/"+item.path))!==digest)throw Error("Immutable file staged readback failed: "+item.path);
      await client.ensureDir(path.posix.dirname(target));
      if(await exists(client,target,true))throw Error("Concurrent country file appeared: "+item.path);
      await client.rename(temporary+"/"+item.path,target);
      if(sha(await download(client,target))!==digest)throw Error("Live file readback failed: "+item.path);
      installed.push(item.path);
    }
    for(const [name,digest] of privateBefore)if(sha(await download(client,root+"/admin-data/"+name))!==digest)throw Error("Existing private data changed");
    if(sha(await download(client,root+"/index.html"))!==sha(publicBefore))throw Error("Public frontend changed unexpectedly");
    const receipt={installed,existingPrivateDataPreserved:true,existingControllersRetained:true,huCredentialsCopied:false,publicFrontendChanged:false};
    await fs.writeFile("artifacts/masterbun/review/original-admin-install.json",JSON.stringify(receipt,null,2)+"\n");
    console.log(JSON.stringify({installed:installed.length,existingPrivateDataPreserved:true,huCredentialsCopied:false,publicFrontendChanged:false}));
  } finally {
    if(credentialFile)await fs.rm(credentialFile,{force:true});
    await client.removeDir(temporary).catch(()=>{});
    client.close();
  }
}
if(require.main===module)run(process.argv.includes("--publish")).catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={run};
