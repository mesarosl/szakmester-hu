"use strict";
const ftp=require("../node_modules/basic-ftp"),{Writable}=require("node:stream");
const crypto=require("node:crypto");
async function connect(){
  const client=new ftp.Client(90000);
  await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,
    secure:true,secureOptions:{rejectUnauthorized:true}});
  return client;
}
async function read(client,path){
  try{await client.size(path);}catch(e){if(e.code===550)return null;throw e;}
  const chunks=[];await client.downloadTo(new Writable({write(c,_,done){chunks.push(Buffer.from(c));done();}}),path);
  return Buffer.concat(chunks);
}
function sha(bytes){return crypto.createHash("sha256").update(bytes).digest("hex");}
async function request(market,key,body){
  const raw=JSON.stringify(body),timestamp=String(Math.floor(Date.now()/1000));
  const r=await fetch("https://www."+market.domain+"/php/daily-tips.php",{
    method:"POST",body:raw,headers:{"Content-Type":"application/json","X-Tips-Timestamp":timestamp,
      "X-Tips-Signature":crypto.createHmac("sha256",key).update(timestamp+"\n"+raw).digest("hex")},
    signal:AbortSignal.timeout(30000)
  });
  if(!r.ok){const error=new Error("REMOTE_"+r.status);error.status=r.status;throw error;}
  const data=await r.json();if(data.error)throw new Error("REMOTE_OPERATION_FAILED");
  return data;
}
module.exports={connect,read,sha,request};
