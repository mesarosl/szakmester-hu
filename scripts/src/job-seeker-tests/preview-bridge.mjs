import {spawn} from "node:child_process";
import {mkdtemp,mkdir,writeFile,readFile} from "node:fs/promises";
import {join} from "node:path";
import {tmpdir} from "node:os";

// Development-only isolated PHP-CGI backend. No production cookies or data are forwarded.
export function workerQuizPreviewBridge() {
  let privateRoot;
  const ready=async()=>{
    if(!privateRoot)privateRoot=(async()=>{
      const root=await mkdtemp(join(tmpdir(),"worker-quiz-preview-"));
      const privateDir=join(root,"accounts");
      await mkdir(privateDir,{mode:0o700});
      const publicWrapper=join(root,"public-search.php");
      return {root,privateDir,publicWrapper};
    })();
    return privateRoot;
  };
  return {
    name:"worker-quiz-isolated-php",
    configureServer(server) {
      const base=server.config.base.replace(/\/?$/,"/");
      const allowed=new Set(["php/worker-quiz.php","php/worker-account.php","php/public-workers.php","teszteredmenyek.php"]);
      server.middlewares.use(async(req,res,next)=>{
        const pathname=(req.url||"").split("?")[0];
        if(!pathname.startsWith(base))return next();
        const relative=pathname.slice(base.length);
        if(!allowed.has(relative))return next();
        try {
          const {privateDir,publicWrapper}=await ready();
          let body="";
          for await (const chunk of req) {
            body+=chunk;if(Buffer.byteLength(body)>8192){res.statusCode=413;res.end();return;}
          }
          const origin=req.headers.origin;
          const host=String(req.headers["x-forwarded-host"]||req.headers.host||"").split(",")[0].trim();
          if(origin&&new URL(origin).host!==host){res.statusCode=403;res.end('{"error":"Cross-origin preview request denied"}');return;}
          let source=join(server.config.root,"public",relative);
          if(relative==="php/public-workers.php") {
            const original=source.replace(/'/g,"\\'");
            const fixture=join(privateDir,"preview-profiles.json").replace(/'/g,"\\'");
            await writeFile(publicWrapper,"<?php define('PUBLIC_WORKERS_TEST_MODE', true);require '"+original+
              "';$rows=json_decode((string)@file_get_contents('"+fixture+"'),true)??[];echo json_encode(filterPublicWorkers($rows,$_GET,publicWorkerAllowedCountries()),JSON_UNESCAPED_UNICODE);");
            source=publicWrapper;
          }
          const env={...process.env,REDIRECT_STATUS:"200",GATEWAY_INTERFACE:"CGI/1.1",
            SERVER_PROTOCOL:"HTTP/1.1",SERVER_SOFTWARE:"Quiz isolated preview",HTTPS:"on",
            REQUEST_METHOD:req.method||"GET",SCRIPT_FILENAME:source,SCRIPT_NAME:"/"+relative,
            REQUEST_URI:"/"+relative+((req.url||"").includes("?")?"?"+req.url.split("?").slice(1).join("?"):""),
            QUERY_STRING:(req.url||"").split("?").slice(1).join("?"),
            DOCUMENT_ROOT:join(server.config.root,"public"),HTTP_HOST:"www.szakmester.hu",
            SERVER_NAME:"www.szakmester.hu",REMOTE_ADDR:"127.0.0.1",
            CONTENT_TYPE:req.headers["content-type"]||"",CONTENT_LENGTH:String(Buffer.byteLength(body)),
            HTTP_COOKIE:req.headers.cookie||"",HTTP_ORIGIN:origin?"https://www.szakmester.hu":"",
            HTTP_SEC_FETCH_SITE:origin?"same-origin":"",WORKER_ACCOUNT_PRIVATE_DATA_DIR:privateDir};
          const child=spawn("php-cgi",[],{env,stdio:["pipe","pipe","pipe"]});
          let output=Buffer.alloc(0);
          const timer=setTimeout(()=>child.kill(),12000);
          child.stdout.on("data",c=>{output=Buffer.concat([output,c]);});
          child.stderr.resume();
          child.on("error",()=>{clearTimeout(timer);res.statusCode=503;res.end('{"error":"PHP preview unavailable"}');});
          child.on("close",code=>{
            clearTimeout(timer);
            const split=output.indexOf("\r\n\r\n");
            if(code!==0||split<0){res.statusCode=503;res.end('{"error":"PHP preview failed"}');return;}
            const headers=output.subarray(0,split).toString();
            let cookies=[];
            for(const line of headers.split("\r\n")) {
              const colon=line.indexOf(":");if(colon<0)continue;
              const name=line.slice(0,colon),value=line.slice(colon+1).trim();
              if(name.toLowerCase()==="status")res.statusCode=parseInt(value,10);
              else if(name.toLowerCase()==="set-cookie")cookies.push(value);
              else if(!["connection","transfer-encoding"].includes(name.toLowerCase()))res.setHeader(name,value);
            }
            if(cookies.length)res.setHeader("Set-Cookie",cookies);
            res.end(output.subarray(split+4));
          });
          child.stdin.end(body);
        }catch{res.statusCode=503;res.end('{"error":"Isolated PHP preview unavailable"}');}
      });
    }
  };
}
