/* Read-only, public live reference capture. Never captures admin or user stores. */
const fs=require("node:fs/promises");
const path=require("node:path");
const crypto=require("node:crypto");
const root=path.resolve(__dirname,"../../artifacts/masterbun/reference/hu-live");
const hash=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
async function capture() {
  const response=await fetch("https://www.szakmester.hu/",{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error("Primary live reference unavailable");
  const html=await response.text();
  await fs.mkdir(root,{recursive:true});
  await fs.writeFile(path.join(root,"index.html"),html);
  const urls=new Set();
  for(const match of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)=["']([^"']+)["']/g)){
    const url=new URL(match[1],"https://www.szakmester.hu/");
    if(url.hostname==="www.szakmester.hu"&&/\.(?:js|css)$/.test(url.pathname)&&!/(?:admin|_private)/.test(url.pathname))
      urls.add(url.href);
  }
  const files=[{path:"index.html",sha256:hash(html),bytes:Buffer.byteLength(html)}];
  for(const url of urls){
    const source=new URL(url),relative=source.pathname.slice(1);
    const res=await fetch(url,{signal:AbortSignal.timeout(30000)});
    if(!res.ok)throw Error("Missing primary reference asset: "+relative);
    const bytes=Buffer.from(await res.arrayBuffer());
    await fs.mkdir(path.dirname(path.join(root,relative)),{recursive:true});
    await fs.writeFile(path.join(root,relative),bytes);
    files.push({path:relative,sha256:hash(bytes),bytes:bytes.length});
  }
  await fs.writeFile(path.join(root,"manifest.json"),JSON.stringify({
    source:"https://www.szakmester.hu/",capturedAt:new Date().toISOString(),files,
    scope:"Read-only public HTML and linked JS/CSS; no PHP source, private data or admin records"
  },null,2)+"\n");
  console.log(JSON.stringify({referenceFiles:files.length,totalBytes:files.reduce((sum,f)=>sum+f.bytes,0)}));
}
if(require.main===module)capture().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={capture,root};
