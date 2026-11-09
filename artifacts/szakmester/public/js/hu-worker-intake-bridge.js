/* Connect the retained native worker form to the verified HU e-mail account. */
(() => {
  const nativeFetch=window.fetch.bind(window);
  const statusUrl=new URL("/php/account-activity.php",location.origin);
  async function session(){
    const response=await nativeFetch(statusUrl,{credentials:"same-origin",cache:"no-store"});
    const state=await response.json();
    if(!response.ok||!state.account)throw Error("A munkamenet lejárt. Lépjen be a saját fiókjába, majd folytassa.");
    return state;
  }
  window.fetch=async(input,init)=>{
    const url=new URL(input instanceof Request?input.url:input,location.href);
    const method=(init?.method||(input instanceof Request?input.method:"GET")).toUpperCase();
    if(url.origin===location.origin&&url.pathname==="/php/submit.php"&&url.searchParams.get("type")==="register-worker"&&method==="POST"){
      const state=await session();
      const headers=new Headers(init?.headers||(input instanceof Request?input.headers:undefined));
      headers.set("X-CSRF-Token",state.csrfToken);
      const payload=JSON.parse(init?.body||"{}");
      payload.onBehalf=form.elements.namedItem("onBehalf")?.checked===true;
      payload.subjectConsent=form.elements.namedItem("subjectConsent")?.checked===true;
      payload.clientListingId=listingId;
      payload.visibilityMode=payload.displayName?"named":"anonymous";
      payload.careerChange=false;
      payload.iconId=form.elements.namedItem("publicProfileIcon").value;
      const birthDate=form.elements.namedItem("birthDate").value;
      const born=new Date(birthDate+"T00:00:00Z"),today=new Date();
      payload.age=today.getUTCFullYear()-born.getUTCFullYear()-(today.getUTCMonth()<born.getUTCMonth()||(today.getUTCMonth()===born.getUTCMonth()&&today.getUTCDate()<born.getUTCDate())?1:0);
      payload.advertiserDetails??={version:1,publicName:payload.displayName||"",birthDate,timezone:"",availability:[],languages:[],contacts:[]};
      payload.advertiserDetails.birthDate=birthDate;
      const response=await nativeFetch("/php/account-worker-submit.php",{...init,body:JSON.stringify(payload),headers,credentials:"same-origin",cache:"no-store"});
      // Retries share the key, but the next successfully started ad must not
      // replace the previous friend's application from this same open form.
      if(response.ok){try{if((await response.clone().json()).ok)listingId=crypto.randomUUID().replaceAll("-","");}catch{}}
      return response;
    }
    return nativeFetch(input,init);
  };
  const form=document.getElementById("worker-registration");if(!form)return;
  let listingId=crypto.randomUUID().replaceAll("-","");
  session().then(state=>{
    const back=document.createElement("a");back.href="/registration.php?role="+encodeURIComponent(state.account.role);back.textContent="Vissza a saját hirdetéseimhez";
    const intro=document.querySelector(".register-intro");intro?.append(back);
    for(const key of ["firstName","lastName","email","phone"]){
      const field=form.elements.namedItem(key);
      if(field&&typeof state.account[key]==="string"){field.value=state.account[key];field.defaultValue=state.account[key];field.readOnly=true;}
    }
    const onBehalf=form.elements.namedItem("onBehalf"),consent=form.elements.namedItem("subjectConsent");
    const update=()=>{
      if(consent){consent.required=onBehalf.checked;consent.closest("label").hidden=!onBehalf.checked;if(!onBehalf.checked)consent.checked=false;}
      for(const key of ["firstName","lastName"]){
        const field=form.elements.namedItem(key);field.readOnly=!onBehalf.checked;
        field.value=onBehalf.checked?"":state.account[key]||"";
      }
    };
    onBehalf?.addEventListener("change",update);if(onBehalf)update();
    form.addEventListener("reset",()=>setTimeout(update,0));
  }).catch(error=>{
    const message=document.getElementById("worker-form-message");
    if(message){message.hidden=false;message.textContent=error.message;}
  });
})();
