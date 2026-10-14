"use strict";
const fs=require("node:fs");
const assert=require("node:assert/strict");
async function main(){
  const target=await(await fetch("http://127.0.0.1:9229/json/new?about:blank",{method:"PUT"})).json();
  const socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(resolve=>socket.addEventListener("open",resolve,{once:true}));
  let next=0;const pending=new Map();
  socket.addEventListener("message",event=>{
    const message=JSON.parse(event.data),handler=pending.get(message.id);
    if(!handler)return;pending.delete(message.id);
    message.error?handler.reject(Error(message.error.message)):handler.resolve(message.result);
  });
  const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++next;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
  try{
    await call("Runtime.evaluate",{expression:'Object.defineProperty(document,"currentScript",{value:{src:"https://www.szakmester.hu/js/master-onboarding-form-v1.js"}})'});
    const source=fs.readFileSync("artifacts/szakmester/public/js/master-onboarding-form-v1.js","utf8");
    const loaded=await call("Runtime.evaluate",{expression:source});
    if(loaded.exceptionDetails)throw Error(loaded.exceptionDetails.exception?.description||"Script failed");
    const name=source.match(/customElements.define\("([^"]+)"/)[1];
    const result=await call("Runtime.evaluate",{awaitPromise:true,returnByValue:true,expression:`(async()=>{
      const Component=customElements.get(${JSON.stringify(name)}),element=new Component();
      element.state.ready=true;element.state.preview=true;element.state.step=1;
      element.state.account={verified:true,email:"private-login@example.invalid"};
      element.state.draft.plan="profi";element.state.campaign={giftAvailable:true};
      Object.assign(element.state.draft.business,{companyName:"Privát vállalkozás",address:"Belső utca 1",registeredAddress:"Belső utca 1",billingAddress:"Belső utca 1",zip:"1111",city:"Budapest",taxNumber:"12345678-1-12",officialPhone:"+36123456789"});
      element.state.draft.business.billingEmail="private-billing@example.invalid";
      element.state.draft.business.phones=["+36123456789"];
      element.state.draft.terms.accepted=true;element.state.draft.video.comments="disable";
      Object.assign(element.state.draft.listings[0],{displayName:"Nyilvános hirdetés",street:"Nyilvános utca",houseNumber:"2",zip:"1111",city:"Budapest",phones:["+36201234567"]});
      element.state.draft.advertiserDetails.contacts=[{country:"HU",email:"ad-public@example.invalid",consent:true}];
      // The external contact editor is not connected: this test never creates/saves a live account.
      element.advertiserDetailsPanel=document.createElement("section");
      let listingValidationCalls=0;
      element.validateListings=()=>{listingValidationCalls++;return "";};
      const submit=async()=>element.handleSubmit({target:element.querySelector("form[data-sm-form]"),preventDefault(){}});
      const steps=[],headings=[];let privatePanelHidden=false,adPanelVisible=false;
      for(let i=0;i<5;i++){
        element.render();steps.push(element.state.step);headings.push(element.stepTitle());
        if(element.state.step===1)privatePanelHidden=element.advertiserDetailsPanel.hidden;
        if(element.state.step===2)adPanelVisible=!element.advertiserDetailsPanel.hidden;
        if(i<4){const previous=element.state.step;await submit();if(element.state.step===previous)throw Error("Step blocked: "+previous+" "+element.state.error+" "+[...element.querySelectorAll(":invalid")].map(input=>input.dataset.model||input.name||input.tagName).join(","));}
      }
      const editPlan=element.querySelector('[data-action="edit-step"][data-step="4"]');
      const editMedia=element.querySelector('[data-action="edit-step"][data-step="3"]');
      const reviewLinks=Boolean(editPlan&&editMedia);
      await element.handleClick({target:editPlan});
      const planEditCorrect=element.state.step===4&&element.stepContent().includes('data-action="select-plan"');
      element.state.step=2;element.render();element.validateListings=()=>"Kategóriaellenőrzési próba";
      await submit();const listingGuardCorrect=element.state.step===2&&element.state.error==="Kategóriaellenőrzési próba";
      element.state.step=1;element.state.draft.business.phones=[""];element.render();
      await submit();const publicContactCannotReplacePrivate=element.state.step===1&&element.state.error.includes("privát vállalkozási");
      const draft=element.buildDraftPayload();
      return {steps,headings,privatePanelHidden,adPanelVisible,listingValidationCalls,reviewLinks,planEditCorrect,listingGuardCorrect,publicContactCannotReplacePrivate,
        billingEmail:draft.business.billingEmail,adEmail:draft.advertiserDetails.contacts[0].email,
        adPhone:draft.listings[0].phones[0],countryCount:draft.listings.length,
        noLiveWrites:element.state.preview===true};
    })()`});
    if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||"Browser fixture failed");
    const data=result.result.value;
    assert.deepEqual(data.steps,[1,2,3,4,5]);
    for(const key of ["privatePanelHidden","adPanelVisible","reviewLinks","planEditCorrect","listingGuardCorrect","publicContactCannotReplacePrivate","noLiveWrites"])assert.equal(data[key],true,key);
    assert.equal(data.listingValidationCalls,1);
    assert.equal(data.billingEmail,"private-billing@example.invalid");
    assert.equal(data.adEmail,"ad-public@example.invalid");
    assert.equal(data.adPhone,"+36201234567");
    assert.equal(data.countryCount,1);
    console.log("PASS private business → advertisement → media → package → review");
    console.log("PASS public contacts only in advertisement step; private and public emails/phones stay separate");
    console.log("PASS listing validation, package/media edit links and state retention; no live writes");
  }finally{
    await call("Page.close");socket.close();
  }
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
