"use strict";
// Isolated local-only test RPC; it never serves or modifies live data.
const http=require("node:http"),path=require("node:path"),{spawn}=require("node:child_process");
http.createServer((request,response)=>{
 if(request.method!=="POST"){response.writeHead(405);response.end();return;}
 let bytes=0,body="";
 request.on("data",chunk=>{bytes+=chunk.length;if(bytes>300000){request.destroy();return;}body+=chunk;});
 request.on("end",()=>{
  try{JSON.parse(body);}catch{response.writeHead(400);response.end();return;}
  const child=spawn("php",[path.join(__dirname,"ui-backend.php")],{stdio:["pipe","pipe","pipe"]});
  let output="",error="";
  child.stdout.on("data",chunk=>output+=chunk);child.stderr.on("data",chunk=>error+=chunk);
  child.on("close",code=>{
   if(code){response.writeHead(500,{"Content-Type":"application/json"});response.end(JSON.stringify({ok:false,error:"Fixture PHP failed"}));return;}
   try{const result=JSON.parse(output);response.writeHead(result.status,{"Content-Type":"application/json","Cache-Control":"no-store"});response.end(JSON.stringify(result.data));}
   catch{response.writeHead(500);response.end();}
  });
  child.stdin.end(body);
 });
}).listen(9167,"127.0.0.1",()=>console.log("Category fixture RPC ready on localhost:9167; /tmp data only."));
