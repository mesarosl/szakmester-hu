"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process");
const {parseHTML}=require("../node_modules/linkedom");
const {document,window}=parseHTML("<html><head></head><body></body></html>");
const location={href:"https://www.szakmester.hu/",pathname:"/",origin:"https://www.szakmester.hu",hostname:"www.szakmester.hu",hash:"",search:""};
window.location=location;
Object.defineProperty(document,"currentScript",{value:{src:location.origin+"/js/master-onboarding-form-v1.js"}});
let calls=[];
const apiFetch=async url=>{calls.push(String(url));const r=await fetch(new URL(url,location.href));assert(r.ok,"Public catalogue HTTP success");return r;};
const ctx=vm.createContext({window,document,location,HTMLElement:window.HTMLElement,customElements:window.customElements,
 URL,console,setTimeout,clearTimeout,requestAnimationFrame:()=>{},fetch:apiFetch});
vm.runInContext(fs.readFileSync("artifacts/szakmester/public/js/master-onboarding-form-v1.js","utf8"),ctx);
const Component=window.customElements.get("szakmester-registration-form");
const make=()=>{const c=new Component();c.setAttribute("base","/");c.state.preview=true;c.state.ready=true;c.state.account={verified:true};c.render=()=>{};return c;};
const element=make();
const change=async(data,checked=true)=>{const input=document.createElement("input");Object.assign(input.dataset,data);input.checked=checked;await element.handleChange({target:input});};
async function waitForChildren(el,slug){
 for(let i=0;i<150;i++){if(el.state.subcategories[slug]?.status==="ready")return;await new Promise(r=>setTimeout(r,100));}
 throw Error("Subcategory request failed: "+slug);
}
(async()=>{
 await element.loadCategories();
 const electrical=element.state.categories.find(x=>/villanyszerelő/i.test(x.name));
 assert(electrical,"Actual live electrical category exists");
 const second=element.state.categories.find(x=>x.slug!==electrical.slug&&x.group!==electrical.group);
 assert(second,"Another main category group is available");
 element.state.draft.plan="profi";
 await change({categoryCountry:"HU",categorySlug:electrical.slug});
 await change({categoryCountry:"HU",categorySlug:second.slug});
 await waitForChildren(element,electrical.slug);await waitForChildren(element,second.slug);
 const children=element.state.subcategories[electrical.slug].items;
 const intercom=children.find(x=>/kaputelefon/i.test(x.name)),work=children.find(x=>!/kaputelefon/i.test(x.name));
 assert(intercom&&work,"Live catalogue contains optional intercom and other electrical tasks");
 assert.equal(element.listing.subcategories.length,0,"Category does not select all children");
 element.innerHTML=element.renderCategoryList(element.listing);
 await change({subcategoryCountry:"HU",subcategoryParent:electrical.slug,subcategorySlug:work.slug});
 assert.equal(element.listing.subcategories.length,1);
 assert(!element.listing.subcategories.some(x=>x.slug===intercom.slug));
 assert.equal(element.querySelector("[data-selected-subcategories-total]").textContent,"1");
 assert(element.renderReview().includes(work.name),"Review names chosen task");
 assert(!element.renderReview().includes(intercom.name),"Unselected intercom not advertised");
 const payload=element.buildDraftPayload();
 const php=`
 define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
 // This fixture has no uploads; the media bootstrap is intentionally isolated.
 function imageUploadNameMasterMedia(array &$state,string $directory):void{}
 $_SERVER['HTTP_HOST']='www.szakmester.hu';
 require 'artifacts/szakmester/public/php/master-onboarding-core.php';
 $draft=masterOnboardingValidateDraft(json_decode(stream_get_contents(STDIN),true,512,JSON_THROW_ON_ERROR));
 $root=sys_get_temp_dir().'/specialty-save-'.bin2hex(random_bytes(8));mkdir($root,0700);
 putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR='.$root);$id=str_repeat('a',32);
 try{
  masterOnboardingWithDraft($id,static function(array &$state)use($draft):array{$state['draft']=$draft;return [true,true];});
  $saved=masterOnboardingWithDraft($id,static fn(array &$state):array=>[$state['draft'],false]);
  echo json_encode($saved,JSON_THROW_ON_ERROR);
 }finally{foreach(glob($root.'/master-onboarding-'.$id.'/*')as$f)unlink($f);rmdir($root.'/master-onboarding-'.$id);rmdir($root);}
 `;
 const saved=JSON.parse(execFileSync("php",["-r",php],{input:JSON.stringify(payload),encoding:"utf8"}));
 assert.deepEqual(saved.listings[0].categorySlugs,Array.from(element.listing.categorySlugs));
 assert.deepEqual(saved.listings[0].subcategories,[{parentSlug:electrical.slug,slug:work.slug}]);
 const restored=make();restored.mergeDraft(saved);await restored.loadCategories();
 await waitForChildren(restored,electrical.slug);
 restored.innerHTML=restored.renderCategoryList(restored.listing);
 assert(restored.querySelector(`[data-subcategory-slug="${work.slug}"]`).hasAttribute("checked"));
 assert(!restored.querySelector(`[data-subcategory-slug="${intercom.slug}"]`).hasAttribute("checked"));
 assert.equal(restored.listing.categorySlugs.length,2);
 if(process.argv.includes("--visual-fixture")){
  const css=fs.readFileSync("artifacts/szakmester/public/css/master-onboarding-form-v1.css","utf8");
  fs.writeFileSync("artifacts/szakmester/public/__registration-specialty-check.html",
   `<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Regisztráció – alkategória-ellenőrzés</title><style>${css}\nbody{margin:0;padding:24px;background:#f7f6f0}szakmester-registration-form{display:block;max-width:1120px;margin:auto}</style><body><szakmester-registration-form><h1>Szakmák és vállalt alkategóriák</h1><p>Izolált ellenőrzőnézet valódi katalógussal; nincs fiók és nincs beküldés.</p>${restored.renderCategoryList(restored.listing)}</szakmester-registration-form></body></html>`);
 }
 console.log("PASS real multi-group selection, optional intercom, named review, private PHP save/reload and restored subcategory choices.");
 for(const [tier,limit]of Object.entries({minimalista:3,profi:6,maximalista:12})){
  element.state.draft.plan=tier;element.listing.categorySlugs=[];element.listing.subcategories=[];
  element.loadSubcategories=async()=>{};element.onError=message=>{element.state.error=message;};
  for(const category of element.state.categories.slice(0,limit+1))await change({categoryCountry:"HU",categorySlug:category.slug});
  assert.equal(element.listing.categorySlugs.length,limit,tier+" category quota");
 }
 console.log("PASS all three package quotas: 3 / 6 / 12 categories.");
})().catch(error=>{console.error(error);process.exitCode=1;});
