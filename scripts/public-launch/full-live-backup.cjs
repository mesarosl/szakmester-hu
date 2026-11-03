"use strict";
// Read-only FTPS snapshot. Never upload, delete, rename or change a live file.
const fs=require("node:fs/promises"),fss=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const ftp=require("../node_modules/basic-ftp");
const ROOT="/szakmester.hu",OUT="generated-artifacts/hu-critical-repair/full-backup";
process.umask(0o077);
const permitted=new Set("AUTH USER PASS PBSZ PROT FEAT OPTS TYPE STRU SYST PWD CWD CDUP EPSV PASV SIZE MDTM MLSD LIST RETR REST NOOP QUIT".split(" "));
async function connect(){
 const c=new ftp.Client(45000),send=c.ftp.send.bind(c.ftp);
 c.ftp.send=command=>{if(/[\r\n\0]/.test(command)||!permitted.has(command.split(" ")[0].toUpperCase()))throw Error("NON_READONLY_FTP_COMMAND");return send(command);};
 await c.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
 c.prepareTransfer=ftp.enterPassiveModeIPv4;return c;
}
async function digest(file){const h=crypto.createHash("sha256");for await(const b of fss.createReadStream(file))h.update(b);return h.digest("hex");}
(async()=>{
 await fs.mkdir(OUT,{recursive:true,mode:0o700});
 const previous=JSON.parse(await fs.readFile(OUT+"/manifest.json","utf8").catch(()=>'{"files":[]}'));
 const prior=new Map(previous.files.map(entry=>[entry.path,entry]));
 const manifest={root:ROOT,started:new Date().toISOString(),complete:false,files:[],directories:[],links:[],errors:[]};
 let c=await connect(),queue=[ROOT],listed=0;
 try{
  await c.cd(ROOT);
  while(queue.length){
   const folder=queue.shift();
   if(listed&&listed%35===0){c.close();c=await connect();}
   const rows=await c.list(folder);listed++;manifest.directories.push(path.posix.relative(ROOT,folder));
   for(const row of rows){
    if([".",".."].includes(row.name)||/[\/\\\0]/.test(row.name))continue;
    const remote=folder+"/"+row.name,relative=path.posix.relative(ROOT,remote);
    if(row.isSymbolicLink){manifest.links.push({path:relative,target:row.link||null});continue;}
    if(row.isDirectory)queue.push(remote);
    else if(row.isFile)manifest.files.push({path:relative,bytes:row.size,modified:row.modifiedAt?.toISOString()||null});
   }
   if(listed%50===0)console.log("Inventory:",listed,"directories;",manifest.files.length,"files;",queue.length,"pending");
  }
 }finally{c.close();}
 await fs.writeFile(OUT+"/manifest.json",JSON.stringify(manifest,null,2));
 console.log("Inventory complete:",manifest.files.length,"files;",manifest.files.reduce((n,r)=>n+r.bytes,0),"bytes");
 let index=0,completed=0,persist=Promise.resolve();
 function save(){persist=persist.then(()=>fs.writeFile(OUT+"/manifest.json",JSON.stringify(manifest,null,2)));return persist;}
 async function worker(){
  let client=await connect(),used=0;
  try{
   while(index<manifest.files.length){
    const entry=manifest.files[index++],target=path.join(OUT,"files",entry.path);
    await fs.mkdir(path.dirname(target),{recursive:true,mode:0o700});
    const old=prior.get(entry.path),existing=await fs.stat(target).catch(()=>null);
    if(old&&existing?.size===entry.bytes&&old.bytes===entry.bytes&&old.modified===entry.modified){
     entry.sha256=await digest(target);entry.resumed=true;completed++;
     if(completed%80===0){console.log("Verified backup:",completed,"/",manifest.files.length);await save();}
     continue;
    }
    let success=false;
    for(let attempt=0;attempt<3&&!success;attempt++){
     try{
      if(used>=40){client.close();client=await connect();used=0;}
      const expected=await client.size(ROOT+"/"+entry.path);
      await client.downloadTo(target+".part",ROOT+"/"+entry.path);used++;
      const stat=await fs.stat(target+".part");
      if(stat.size!==expected)throw Error("FILE_CHANGED_OR_INCOMPLETE_TRANSFER");
      if(entry.bytes!==expected){entry.listedBytes=entry.bytes;entry.bytes=expected;}
      entry.sha256=await digest(target+".part");
      await fs.rename(target+".part",target);success=true;completed++;
      if(completed%80===0){console.log("Verified backup:",completed,"/",manifest.files.length);await save();}
     }catch(error){
      client.close();client=await connect();used=0;
      if(attempt===2)manifest.errors.push({path:entry.path,code:String(error.code||error.message)});
     }
    }
   }
  }finally{client.close();}
 }
 await Promise.all([worker(),worker(),worker(),worker()]);
 manifest.finished=new Date().toISOString();
 manifest.complete=manifest.errors.length===0&&manifest.files.every(f=>f.sha256)&&manifest.links.length===0;
 await save();await persist;
 console.log("Backup finished:",completed,"verified files;",manifest.errors.length,"errors;",manifest.links.length,"symbolic links; complete:",manifest.complete);
 if(!manifest.complete)process.exitCode=1;
})().catch(error=>{console.error("Read-only snapshot failed:",error.code||error.message);process.exitCode=1;});
