const {parseHTML}=require("../node_modules/linkedom");
const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const source=fs.readFileSync(__dirname+"/community-forms.js","utf8");
function fixture({path="/szakmester/",hash="",lang="hu",host="preview.test",base="/szakmester/",body='<div data-community-suggestions></div>',fail=false}={}){
  const {window,document}=parseHTML(`<html lang="${lang}"><head></head><body>${body}</body></html>`);
  // Linkedom exposes select.value as getter-only; browsers support both.
  Object.defineProperty(window.HTMLSelectElement.prototype,"value",{configurable:true,
    get(){return this.querySelector("option[selected]")?.value||this.querySelector("option")?.value||"";},
    set(value){for(const option of this.querySelectorAll("option")){if(option.value===value)option.setAttribute("selected","");else option.removeAttribute("selected");}}});
  const script=document.createElement("script");script.src=`https://${host}${base}js/community-forms.js`;document.head.appendChild(script);
  Object.defineProperty(document,"currentScript",{value:script});
  const calls=[];
  const location={pathname:path,hash,hostname:host,origin:"https://"+host,href:"https://"+host+path+hash};
  vm.runInNewContext(source,{window,document,location,URL,setTimeout:fn=>fn(),MutationObserver:class{observe(){}},
    fetch:async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});return {ok:!fail,json:async()=>fail?{error:"Mentés sikertelen"}:{message:"Megkaptuk.",id:"test-id"}};}});
  for(const element of document.querySelectorAll("*"))element.focus=()=>{};
  for(const element of document.querySelectorAll("input,textarea")){element.checkValidity=()=>true;element.focus=()=>{};}
  for(const form of document.querySelectorAll("form"))form.reset=()=>{for(const field of form.querySelectorAll("input,textarea")){field.value="";field.checked=false;}};
  return {document,window,calls};
}
(async()=>{
  const hu=fixture();
  assert.equal(hu.document.querySelectorAll("form").length,3);
  assert.equal(hu.document.querySelectorAll(".community-card img").length,3);
  assert.equal(hu.document.querySelectorAll(".community-card--master").length,1);
  assert.equal(hu.document.querySelectorAll(".community-card--category").length,1);
  assert(hu.document.querySelector(".community-card--worker").textContent.includes("Magyarországon és minden olyan országban"));
  assert.equal(hu.document.querySelector('input[type="email"]').hasAttribute("required"),true);
  assert.equal(hu.document.querySelectorAll(".community-card__visual-tag").length,0);
  assert(hu.document.querySelector(".community-card--worker img").src.endsWith("szakmester-allaskeresok-kozossege.webp"));
  const form=hu.document.querySelector("form");
  form.querySelector('[name="name"]').value="Meghívott Mester";
  form.querySelector('[name="email"]').value="mester@example.invalid";
  form.querySelector('[name="company"]').value="Teszt cég";
  form.querySelector('[name="consent"]').checked=true;
  form.dispatchEvent(new hu.window.Event("submit",{cancelable:true}));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(hu.calls.length,1);
  assert.equal(hu.calls[0].body.company,"Teszt cég");
  assert.equal(hu.calls[0].body.market,"hu");
  assert.equal(hu.calls[0].url,"https://preview.test/szakmester/php/community-suggestions.php");
  assert.equal(form.querySelector('[name="company"]').value,"");
  const worker=hu.document.querySelector('form[data-kind="worker"]');
  assert(worker&&!worker.querySelector('[name="company"]'),"Worker recommendation asks for personal contact, not a company");
  worker.querySelector('[name="name"]').value="Teszt Álláskereső";
  worker.querySelector('[name="email"]').value="allas@example.invalid";
  worker.querySelector('[name="phone"]').value="+36 30 123 4567";
  worker.querySelector('[name="channel"]').value="whatsapp";
  worker.querySelector('[name="consent"]').checked=true;
  worker.dispatchEvent(new hu.window.Event("submit",{cancelable:true}));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(hu.calls[1].body.kind,"worker");
  assert.equal(hu.calls[1].body.name,"Teszt Álláskereső");
  assert.equal(worker.querySelector('[name="name"]').value,"");
  assert.equal(worker.querySelector("button").textContent,"Meghívó küldése e-mailben");
  assert.equal(hu.calls[1].body.channel,"whatsapp");
  assert(worker.querySelector('[data-invitation-share] a').href.startsWith("https://wa.me/36301234567?text="));
  assert(decodeURIComponent(worker.querySelector('[data-invitation-share] a').getAttribute("href")).includes("Teszt Álláskereső"));
  assert(decodeURIComponent(worker.querySelector('[data-invitation-share] a').getAttribute("href")).includes("/regisztracio/munkas"));
  const empty=fixture();
  for(const f of empty.document.querySelectorAll("form")){
    f.dispatchEvent(new empty.window.Event("submit",{cancelable:true}));
    assert(f.querySelector(".community-form__status").textContent);
  }
  assert.equal(empty.calls.length,0);
  const failed=fixture({fail:true}),failedForm=failed.document.querySelector("form");
  failedForm.querySelector('[name="name"]').value="Megőrzendő név";
  failedForm.querySelector('[name="email"]').value="hiba@example.invalid";
  failedForm.querySelector('[name="consent"]').checked=true;
  failedForm.dispatchEvent(new failed.window.Event("submit",{cancelable:true}));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(failedForm.querySelector(".community-form__status").textContent,"Mentés sikertelen");
  assert.equal(failedForm.querySelector('[name="name"]').value,"Megőrzendő név");
  assert.equal(failedForm.querySelector("button").disabled,false);
  const de=fixture({path:"/fachmeister/de",base:"/fachmeister/",lang:"de",body:'<div data-package-section><h2>Pakete</h2></div>'});
  assert.equal(de.document.querySelector('input[type="email"]').hasAttribute("required"),false);
  assert.equal(de.document.querySelectorAll("form").length,2);
  assert(!de.document.querySelector(".community-card--worker"),"No unrequested sister-site changes");
  assert.equal(de.document.querySelector("[data-community-suggestions]").dataset.communityReady,"de:de");
  const other=fixture({hash:"#/tippek",body:'<div data-package-section><h2>Csomagok</h2></div>'});
  assert.equal(other.document.querySelectorAll("form").length,0);
  const legacy=fixture({path:"/arjegyzek",base:"/",body:'<section aria-labelledby="recommend-heading"><h3 id="recommend-heading">Ismer egy jó mestert?</h3><form></form></section>'});
  assert.equal(legacy.document.querySelectorAll("form").length,2,"Expand existing section on pricing page too");
  assert.equal(legacy.document.querySelector("section").hasAttribute("aria-labelledby"),false);
  const prelaunch=fixture({path:"/",base:"/",host:"www.masterbun.ro",lang:"ro",body:"<h1>În curând</h1>"});
  assert.equal(prelaunch.document.querySelectorAll("form").length,0);
  const nl=fixture({path:"/",base:"/",host:"www.werkbijons.eu",lang:"nl"});
  assert.equal(nl.document.querySelector("[data-community-suggestions]").dataset.communityReady,"nl:nl");
  const viber=fixture(),vf=viber.document.querySelector('form[data-kind="worker"]');
  vf.querySelector('[name="name"]').value="Viber Címzett";
  vf.querySelector('[name="email"]').value="viber@example.invalid";
  vf.querySelector('[name="phone"]').value="06 30 123 4567";
  vf.querySelector('[name="consent"]').checked=true;
  vf.dispatchEvent(new viber.window.Event("submit",{cancelable:true}));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(viber.calls.length,0,"Phone requires a messaging channel");
  vf.querySelector('[name="channel"]').value="viber";
  vf.dispatchEvent(new viber.window.Event("submit",{cancelable:true}));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(vf.querySelector('[data-invitation-share] a').getAttribute("href"),"viber://chat?number=%2B36301234567");
  assert(vf.querySelector('[data-invitation-share] textarea').value.includes("Viber Címzett"));
  console.log("Passed: HU required recipient name/email, WhatsApp recipient/text, Viber copy/chat, channel validation, distinct worker image, category preservation, failure retains input, unchanged foreign optional fields.");
})().catch(error=>{console.error(error);process.exitCode=1;});