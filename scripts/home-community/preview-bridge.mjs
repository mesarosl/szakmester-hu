import {request} from "node:https";
import {basename} from "node:path";

// The real Loopia PHP backend remains authoritative. This exact, anonymous
// public endpoint is forwarded in preview; cookies and credentials never are.
export function communityPreviewBridge() {
  return {
    name:"community-php-preview",
    configureServer(server) {
      const domains={szakmester:"szakmester.hu",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu",werkbijons:"szakmester.hu",masterbun:"szakmester.hu",dobrymistrz:"szakmester.hu",mastrolavoro:"szakmester.hu"};
      const domain=domains[basename(server.config.root)];
      if(!domain)return;
      const endpoint=server.config.base.replace(/\/?$/,"/")+"php/community-suggestions.php";
      server.middlewares.use((req,res,next)=>{
        if((req.url||"").split("?")[0]!==endpoint)return next();
        res.setHeader("Content-Type","application/json; charset=utf-8");
        res.setHeader("Cache-Control","no-store");
        if(req.method!=="POST"){res.statusCode=405;res.setHeader("Allow","POST");res.end(JSON.stringify({error:"Method not allowed"}));return;}
        const chunks=[];let size=0;
        req.on("data",chunk=>{size+=chunk.length;if(size<=16000)chunks.push(chunk);});
        req.on("end",()=>{
          if(size>16000){res.statusCode=413;res.end(JSON.stringify({error:"Request too large"}));return;}
          const body=Buffer.concat(chunks);
          const upstream=request({hostname:"www."+domain,path:"/php/community-suggestions.php",method:"POST",timeout:15000,
            headers:{"Content-Type":req.headers["content-type"]||"application/json","Content-Length":body.length,"Accept":"application/json"}},
            response=>{res.statusCode=response.statusCode||502;response.pipe(res);});
          upstream.on("timeout",()=>upstream.destroy(new Error("Timeout")));
          upstream.on("error",()=>{if(!res.headersSent)res.statusCode=502;if(!res.writableEnded)res.end(JSON.stringify({error:"A beküldés most nem sikerült. Kérjük, próbálja újra később."}));});
          upstream.end(body);
        });
      });
    }
  };
}