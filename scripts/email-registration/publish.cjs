const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {Readable}=require("node:stream");
const {connect,download}=require("../src/official-country-mirror.cjs");
const sites=["szakmester.hu","masterbun.ro","fachmeister.eu","mojmajstor.eu","dobrymistrz.pl","werkbijons.eu"];
const artifacts={ "szakmester.hu":"szakmester","masterbun.ro":"masterbun","fachmeister.eu":"fachmeister","mojmajstor.eu":"mojmajstor","dobrymistrz.pl":"dobrymistrz","werkbijons.eu":"werkbijons"};
const source=path.resolve(__dirname),activate=process.argv.includes("--activate");
const resume=process.argv.find(arg=>arg.startsWith("--from="))?.slice(7);
if(resume&&!sites.includes(resume))throw Error("Unknown release resume domain");
let stage="connect";
const version="email-signup-"+crypto.createHash("sha256").update(awaitContentPlaceholder()).digest("hex").slice(0,12);
function awaitContentPlaceholder(){return require("node:fs").readFileSync(path.join(source,"bootstrap.js"));}
const mappings={"context.php":"php/email-registration-context.php","api.php":"php/email-registration-api.php","mailer.php":"php/email-registration-mailer.php","page.php":"registration.php","form.js":"js/email-registration-form.js","page.css":"css/email-registration.css","bootstrap.js":"js/email-registration-open.js"};
async function read(client,file){const data=await download(client,file);return Buffer.isBuffer(data)?data:Buffer.from(data);}
async function main(){
 const client=await connect();
 try{
  const base=await fs.readFile("artifacts/szakmester/public/php/worker-account-core.php","utf8");
  const primitive=base.replace("['worker', 'master', 'megrendelo']","['worker', 'master', 'megrendelo', 'advertiser']");
   for(const site of resume?sites.slice(sites.indexOf(resume)):sites){
    stage=site+" runtime files";
   const root="/"+site+"/public_html",local=path.resolve("artifacts",artifacts[site],"public");
   await client.ensureDir("/"+site+"/private-data");await client.cd(root);
   for(const [from,to] of Object.entries(mappings)){
    const content=await fs.readFile(path.join(source,from));
    await client.ensureDir(root+"/"+path.dirname(to));await client.uploadFrom(Readable.from(content),path.basename(to));
    if(!Buffer.from(await read(client,root+"/"+to)).equals(content))throw Error("Uploaded file differs");
    await fs.mkdir(path.join(local,path.dirname(to)),{recursive:true});await fs.writeFile(path.join(local,to),content);
   }
   await client.uploadFrom(Readable.from(primitive),root+"/php/email-account-primitives.php");
   await fs.writeFile(path.join(local,"php/email-account-primitives.php"),primitive);
    const vendor="scripts/adriagroup/billing/vendor/phpmailer/phpmailer";
    await client.ensureDir(root+"/php/email-registration-vendor");
    for(const name of ["Exception.php","SMTP.php","PHPMailer.php","LICENSE"]){
     const content=await fs.readFile(path.join(vendor,name==="LICENSE"?"LICENSE":"src/"+name));
     await client.uploadFrom(Readable.from(content),root+"/php/email-registration-vendor/"+name);
     await fs.mkdir(path.join(local,"php/email-registration-vendor"),{recursive:true});
     await fs.writeFile(path.join(local,"php/email-registration-vendor",name),content);
    }
   if(activate){
     stage=site+" shared entry handler";
    let count=0;
    const backupDir=path.resolve("generated-artifacts","email-registration-baseline",site);await fs.mkdir(backupDir,{recursive:true});
     // The shared gate is referenced by category/SEO pages too. Prepend the
     // owner-approved entry handler instead of rewriting thousands of pages.
     const sharedPath=root+"/js/public-launch-v1.js";
     const original=await read(client,sharedPath);
     let shared=original.toString().replace(/\/\* email-registration-open:start \*\/[\s\S]*?\/\* email-registration-open:end \*\/\s*/g,"");
     const {marketing}=require("../public-launch/copy.cjs"),opened=require("./open-copy.cjs");
     for(const[locale,copy]of Object.entries(opened)){
      for(const field of ["notice","registration"]){
       const prior=marketing[locale]?.[field];
       if(prior)shared=shared.split(JSON.stringify(prior)).join(JSON.stringify(copy[field]));
      }
     }
     shared="/* email-registration-open:start */\n"+(await fs.readFile(path.join(source,"bootstrap.js"),"utf8"))+"\n/* email-registration-open:end */\n"+shared;
     await fs.writeFile(path.join(backupDir,"public-launch-v1.js"),original);
     await client.uploadFrom(Readable.from(shared),sharedPath);
     if((await read(client,sharedPath)).toString()!==shared)throw Error("Shared entry handler readback mismatch");
     await fs.writeFile(path.join(local,"js/public-launch-v1.js"),shared);
     const entryDirectories=new Set(["at","de","hrvatska","slovenija","srbija","bosna","crna-gora","makedonija","regisztracio","registrierung","registracija","inregistrare","rejestracja","registratie","mester","munkas","munkakereso","megrendelo","master","worker"]);
    async function walk(dir,depth=0){
      stage=site+" HTML entry points";
      for(const entry of await client.list(dir)){
       const absolute=dir+"/"+entry.name;
       if(entry.isDirectory && depth<4 && entryDirectories.has(entry.name))await walk(absolute,depth+1);
       if(!entry.isFile || !/\.html$/.test(entry.name))continue;
       if(entry.name!=="index.html"&&!/regisztracio|registrierung|registracija|inregistrare|rejestracja|registratie/.test(entry.name))continue;
       const raw=await read(client,absolute),html=raw.toString();
       if(!/<head(?:\s|>)/i.test(html)||!/registration-loader|public-code-gate|registration-access|regisztracio|registrierung|registracija|inregistrare|rejestracja|registratie/.test(html))continue;
       const clean=html.replace(/<!-- email-registration-open:start -->[\s\S]*?<!-- email-registration-open:end -->\s*/g,"");
       const next=clean.replace(/(<head\b[^>]*>)/i,'$1\n<!-- email-registration-open:start -->\n<script src="/js/email-registration-open.js?v='+version+'"></script>\n<!-- email-registration-open:end -->');
       if(next===html)continue;
       const relative=absolute.slice(root.length+1),backup=path.join(backupDir,relative);
       await fs.mkdir(path.dirname(backup),{recursive:true});await fs.writeFile(backup,raw);
       await client.uploadFrom(Readable.from(next),absolute);
       if((await read(client,absolute)).toString()!==next)throw Error("HTML readback mismatch");
       const localFile=path.join(local,relative);await fs.mkdir(path.dirname(localFile),{recursive:true});await fs.writeFile(localFile,next);
       count++;
      }
    }
    await walk(root);console.log(site+": email signup entry points updated: "+count);
   } else console.log(site+": API and page staged, existing navigation unchanged");
  }
 }finally{client.close();}
}
main().catch(error=>{
 const code=/^(?:E[A-Z_]+|\d{3})$/.test(String(error.code??""))?String(error.code):"omitted";
 console.error("Targeted email registration release failed at "+stage+"; error class="+error.name+" code="+code+". No credentials logged.");process.exitCode=1;
});
