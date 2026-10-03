/* Read-only, private evidence. Never prints credentials or downloads owner content stores. */
const fs=require("node:fs/promises"),path=require("node:path"),os=require("node:os"),crypto=require("node:crypto");
const ftp=require("../node_modules/basic-ftp");
const sites=["szakmester.hu","fachmeister.eu","mojmajstor.eu","werkbijons.eu","masterbun.ro","dobrymistrz.pl","mastrolavoro.it"];
const hash=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
(async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),"country-admin-audit-"));await fs.chmod(dir,0o700);
  const client=new ftp.Client(45000),report=[];
  try {
    await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
    const roots=new Set((await client.list("/")).map(x=>x.name));
    for(const domain of sites){
      const row={domain};report.push(row);
      if(!roots.has(domain)){row.blocked="Domain hosting folder unavailable";continue;}
      const base="/"+domain+"/public_html/";
      const rootEntries=await client.list(base);
      if(!rootEntries.some(x=>x.name==="admin"&&x.isDirectory)){row.blocked="No existing admin directory";continue;}
      const entries=await client.list(base+"admin/");
      if(!entries.some(x=>x.name==="index.php"&&x.isFile)){row.blocked="No existing admin entry or configured authentication";continue;}
      const out=path.join(dir,domain,"index.php");await fs.mkdir(path.dirname(out),{recursive:true,mode:0o700});await client.downloadTo(out,base+"admin/index.php");await fs.chmod(out,0o600);
      const bytes=await fs.readFile(out),text=bytes.toString();
      row.file=out;row.sha256=hash(bytes);row.tabs=[...new Set([...text.matchAll(/href="\?tab=([a-z-]+)"/g)].map(m=>m[1]))];
      row.countryScoped=/\b(?:define|defined)\s*\(\s*['"]COUNTRY['"]/.test(text)&&text.includes("admin-data-");
      row.modules=entries.filter(x=>x.isFile&&x.name.endsWith(".php")).map(x=>x.name);
      console.log(JSON.stringify({domain:row.domain,tabs:row.tabs,countryScoped:row.countryScoped}));
    }
  }finally{client.close();}
  const file=path.join(dir,"report.json");await fs.writeFile(file,JSON.stringify(report,null,2),{mode:0o600});
  console.log(JSON.stringify({report:file,blocked:report.filter(x=>x.blocked).map(({domain,blocked})=>({domain,blocked}))}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});