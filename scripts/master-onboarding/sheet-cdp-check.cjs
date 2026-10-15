"use strict";
// Focused regression checks on the disposable fixture; never target production.
const assert=require("node:assert/strict");
(async()=>{
  const tab=await(await fetch("http://127.0.0.1:9231/json/new?about:blank",{method:"PUT"})).json();
  const socket=new WebSocket(tab.webSocketDebuggerUrl),waiting=new Map();let sequence=0;
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=event=>{const data=JSON.parse(event.data);if(waiting.has(data.id)){waiting.get(data.id)(data);waiting.delete(data.id);}};
  const call=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++sequence;const timer=setTimeout(()=>reject(Error("CDP timeout: "+method)),15000);
    waiting.set(id,data=>{clearTimeout(timer);data.error?reject(Error(data.error.message)):resolve(data.result);});
    socket.send(JSON.stringify({id,method,params}));
  });
  const evaluate=async expression=>{
    const response=await call("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true});
    if(response.exceptionDetails)throw Error(response.exceptionDetails.text+": "+response.exceptionDetails.exception?.description);
    return response.result.value;
  };
  await call("Page.enable");
  await call("Page.navigate",{url:"http://127.0.0.1:8766/"});
  await new Promise(resolve=>setTimeout(resolve,1500));
  const step=await evaluate(`(async()=>{
    const status=await(await fetch('/php/master-onboarding.php?action=status')).json();
    const login=await(await fetch('/php/master-onboarding.php?action=login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'sheet_master',password:'Sheet-QA-password-2026!',csrfToken:status.csrfToken})})).json();
    const el=document.querySelector('szakmester-registration-form');
    if(!login.account)throw new Error('Fixture login failed');
    await el.loadStatus();
    el.state.step=2;el.render();
    await new Promise(resolve=>setTimeout(resolve,150));
    const hiddenBirth=el.advertiserDetailsPanel.querySelector('[data-profile-field="birthDate"]');
    const before=el.state.step;
    el.querySelector('form[data-sm-form]').requestSubmit();
    await new Promise(resolve=>setTimeout(resolve,250));
    return {before,after:el.state.step,birthDisabled:hiddenBirth?.disabled,birthRequired:hiddenBirth?.required};
  })()`);
  assert.equal(step.before,2);assert.equal(step.after,3,JSON.stringify(step));assert.equal(step.birthRequired,false);
  console.log("PASS one package submit reaches public listing step; hidden birth date does not block company form");
  await call("Page.navigate",{url:"http://127.0.0.1:8766/admin-review?mr-id=HU%3Aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"});
  await new Promise(resolve=>setTimeout(resolve,1200));
  const toolbar=await evaluate(`(()=>{
    const button=document.querySelector('[data-mr-advertiser]'),dialog=document.querySelector('[data-mr-preview]');
    button.scrollIntoView({block:'center'});
    const rect=button.getBoundingClientRect();
    const hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
    const reachable=hit===button||button.contains(hit);
    button.click();
    return {reachable,position:getComputedStyle(dialog).position,open:dialog.open,focused:document.activeElement.name};
  })()`);
  assert.equal(toolbar.reachable,true,JSON.stringify(toolbar));assert.equal(toolbar.open,false);
  assert.equal(toolbar.focused,"draft[business][companyName]",JSON.stringify(toolbar));
  console.log("PASS inline ad preview cannot cover toolbar; Hirdető opens private company editor");
  socket.close();
})().catch(error=>{console.error(error.message);process.exitCode=1;});
