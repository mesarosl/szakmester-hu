"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync("artifacts/szakmester/public/js/email-registration-form.js","utf8");
assert.equal(source,fs.readFileSync("scripts/email-registration/form.js","utf8"),"Release source stays in sync");
const start=source.indexOf("  async function request("),end=source.indexOf("  async function refresh()",start);
assert(start>=0&&end>start);
async function run(sequence,expectedError){
  const calls=[],timers=new Map();let nextTimer=0;
  const context={URL,AbortController,root:{dataset:{country:"hu"}},copy:{error:"Általános hiba"},
    api:new URL("https://www.szakmester.hu/php/email-registration-api.php?country=hu&role=master"),csrf:"old-session",
    setTimeout(fn){const id=++nextTimer;timers.set(id,fn);return id;},clearTimeout(id){timers.delete(id);},
    fetch:async(url,options)=>{
      calls.push({action:url.searchParams.get("action"),...options});
      const next=sequence.shift();assert(next,"No unbounded retries");
      if(next.timeout){[...timers.values()].at(-1)();const error=new Error("timeout");error.name="AbortError";throw error;}
      return{status:next.status,ok:next.status===200,headers:{get:()=>next.html?"text/html":"application/json"},json:async()=>next.body};
    }};
  vm.createContext(context);
  vm.runInContext(source.slice(start,end)+"\nglobalThis.send=request;",context);
  const payload={email:"private@example.invalid",consent:true};
  if(expectedError)await assert.rejects(context.send("start",payload),expectedError);
  else assert.equal((await context.send("start",payload)).ok,true);
  assert.equal(timers.size,0,"Timeout timers cleaned");
  assert.deepEqual(payload,{email:"private@example.invalid",consent:true},"Entered data preserved");
  return calls;
}
(async()=>{
  const calls=await run([{status:403,body:{ok:false,code:"CSRF"}},{status:200,body:{ok:true,csrfToken:"current-session"}},{status:200,body:{ok:true}}]);
  assert.deepEqual(calls.map(c=>c.action),["start","status","start"]);
  assert.equal(calls[0].headers["X-CSRF-Token"],"old-session");
  assert.equal(calls[2].headers["X-CSRF-Token"],"current-session");
  assert.equal(calls[0].body,calls[2].body);
  assert.equal((await run([{status:403,body:{ok:false,code:"CSRF"}},{status:200,body:{ok:true,csrfToken:"current"}},{status:403,body:{ok:false,code:"CSRF"}}],/biztonságos kapcsolat/)).length,3);
  assert.equal((await run([{status:503,body:{ok:false,code:"MAIL"}}],/levelet/)).length,1,"Mail failures never resent automatically");
  assert.equal((await run([{status:429,body:{ok:false,code:"LIMIT"}}],/Túl sok/)).length,1,"Rate limits preserved");
  assert.equal((await run([{status:200,html:true}],/Általános/)).length,1,"HTML fallback fails explicitly");
  await run([{timeout:true}],/időtúllépés/);
  console.log("PASS bounded CSRF recovery, unchanged payload, no unsafe mail/write retry, rate-limit/HTML errors, timeout cleanup, synchronized release source.");
})().catch(error=>{console.error(error);process.exitCode=1;});
