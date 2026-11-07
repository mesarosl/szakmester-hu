/* Connect the retained native worker form to the verified HU e-mail account. */
(() => {
  const nativeFetch=window.fetch.bind(window);
  const statusUrl=new URL("/php/email-registration-api.php?country=hu&role=worker&action=status",location.origin);
  async function session(){
    const response=await nativeFetch(statusUrl,{credentials:"same-origin",cache:"no-store"});
    const state=await response.json();
    if(!response.ok||!state.account||state.account.role!=="worker")throw Error("A munkamenet lejárt. Lépjen be a saját munkakeresői fiókjába, majd folytassa.");
    return state;
  }
  window.fetch=async(input,init)=>{
    const url=new URL(input instanceof Request?input.url:input,location.href);
    const method=(init?.method||(input instanceof Request?input.method:"GET")).toUpperCase();
    if(url.origin===location.origin&&url.pathname==="/php/submit.php"&&url.searchParams.get("type")==="register-worker"&&method==="POST"){
      const state=await session();
      const headers=new Headers(init?.headers||(input instanceof Request?input.headers:undefined));
      headers.set("X-CSRF-Token",state.csrfToken);
      return nativeFetch(input,{...init,headers,credentials:"same-origin",cache:"no-store"});
    }
    return nativeFetch(input,init);
  };
  const form=document.getElementById("worker-registration");if(!form)return;
  session().then(state=>{
    for(const key of ["firstName","lastName","email"]){
      const field=form.elements.namedItem(key);
      if(field&&typeof state.account[key]==="string"){field.value=state.account[key];field.readOnly=true;}
    }
  }).catch(error=>{
    const message=document.getElementById("worker-form-message");
    if(message){message.hidden=false;message.textContent=error.message;}
  });
})();
