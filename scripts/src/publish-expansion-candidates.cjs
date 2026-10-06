/* Additive release: existing React controls, public shells and current live PHP are preserved. */
const fs = require("node:fs/promises"), path = require("node:path"), crypto = require("node:crypto"), vm = require("node:vm");
const { Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const extra = ["es", "pt", "dk", "bg", "tr"];
const sites = {
  szakmester: ["szakmester.hu", "src/components/layout/ExpansionVote.tsx"],
  fachmeister: ["fachmeister.eu", "src/components/layout/ExpansionVote.tsx"],
  mojmajstor: ["mojmajstor.eu", "src/components/layout/ExpansionVote.tsx"],
  werkbijons: ["werkbijons.eu", "src/components/InternationalFooter.tsx"],
};
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
function addCandidates(text, records) {
  const matches = [...text.matchAll(/\{\s*code\s*:\s*["']sk["']\s*,\s*(?:flag\s*:\s*["'][^"']+["']\s*,\s*)?(?:name\s*:\s*["'][^"']+["']|names\s*:\s*\{[^}]+\})\s*\}/g)];
  if (matches.length !== 1) throw Error("Expected exactly one Slovak expansion candidate.");
  const last = matches[0], tail = text.slice(last.index + last[0].length);
  if (!/^\s*(?:,\s*)?(?:\{\s*["']?code|\])/u.test(tail)) throw Error("Unexpected candidate list.");
  const end = tail.indexOf("]");
  const existing = tail.slice(0, end);
  if (records.some(r => new RegExp(`code\\s*:\\s*["']${r.code}["']`).test(existing))) throw Error("Candidates already present; review before republishing.");
  return text.slice(0, last.index + last[0].length) + "," + records.map(r => JSON.stringify(r).replace(/"code":/g, "code:")).join(",") + tail;
}
function addValidCountries(php) {
  const matches = [...php.matchAll(/\$valid\s*=\s*\[([^\]]+)\]\s*;/g)];
  if (matches.length !== 1) throw Error("Unknown vote allowlist.");
  const m = matches[0], before = [...m[1].matchAll(/['"]([a-z]{2})['"]/g)].map(x=>x[1]);
  if (!["it","ro","al","gr","nl","be","no","sk"].every(c=>before.includes(c))) throw Error("Existing vote country missing.");
  const codes = [...new Set([...before,...extra])];
  return php.slice(0,m.index) + "$valid = [" + codes.map(c=>`'${c}'`).join(", ") + "];" + php.slice(m.index+m[0].length);
}
async function run() {
  const backup = await fs.mkdtemp("/tmp/expansion-candidates-"); await fs.chmod(backup,0o700);
  const client = new ftp.Client(120000);
  const connect = () => client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  const read = async remote => {
    for(let attempt=0;attempt<2;attempt++){
      const chunks=[];
      try{await client.downloadTo(new Writable({write(b,_,cb){chunks.push(Buffer.from(b));cb();}}),remote);return Buffer.concat(chunks);}
      catch(e){if(attempt || !/timeout|closed|disconnect/i.test(e.message))throw e;client.close();await new Promise(r=>setTimeout(r,1500));await connect();}
    }
  };
  async function promote(remote, before, after) {
    if (sha(await read(remote))!==sha(before)) throw Error("Concurrent public-entry change.");
    const stage=remote+".stage-"+crypto.randomUUID(), local=path.join(backup,crypto.randomUUID());
    await fs.writeFile(local,after,{mode:0o600}); await client.uploadFrom(local,stage);
    if(sha(await read(stage))!==sha(after))throw Error("Stage mismatch.");
    if(sha(await read(remote))!==sha(before))throw Error("Concurrent public-entry change.");
    await client.rename(stage,remote);
    if(sha(await read(remote))!==sha(after))throw Error("Promotion mismatch.");
  }
  try {
    await connect();
    const plans=[];
    for(const [site,[domain,sourceFile]]of Object.entries(sites)){
      const root=`/${domain}/public_html`, html=await read(root+"/index.html");
      const primary=html.toString().match(/<script\b(?=[^>]*\btype=["']module["'])[^>]*\bsrc=["'](\/assets\/[^"']+\.js)["']/)?.[1];
      if(!primary)throw Error("Unknown primary bundle.");
      const bytes=await read(root+primary),source=await fs.readFile(`artifacts/${site}/${sourceFile}`,"utf8");
      const array=source.match(/const (?:COUNTRIES|candidates) = (\[[\s\S]*?\]) as const;/)?.[1];
      if(!array)throw Error("Unknown source candidates.");
      let records; vm.runInNewContext("capture("+array+")",{capture:r=>{records=r.filter(c=>extra.includes(c.code));}});
      if(records.length!==5)throw Error("Missing source candidates.");
      const next=Buffer.from(addCandidates(bytes.toString(),records)), asset=primary.replace(/\.js$/,`-expansion-${sha(next).slice(0,12)}.js`);
      const entries=[];
      async function walk(dir=""){
        for(const e of await client.list(root+dir)){
          const name=dir+"/"+e.name;
          if(e.isDirectory && !e.name.startsWith(".") && !["assets","data","admin-data","php","js","css","uploads","images","flags","admin","backups"].includes(e.name))await walk(name);
          else if(e.isFile && /\.html$/i.test(e.name)){
            const before=await read(root+name);
            if(before.toString().includes(primary))entries.push({name,before,after:Buffer.from(before.toString().split(primary).join(asset))});
          }
        }
      }
      await walk();
      if(!entries.some(e=>e.name==="/index.html"))throw Error("Missing homepage.");
      await fs.writeFile(path.join(backup,site+"-before.js"),bytes,{mode:0o600});
      await fs.writeFile(path.join(backup,site+"-after.js"),next,{mode:0o600});
      plans.push({site,root,primary,bytes,next,asset,entries});
      console.log(JSON.stringify({site,reviewed:true,added:extra,entries:entries.length}));
    }
    const phpPath="/szakmester.hu/public_html/php/country-vote.php", phpBefore=await read(phpPath), phpAfter=Buffer.from(addValidCountries(phpBefore.toString()));
    await fs.writeFile(path.join(backup,"vote-before.php"),phpBefore,{mode:0o600});
    if(!process.argv.includes("--publish")){console.log("Read-only review complete: "+backup);return;}
    for(const p of plans)for(const e of p.entries)if(sha(await read(p.root+e.name))!==sha(e.before))throw Error("Concurrent HTML update.");
    // Accept new codes before the strict sibling poll validators begin requesting them.
    await promote(phpPath,phpBefore,phpAfter);
    const get=await fetch("https://www.szakmester.hu/php/country-vote.php",{cache:"no-store",signal:AbortSignal.timeout(20000)});
    const poll=await get.json();
    if(!get.ok||!extra.every(c=>typeof poll.counts?.[c]==="number"&&typeof poll.voted?.[c]==="boolean"))throw Error("Vote API did not expose new candidates.");
    for(const p of plans){
      await client.ensureDir(p.root+"/flags");
      for(const code of extra){
        const filename=`artifacts/${p.site}/public/flags/${code}.svg`,flag=await fs.readFile(filename);
        const existing=(await client.list(p.root+"/flags")).some(e=>e.name===code+".svg");
        if(existing && sha(await read(p.root+"/flags/"+code+".svg"))!==sha(flag))throw Error("Existing flag differs.");
        if(!existing)await client.uploadFrom(filename,p.root+"/flags/"+code+".svg");
        if(sha(await read(p.root+"/flags/"+code+".svg"))!==sha(flag))throw Error("Flag readback differs.");
      }
      const local=path.join(backup,p.site+"-after.js");
      await client.uploadFrom(local,p.root+p.asset);
      if(sha(await read(p.root+p.asset))!==sha(p.next))throw Error("Bundle mismatch.");
      const response=await fetch("https://www."+sites[p.site][0]+p.asset,{signal:AbortSignal.timeout(20000)});
      if(!response.ok||sha(Buffer.from(await response.arrayBuffer()))!==sha(p.next))throw Error("Public bundle mismatch.");
      for(const e of p.entries){
        await fs.writeFile(path.join(backup,p.site+"-"+sha(Buffer.from(e.name)).slice(0,8)+".html"),e.before,{mode:0o600});
        await promote(p.root+e.name,e.before,e.after);
      }
      console.log(JSON.stringify({site:p.site,published:true,added:extra,existingGreeceRetained:true,entries:p.entries.length}));
    }
    console.log("Current vote storage untouched; protected backup: "+backup);
  }finally{client.close();}
}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={addCandidates,addValidCountries};
