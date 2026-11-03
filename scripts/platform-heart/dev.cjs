"use strict";
// One managed HU workflow: Vite plus its small, read-only Python monitor.
// Other products/workflows are untouched; there is no additional port or workflow slot.
const {spawn}=require("node:child_process"),path=require("node:path"),{pathToFileURL}=require("node:url");
const root=path.resolve(__dirname,"../.."),artifact=path.join(root,"artifacts/szakmester");
let stopping=false,monitor=null,retry=null,web=null;
function startMonitor(){
 if(stopping)return;
 monitor=spawn("python3",["-u",path.join(__dirname,"heart.py"),"watch","--interval","300"],{cwd:root,env:process.env,stdio:["ignore","inherit","inherit"]});
 monitor.once("error",error=>{console.error("[platform-heart] Python monitor unavailable:",error.code);});
 monitor.once("close",()=>{monitor=null;if(!stopping)retry=setTimeout(startMonitor,60000);});
}
async function stop(code){
 if(stopping)return;stopping=true;process.exitCode=code;clearTimeout(retry);
 if(monitor)monitor.kill("SIGTERM");
 const timer=setTimeout(()=>{if(monitor)monitor.kill("SIGKILL");process.exit(code);},3000);
 timer.unref();
 if(web)await web.close();
 clearTimeout(timer);process.exit(code);
}
process.once("SIGTERM",()=>stop(0));process.once("SIGINT",()=>stop(0));
(async()=>{
 // Avoid an additional Node process, and open the managed port before starting
 // the optional external HTTP monitor. Preview startup must not depend on it.
 process.chdir(artifact);
 const {createServer}=await import(pathToFileURL(path.join(artifact,"node_modules/vite/dist/node/index.js")).href);
 web=await createServer({configFile:path.join(artifact,"vite.config.ts"),server:{host:"0.0.0.0"}});
 await web.listen();web.printUrls();startMonitor();
})().catch(error=>{console.error("[platform-heart] Web startup failed:",error.message);stop(1);});
