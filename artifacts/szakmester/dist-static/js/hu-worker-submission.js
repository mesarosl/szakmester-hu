(() => {
  const panel=document.getElementById("registration-account"),form=document.getElementById("hu-worker-identity-form");
  if(!panel||!form)return;
  const status=document.getElementById("hu-worker-identity-status"),button=form.querySelector("button"),fields=form.querySelector("fieldset");
  const endpoint=new URL("php/hu-worker-identity.php",location.href);
  let loading=false,loaded=false,csrf="",saving=false;
  async function load(){
    if(panel.hidden||loading||loaded)return;
    loading=true;fields.disabled=true;
    try{
      const response=await fetch(endpoint,{credentials:"same-origin",cache:"no-store"}),data=await response.json();
      if(!response.ok)throw Error(data.error||"A névadatok nem érhetők el.");
      form.elements.namedItem("firstName").value=data.firstName;
      form.elements.namedItem("lastName").value=data.lastName;csrf=data.csrfToken;loaded=true;
      fields.disabled=false;status.textContent="";
    }catch(error){status.textContent=error.message;}
    finally{loading=false;}
  }
  new MutationObserver(()=>{if(panel.hidden){loaded=false;csrf="";form.reset();fields.disabled=true;}else load();})
    .observe(panel,{attributes:true,attributeFilter:["hidden"]});
  form.addEventListener("submit",async event=>{
    event.preventDefault();if(saving||!csrf||!form.reportValidity())return;
    const data={firstName:form.elements.namedItem("firstName").value.trim(),lastName:form.elements.namedItem("lastName").value.trim()};
    saving=true;fields.disabled=true;button.disabled=true;status.textContent="Mentés…";
    try{
      const response=await fetch(endpoint,{method:"POST",credentials:"same-origin",cache:"no-store",
        headers:{"Content-Type":"application/json","X-CSRF-Token":csrf},body:JSON.stringify(data)}),result=await response.json();
      if(!response.ok)throw Error(result.error||"A mentés nem sikerült.");
      status.textContent="A privát névadatokat elmentettük. Folytassa a munkakeresői hirdetés kitöltésével és beküldésével.";
    }catch(error){status.textContent=error.message;}
    finally{saving=false;fields.disabled=false;button.disabled=false;}
  });
  load();
})();
