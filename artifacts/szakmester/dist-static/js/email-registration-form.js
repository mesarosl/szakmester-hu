(() => {
  const root=document.querySelector("[data-email-registration]"),copy=document.getElementById("registration-copy").dataset;
  const form=document.getElementById("registration-form"),button=document.getElementById("registration-submit"),status=document.getElementById("registration-status"),toggle=document.getElementById("registration-mode");
  const query=new URLSearchParams(location.search),token=query.get("email_start");
  if(token){query.delete("email_start");history.replaceState(null,"",location.pathname+"?"+query);}
  let mode=token?"complete":query.get("mode")==="login"?"login":"start",csrf="",busy=false,enabled=false;
  const api=new URL("php/email-registration-api.php",location.href);
  api.searchParams.set("country",root.dataset.country);api.searchParams.set("role",root.dataset.role);
  if(query.get("script")==="cyr")api.searchParams.set("script","cyr");
  function render(){
    for(const [name,show] of [["email",mode!=="complete"],["username",mode==="complete"],["password",mode!=="start"],["confirm",mode==="complete"],["consent",mode==="start"]]){
      const label=document.getElementById(name+"-field");label.hidden=!show;
      label.querySelector("input").required=show;label.querySelector("input").disabled=!show;
    }
    const birth=document.getElementById("birth-field");
    if(birth){const show=mode==="complete"&&["master","worker"].includes(root.dataset.role);birth.hidden=!show;birth.querySelector("input").disabled=!show;birth.querySelector("input").required=show;document.getElementById("birth-privacy").hidden=!show;}
    form.elements.password.autocomplete=mode==="login"?"current-password":"new-password";
    button.textContent=mode==="complete"?copy.complete:mode==="login"?copy.login:copy.send;
    toggle.textContent=mode==="start"?copy.login:copy.new;
    button.disabled=busy||!csrf||(mode==="start"&&!enabled);
  }
  async function request(action,data,retried=false){
    const url=new URL(api);url.searchParams.set("action",action);
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),30000);
    let response,result;
    try{
      response=await fetch(url,{method:data?"POST":"GET",credentials:"same-origin",cache:"no-store",signal:controller.signal,
        headers:{Accept:"application/json",...(data?{"Content-Type":"application/json","X-CSRF-Token":csrf}:{})},...(data?{body:JSON.stringify(data)}:{})});
      if(!(response.headers.get("content-type")||"").includes("application/json"))throw Error(copy.error);
      result=await response.json();
    }catch(error){
      if(error.name==="AbortError")throw Error(root.dataset.country==="hu"?"A kapcsolat időtúllépés miatt megszakadt. Az adatai megmaradtak; próbálja újra.":copy.error);
      throw error;
    }finally{clearTimeout(timeout);}
    // The API rejects CSRF before sending mail or writing account data.
    // Refresh the current session token once; never retry an uncertain write.
    if(data&&response.status===403&&result.code==="CSRF"&&!retried){
      const state=await request("status");
      csrf=typeof state.csrfToken==="string"?state.csrfToken:"";
      if(csrf)return request(action,data,true);
    }
    if(!response.ok||result.ok!==true){
      const hu=root.dataset.country==="hu"?{
        CSRF:"A biztonságos kapcsolat nem állt helyre. Frissítse az oldalt, majd próbálja újra.",
        LIMIT:"Túl sok próbálkozás történt. Kérjük, várjon, mielőtt újra próbálkozik.",
        MAIL:"Az ellenőrző levelet most nem sikerült elküldeni. Kérjük, próbálja újra később.",
        MAIL_NOT_VERIFIED:"Az e-mail-küldő szolgáltatás jelenleg nem érhető el. Kérjük, próbálja újra később.",
        LOGIN:"Az e-mail-cím vagy a jelszó nem megfelelő.",
        INPUT:"Ellenőrizze a megadott adatokat. A felhasználónév 2–60 karakter, a jelszó legalább 12 karakter legyen."
      }:{};
      throw Error(result.code==="TOKEN"?copy.token:result.code==="BIRTH"?copy.birthError:result.code==="AVAILABILITY"?copy.availabilityError:hu[result.code]||copy.error);
    }
    return result;
  }
  async function refresh(){
    const data=await request("status");csrf=data.csrfToken||"";enabled=data.registrationEnabled===true;
    if(!enabled&&mode==="start")status.textContent=root.dataset.notOpen;
    const signed=!!data.account;
    form.hidden=signed;toggle.hidden=signed;document.getElementById("registration-account").hidden=!signed;
    document.getElementById("registration-identity").textContent=data.account?.email||"";
    window.dispatchEvent(new Event("advertiser-account-changed"));
    render();
  }
  toggle.onclick=()=>{mode=mode==="start"?"login":"start";form.reset();status.textContent="";render();};
  form.onsubmit=async event=>{
    event.preventDefault();if(busy)return;
    if(mode==="complete"&&form.elements.password.value!==form.elements.confirm.value){status.textContent=copy.mismatch;return;}
    const birthInput=document.querySelector("#birth-field input");
    if(mode==="complete"&&birthInput&&!birthInput.disabled){
      const raw=birthInput.value,date=raw?new Date(`${raw}T00:00:00Z`):null,today=new Date();
      let years=date&&!Number.isNaN(date.getTime())?today.getUTCFullYear()-date.getUTCFullYear():-1;
      if(date&&(today.getUTCMonth()<date.getUTCMonth()||(today.getUTCMonth()===date.getUTCMonth()&&today.getUTCDate()<date.getUTCDate())))years--;
      if(!date||date.toISOString().slice(0,10)!==raw||years<16||years>99){status.textContent=copy.birthError;birthInput.focus();return;}
    }
    busy=true;render();status.textContent="";
    try{
      const payload=mode==="start"?{email:form.elements.email.value,consent:form.elements.consent.checked}
        :mode==="complete"?{token,username:form.elements.username.value,password:form.elements.password.value,...(document.getElementById("birth-field")?{birthDate:form.elements.birthDate.value}:{})}
        :{email:form.elements.email.value,password:form.elements.password.value};
      await request(mode==="login"?"login":mode,payload);
      form.elements.password.value="";form.elements.confirm.value="";
      if(mode==="start")status.textContent=copy.sent;else await refresh();
    }catch(error){status.textContent=error.message;}finally{busy=false;render();}
  };
  document.getElementById("registration-logout").onclick=async()=>{
    if(busy)return;busy=true;
    try{await request("logout",{});mode="login";form.reset();await refresh();}
    catch(error){status.textContent=error.message;}finally{busy=false;render();}
  };
  refresh().catch(error=>{status.textContent=error.message;render();});
})();
