"use strict";
const tls=require("node:tls");
async function open(){
 const socket=tls.connect({host:process.env.LOOPIA_SMTP_HOST||"mailcluster.loopia.se",port:993,rejectUnauthorized:true});
 let buffer="",sequence=0,waiter;
 socket.setTimeout(20000,()=>socket.destroy(Error("IMAP_TIMEOUT")));
 const failure=new Promise((_,reject)=>socket.once("error",reject));failure.catch(()=>{});
 socket.on("data",data=>{buffer+=data.toString("utf8");if(waiter&&waiter.pattern.test(buffer)){const w=waiter;waiter=null;const text=buffer;buffer="";w.resolve(text);}});
 function receive(pattern){if(pattern.test(buffer)){const text=buffer;buffer="";return Promise.resolve(text);}return Promise.race([new Promise(resolve=>{waiter={pattern,resolve};}),failure]);}
 async function command(text){const id="R"+String(++sequence).padStart(3,"0");socket.write(id+" "+text+"\r\n");const reply=await receive(new RegExp("(?:^|\\r\\n)"+id+" (?:OK|NO|BAD)[^\\r\\n]*\\r\\n"));if(!new RegExp("(?:^|\\r\\n)"+id+" OK").test(reply))throw Error("IMAP_COMMAND_REJECTED");return reply;}
 const quote=value=>'"'+String(value).replace(/[\\"]/g,"\\$&").replace(/[\r\n]/g,"")+'"';
 try{
  await receive(/^\* OK[^\r\n]*\r\n/);
  await command("LOGIN "+quote(process.env.LOOPIA_SMTP_USER)+" "+quote(process.env.LOOPIA_SMTP_PASSWORD));
  const inbox=await command("EXAMINE INBOX"),firstUid=Number(inbox.match(/UIDNEXT (\d+)/)?.[1]);
  if(!firstUid)throw Error("IMAP_UIDNEXT_MISSING");
  return{firstUid,command,quote,close:()=>socket.destroy()};
 }catch(error){socket.destroy();throw error;}
}
module.exports={open};
