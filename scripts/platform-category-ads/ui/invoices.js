(() => {
 "use strict";
 const config=window.PlatformAdsAdmin||{},field=id=>document.getElementById(id);
 const upload=field("paa-invoice-upload");if(!upload)return;
 const message=field("paa-invoice-status");
 const selected=()=>field("paa-record-id")?.value||document.querySelector("[data-selected-record-id]")?.dataset.selectedRecordId||window.PlatformAdsInvoiceSelection?.id;
 async function act(operation){
  const current=window.PlatformAdsInvoiceSelection;if(!current?.id||!current.revision)throw Error("Előbb válassz ki egy hirdetést.");
  const url=new URL(config.endpoint,location.href);url.searchParams.set("action","platform-save");url.searchParams.set("country",current.country);
  const data={id:current.id,country:current.country,revision:current.revision,invoiceOperation:operation};
  if(operation==="upload"){
   const file=field("paa-invoice-file").files[0];if(!file||file.size>1048576)throw Error("Válassz legfeljebb 1 MB-os PDF-számlát.");
   const bytes=new Uint8Array(await file.arrayBuffer());let text="";for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
   data.pdf=btoa(text);data.customerEmail=field("paa-invoice-email").value.trim();
  }
  const r=await fetch(url,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-CSRF-Token":config.csrf||""},body:JSON.stringify(data)});
  const result=await r.json();if(!r.ok||!result.ok)throw Error(result.error||"A számlaművelet nem sikerült.");
  if(operation==="download"){
   const binary=atob(result.pdf),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));const link=document.createElement("a");
   link.href=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));link.download=result.filename;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  current.invoice=result.invoice;
  message.textContent=operation==="send"?"Az SMTP átvette a számlát a megrendelőnek és a tulajdonosi másolatot. Ez nem kézbesítési igazolás.":operation==="upload"?"A számla biztonságosan feltöltve.":"A számla letöltve.";
 }
 for(const[button,operation]of[[upload,"upload"],[field("paa-invoice-download"),"download"],[field("paa-invoice-send"),"send"]]){
  button?.addEventListener("click",async()=>{const buttons=[upload,field("paa-invoice-download"),field("paa-invoice-send")];buttons.forEach(b=>b.disabled=true);message.textContent="Számlaművelet folyamatban…";try{await act(operation);}catch(e){message.textContent=e.message;}finally{buttons.forEach(b=>b.disabled=false);}});
 }
 document.addEventListener("platform-ad-selected",event=>{
  const row=event.detail;window.PlatformAdsInvoiceSelection=row;
  field("paa-invoice-email").value=row.invoice?.customerEmail||row.email||"";
  field("paa-invoice-file").value="";
  message.textContent=row.invoice?.status==="accepted"?"Korábban SMTP által átvett számla.":row.invoice?.status==="ready"?"Számla feltöltve; letölthető vagy elküldhető.":row.invoice?.status==="uncertain"?"A korábbi küldés bizonytalan; újraküldés helyett ellenőrzés szükséges.":"Még nincs feltöltött számla.";
 });
})();
