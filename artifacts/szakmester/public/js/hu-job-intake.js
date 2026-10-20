/* Native HU intake; no payment, publication or notification is inferred from submission. */
(() => {
  const form=document.getElementById("hu-job-form"); if(!form)return;
  const status=document.getElementById("job-status"),button=form.querySelector("button[type=submit]");
  let sending=false,submitted=false;
  let settlements=[],images=[],uploading=false;
  const base=new URL("../",document.currentScript.src),api=path=>new URL(path,base);
  const county=form.elements.namedItem("county"),city=form.elements.namedItem("city");
  const area=document.querySelector("[data-job-area-preview]");
  const countyChanged=()=>{
    const keep=city.value;city.replaceChildren(new Option("Válasszon települést",""));
    settlements.filter(p=>p.county===county.value).forEach(p=>city.add(new Option(p.city,p.city)));
    if([...city.options].some(o=>o.value===keep))city.value=keep;
    window.HuJobArea?.render(area,{county:county.value,city:city.value});
  };
  county.addEventListener("change",countyChanged);
  city.addEventListener("change",()=>window.HuJobArea?.render(area,{county:county.value,city:city.value}));
  fetch(api("php/hu-job-board.php?settlements=1"),{credentials:"same-origin",cache:"no-store"}).then(async r=>{
    const d=await r.json();if(!r.ok||!Array.isArray(d.settlements))throw Error(d.error||"A települések nem tölthetők be.");
    settlements=d.settlements;county.replaceChildren(new Option("Válasszon vármegyét",""));
    [...new Set(settlements.map(p=>p.county))].sort((a,b)=>a.localeCompare(b,"hu")).forEach(c=>county.add(new Option(c,c)));
    const query=new URLSearchParams(location.search);
    const initialCounty=query.get("county")||form.dataset.defaultCounty||"",initialCity=query.get("city")||(!query.get("county")?form.dataset.defaultCity:"")||"";
    if([...county.options].some(o=>o.value===initialCounty))county.value=initialCounty;
    countyChanged();
    if([...city.options].some(o=>o.value===initialCity))city.value=initialCity;
    if(query.get("category")&&[...category.options].some(o=>o.value===query.get("category")))category.value=query.get("category");
    city.dispatchEvent(new Event("change"));category.dispatchEvent(new Event("change"));
  }).catch(e=>{status.textContent=e.message;county.replaceChildren(new Option("Nem tölthető be – frissítse az oldalt",""));});
  document.getElementById("hu-job-device-location").onclick=()=>{
    const out=document.getElementById("hu-job-device-status");
    if(!navigator.geolocation){out.textContent="Az eszköz helyzete nem érhető el. Válassza ki a munka települését.";return;}
    out.textContent="Helyengedély kérése…";
    navigator.geolocation.getCurrentPosition(()=>{
      out.textContent="Az eszköz helyzete elérhető. A pontos koordinátát nem küldjük el és nem tároljuk. A munka tényleges vármegyéjét és települését válassza ki fent.";
    },()=>{out.textContent="Nem adott helyengedélyt, vagy a hely nem érhető el. A település kézzel továbbra is kiválasztható.";},{enableHighAccuracy:false,timeout:8000,maximumAge:300000});
  };
  const fileInput=document.getElementById("hu-job-images"),imageStatus=document.getElementById("hu-job-image-status");
  function showImages(){
    const box=document.getElementById("hu-job-image-previews");box.replaceChildren();
    images.forEach((url,index)=>{
      const figure=document.createElement("figure"),image=document.createElement("img"),remove=document.createElement("button");
      image.src=new URL(url.replace(/^\//,""),base);image.alt="Munkakép "+(index+1);
      remove.type="button";remove.textContent="Kép eltávolítása";remove.onclick=()=>{images.splice(index,1);showImages();};
      figure.append(image,remove);box.append(figure);
    });
  }
  fileInput.addEventListener("change",async()=>{
    const files=[...fileInput.files];fileInput.value="";
    if(uploading||sending)return;
    if(files.length+images.length>5){imageStatus.textContent="Legfeljebb öt képet válasszon.";return;}
    if(files.some(f=>f.size>8388608||!["image/jpeg","image/png","image/webp"].includes(f.type))){imageStatus.textContent="JPEG, PNG vagy WebP kép választható, legfeljebb 8 MB méretben.";return;}
    uploading=true;button.disabled=true;fileInput.disabled=true;
    try{
      for(const file of files){
        imageStatus.textContent="Képfeltöltés és méretezés folyamatban…";
        const body=new FormData();body.append("image",file);
        const r=await fetch(api("php/hu-job-media.php"),{method:"POST",credentials:"same-origin",headers:{"X-CSRF-Token":form.dataset.csrf},body});
        const result=await r.json();if(!r.ok||typeof result.url!=="string")throw Error(result.error||"A képfeltöltés nem sikerült.");
        images.push(result.url);showImages();
      }
      imageStatus.textContent=images.length+" / 5 kép feltöltve. A képek a hirdetés hozzáférési szabályait követik.";
    }catch(e){imageStatus.textContent=e.message+" A többi adat megmaradt.";}
    finally{uploading=false;button.disabled=submitted;fileInput.disabled=false;}
  });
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
    if(sending||submitted||uploading||!form.reportValidity())return;
    const data=values();data.consent=form.elements.namedItem("consent").checked;
    data.nationalVisibility=form.elements.namedItem("nationalVisibility").checked;
    data.priorityHours=Number(form.elements.namedItem("priorityHours").value);
    data.allowMessages=form.elements.namedItem("allowMessages").checked;
    data.intermediaryConsent=form.elements.namedItem("intermediaryConsent").checked;
    data.publicContacts=[...form.querySelectorAll('input[name="publicContacts"]:checked')].map(e=>e.value);
    data.images=images.slice();data.budgetHuf=data.budgetHuf===""?null:Number(data.budgetHuf);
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
