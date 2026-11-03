"use strict";
// Read-only lookup of the owner's explicitly marked test mail, never other mail.
const tls=require("node:tls"),fs=require("node:fs/promises");
(async()=>{
 const fixture=JSON.parse(await fs.readFile("generated-artifacts/hu-critical-repair/private-invitation-test.json","utf8"));
 if(!/^hu-private-[a-f0-9]{16}$/.test(fixture.tag))throw Error("INVALID_PRIVATE_TEST_TAG");
 const result={scope:"read-only owner mailbox delivery receipt for tagged private invitation",authenticated:false,delivered:false};
 const socket=tls.connect({host:process.env.LOOPIA_SMTP_HOST||"mailcluster.loopia.se",port:993,rejectUnauthorized:true});
 let buffer="",sequence=0,waiter;
 socket.setTimeout(20000,()=>socket.destroy(Error("IMAP_TIMEOUT")));
 const failure=new Promise((_,reject)=>socket.once("error",reject));
 socket.on("data",data=>{buffer+=data.toString("utf8");if(waiter&&waiter.pattern.test(buffer)){const w=waiter;waiter=null;const text=buffer;buffer="";w.resolve(text);}});
 function receive(pattern){if(pattern.test(buffer)){const text=buffer;buffer="";return Promise.resolve(text);}return Promise.race([new Promise(resolve=>{waiter={pattern,resolve};}),failure]);}
 async function command(text){const id="T"+String(++sequence).padStart(3,"0");socket.write(id+" "+text+"\r\n");const reply=await receive(new RegExp("(?:^|\\r\\n)"+id+" (?:OK|NO|BAD)[^\\r\\n]*\\r\\n"));if(!new RegExp("(?:^|\\r\\n)"+id+" OK").test(reply))throw Error("IMAP_COMMAND_REJECTED");return reply;}
 const quote=value=>'"'+String(value).replace(/[\\"]/g,"\\$&").replace(/[\r\n]/g,"")+'"';
 try{
  await receive(/^\* OK[^\r\n]*\r\n/);
  await command("LOGIN "+quote(process.env.LOOPIA_SMTP_USER)+" "+quote(process.env.LOOPIA_SMTP_PASSWORD));result.authenticated=true;
  await command("EXAMINE INBOX");
  for(let attempt=0;attempt<2;attempt++){
   const found=await command("UID SEARCH TEXT "+quote(fixture.tag));
   if(/\* SEARCH\s+\d/.test(found)){result.delivered=true;break;}
   if(attempt===0)await new Promise(resolve=>setTimeout(resolve,12000));
  }
  await command("LOGOUT");
 }catch(error){result.error=error.code||error.message;}
 finally{socket.destroy();await fs.writeFile("generated-artifacts/hu-critical-repair/private-mail-delivery.json",JSON.stringify(result,null,2));console.log(JSON.stringify(result));}
})().catch(error=>{console.error("Mailbox receipt check:",error.code||error.message);process.exitCode=1;});
