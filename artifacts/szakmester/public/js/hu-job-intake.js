/* Native HU intake; no payment, publication or notification is inferred from submission. */
(() => {
  const form=document.getElementById("hu-job-form"); if(!form)return;
  const status=document.getElementById("job-status"),button=form.querySelector("button[type=submit]");
  let sending=false,submitted=false;
  const category=form.elements.namedItem("category"),child=form.elements.namedItem("subcategory"),childBox=document.getElementById("hu-job-subcategories"),categoryStatus=document.getElementById("hu-job-category-status");
  let categoryRequest;
  category.addEventListener("change",async()=>{
    categoryRequest?.abort();categoryRequest=new AbortController();
    child.replaceChildren();childBox.hidden=true;categoryStatus.textContent="";
    if(!category.value)return;
    const selected=category.value;
    try{
      const response=await fetch(new URL("php/subcategories.php?parent="+encodeURIComponent(selected),location.href),{cache:"no-store",signal:categoryRequest.signal});
      const rows=await response.json();if(!response.ok||!Array.isArray(rows))throw Error("A pontos munkatípusok nem tölthetők be.");
      if(category.value!==selected)return;
      for(const row of rows){if(typeof row.slug!=="string"||typeof row.name!=="string")continue;const option=document.createElement("option");option.value=row.slug;option.textContent=row.name;child.append(option);}
      childBox.hidden=child.options.length===0;
    }catch(error){if(error.name!=="AbortError")categoryStatus.textContent=error.message;}
  });
  const values=()=>Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,typeof v==="string"?v.trim():v]));
  form.addEventListener("input",()=>{if(submitted){submitted=false;button.disabled=false;status.textContent="Az adatok módosultak; új kérelmet küldhet."; }});
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(sending||submitted||!form.reportValidity())return;
    const data=values();data.consent=form.elements.namedItem("consent").checked;
    data.nationalVisibility=form.elements.namedItem("nationalVisibility").checked;
    data.subcategories=[...child.selectedOptions].map(option=>({parentSlug:category.value,slug:option.value}));delete data.subcategory;
    sending=true;button.disabled=true;status.textContent="Beküldés folyamatban…";
    const controls=[...form.elements].filter(e=>e!==button),prior=controls.map(e=>e.disabled);controls.forEach(e=>e.disabled=true);
    try{
      const response=await fetch(new URL("php/submit.php?type=job",location.href),{method:"POST",credentials:"same-origin",
        headers:{"Content-Type":"application/json","X-CSRF-Token":form.dataset.csrf},body:JSON.stringify(data)});
      const result=await response.json();
      if(!response.ok||result.ok===false||result.error)throw Error(result.error||"A beküldés nem sikerült; a beírt adatok megmaradtak.");
      submitted=true;status.textContent="A munkahirdetést elmentettük ellenőrzésre. Még nem nyilvános. A megadott adatok megmaradtak.";
    }catch(error){status.textContent=error.message;}
    finally{controls.forEach((e,i)=>e.disabled=prior[i]);sending=false;button.disabled=submitted;}
  });
})();
