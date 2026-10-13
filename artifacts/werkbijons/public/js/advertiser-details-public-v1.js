(() => {
  const host=document.querySelector("[data-advertiser-details-public]");
  if(!host)return;
  const status=host.querySelector("[role=status]");
  const target=document.createElement("div");host.append(target);
  const url=new URL("php/advertiser-details-public.php",document.baseURI);
  const query=new URLSearchParams(location.search);
  for(const key of ["country","id","script","market"])if(query.has(key))url.searchParams.set(key,query.get(key));
  fetch(url,{credentials:"omit",cache:"no-store",headers:{Accept:"application/json"}})
    .then(async response=>{
      if(!response.ok||!(response.headers.get("Content-Type")||"").includes("application/json"))throw Error();
      const data=await response.json();if(data.ok!==true)throw Error();
      status.textContent=data.name;
      await window.AdvertiserDetails.renderPublic(target,data.details,host.dataset.locale);
    }).catch(()=>{status.textContent=host.dataset.unavailable;});
})();
