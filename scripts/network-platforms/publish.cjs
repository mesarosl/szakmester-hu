/* Additive, byte-guarded footer-only release. Original bundles and owner stores are untouched. */
const fs = require("node:fs/promises"), path = require("node:path"), crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");
const { Writable } = require("node:stream");
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
const sites = { werkbijons: "werkbijons.eu", szakmester: "szakmester.hu", fachmeister: "fachmeister.eu", mojmajstor: "mojmajstor.eu" };
async function run() {
  const root = path.resolve(__dirname, "../.."), backup = await fs.mkdtemp("/tmp/network-flags-release-");
  await fs.chmod(backup, 0o700);
  const client = new ftp.Client(60000), receipt = [];
  const read = async remote => {
    const chunks = [];
    await client.downloadTo(new Writable({ write(chunk, _, done) { chunks.push(chunk); done(); } }), remote);
    return Buffer.concat(chunks);
  };
  async function upload(bytes, remote) {
    const file = path.join(backup, crypto.randomUUID()); await fs.writeFile(file, bytes, {mode:0o600});
    const stage = remote + ".stage-" + crypto.randomUUID();
    await client.uploadFrom(file, stage);
    if (sha(await read(stage)) !== sha(bytes)) throw Error("Stage readback differs");
    await client.rename(stage, remote);
    if (sha(await read(remote)) !== sha(bytes)) throw Error("Published readback differs");
  }
  try {
    await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
    for (const [site, domain] of Object.entries(sites)) {
      const remote = `/${domain}/public_html`;
      const source = await fs.readFile(path.join(root, `artifacts/${site}/public/js/network-partner-flags.js`));
      const hash = sha(source).slice(0,16), asset = `/js/network-partner-flags-${hash}.js`;
      const entries = [], before = await read(remote + "/index.html");
      const original = before.toString("utf8");
      if (!original.includes("</body>")) throw Error(site + ": unknown root entry");
      const module = original.match(/<script\b(?=[^>]*type=["']module["'])[^>]*src=["']([^"']+)["']/)?.[1];
      if (!module) throw Error(site + ": missing original module");
      // Root plus every existing HTML shell using that same approved bundle.
      async function collect(dir) {
        for (const file of await client.list(remote + dir)) {
          if (file.isDirectory && !["assets","data","admin-data","php","js","uploads","images","flags",".well-known","admin"].includes(file.name)) await collect(dir + "/" + file.name);
          else if (file.isFile && /\.html$/i.test(file.name)) {
            const name = dir + "/" + file.name, bytes = name === "/index.html" ? before : await read(remote + name);
            const html = bytes.toString("utf8");
            if (!html.includes(module) || !html.includes("</body>")) continue;
            const clean = html.replace(/<script\b[^>]*data-network-partner-flags="[^"]*"[^>]*>[\s\S]*?<\/script>\n?/g,"");
            const after = Buffer.from(clean.replace("</body>", `<script defer data-network-partner-flags="${hash}" src="${asset}"></script>\n</body>`));
            entries.push({name,before:bytes,after});
          }
        }
      }
      await collect("");
      await client.ensureDir(remote + "/js");
      await upload(source, remote + asset);
      await client.ensureDir(remote + "/flags");
      for (const code of ["ro","pl","it"]) await upload(await fs.readFile(path.join(root,`artifacts/${site}/public/flags/${code}.svg`)), remote+`/flags/${code}.svg`);
      for (const entry of entries) {
        if (sha(await read(remote + entry.name)) !== sha(entry.before)) throw Error(site + ": concurrent HTML update");
        await fs.writeFile(path.join(backup,site+"-"+sha(Buffer.from(entry.name)).slice(0,10)+".html"),entry.before,{mode:0o600});
        if(sha(entry.after)!==sha(entry.before))await upload(entry.after, remote + entry.name);
      }
      const publicHtml = await (await fetch("https://www."+domain+"/?partner-flags="+hash,{cache:"no-store"})).text();
      if(!publicHtml.includes(`data-network-partner-flags="${hash}"`))throw Error(site+": HTTPS entry marker missing");
      receipt.push({site,hash,entries:entries.length,verified:true});
      console.log(site+": partner flags and RO/PL/IT names published; "+entries.length+" existing shells verified; original modules untouched.");
    }
    await fs.writeFile(path.join(backup,"receipt.json"),JSON.stringify(receipt,null,2));
    console.log("Release receipt: "+backup+"/receipt.json");
  } finally { client.close(); }
}
run().catch(error=>{console.error(error.message);process.exitCode=1;});