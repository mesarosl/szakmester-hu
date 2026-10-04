const fs = require("node:fs/promises"), { createReadStream } = require("node:fs"), path = require("node:path");
const { validateConfig } = require("./engine.cjs");

// Mount only in the configured Node worker/app. Authentication must be supplied
// by the actual server, never by query parameters or a client-sent account ID.
function createDownloadHandler({config,authenticateMaster,storageRoot}) {
  return async function download(req,res) {
    const reject=(status,code)=>{
      res.removeHeader("Content-Length");res.removeHeader("Content-Disposition");
      res.statusCode=status;res.setHeader("Content-Type","application/json");
      res.setHeader("Cache-Control","private, no-store");res.end(JSON.stringify({error:code}));
    };
    if(!["GET","HEAD"].includes(req.method))return reject(405,"GET_REQUIRED");
    try { validateConfig(typeof config==="function"?await config():config); }
    catch (_) {return reject(503,"VIDEO_SERVICE_NOT_CONFIGURED");}
    if(typeof authenticateMaster!=="function")return reject(503,"AUTH_SERVICE_NOT_CONFIGURED");
    let account;
    try {account=await authenticateMaster(req);}catch(_){return reject(401,"MASTER_SIGN_IN_REQUIRED");}
    if(account?.role!=="master"||account.verified!==true
      || typeof account.id!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(account.id))return reject(401,"MASTER_SIGN_IN_REQUIRED");
    if(account.videoPreferences?.requested!==true||account.videoPreferences?.mediaConsent!==true)
      return reject(403,"VIDEO_PERMISSION_REQUIRED");
    const videoId=new URL(req.url,"http://download.internal").searchParams.get("videoId");
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(videoId||""))
      return reject(404,"VIDEO_NOT_FOUND");
    try {
      const base=await fs.realpath(storageRoot),owner=await fs.realpath(path.join(base,account.id));
      if(!owner.startsWith(base+path.sep))return reject(404,"VIDEO_NOT_FOUND");
      const file=await fs.realpath(path.join(owner,videoId+".mp4"));
      const manifest=await fs.realpath(path.join(owner,videoId+".json"));
      if(!file.startsWith(owner+path.sep)||!manifest.startsWith(owner+path.sep))return reject(404,"VIDEO_NOT_FOUND");
      const metadata=JSON.parse(await fs.readFile(manifest,"utf8"));
      if(metadata.schemaVersion!==1||metadata.ownerAccountId!==account.id||metadata.videoId!==videoId)
        return reject(404,"VIDEO_NOT_FOUND");
      const stat=await fs.stat(file);if(!stat.isFile())return reject(404,"VIDEO_NOT_FOUND");
      res.statusCode=200;res.setHeader("Content-Type","video/mp4");
      res.setHeader("Content-Length",String(stat.size));res.setHeader("Cache-Control","private, no-store");
      res.setHeader("X-Content-Type-Options","nosniff");
      res.setHeader("Content-Disposition",'attachment; filename="master-video.mp4"');
      if(req.method==="HEAD")return res.end();
      const stream=createReadStream(file);
      stream.once("error",()=>{if(res.headersSent)res.destroy();else reject(500,"VIDEO_READ_FAILED");});
      stream.pipe(res);
    } catch(_){return reject(404,"VIDEO_NOT_FOUND");}
  };
}
module.exports={createDownloadHandler};