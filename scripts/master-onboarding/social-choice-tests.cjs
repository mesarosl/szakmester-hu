"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process");
const {parseHTML}=require("../node_modules/linkedom");
const {document,window}=parseHTML("<html><body></body></html>");
const location={href:"https://www.szakmester.hu/",origin:"https://www.szakmester.hu",hostname:"www.szakmester.hu",pathname:"/",hash:"",search:""};
window.location=location;
Object.defineProperty(document,"currentScript",{value:{src:location.origin+"/js/master-onboarding-form-v1.js"}});
vm.runInContext(fs.readFileSync("artifacts/szakmester/public/js/master-onboarding-form-v1.js","utf8"),vm.createContext({
 window,document,location,HTMLElement:window.HTMLElement,customElements:window.customElements,URL,console,setTimeout,clearTimeout,requestAnimationFrame:()=>{},fetch:()=>{throw Error("No live requests");}
}));
const Component=window.customElements.get("szakmester-registration-form");
const form=new Component();
form.state.draft.plan="minimalista";
const listing=form.state.draft.listings[0];
listing.socials.twitter="https://x.com/fixture";
listing.socialPreviewPlatform="twitter";
const imageId="0123456789abcdef0123456789abcdef";
form.state.media=[{id:imageId,kind:"photo",name:"Saját közösségi képernyőkép"}];
listing.socialPreviewMediaId=imageId;
form.innerHTML=form.socialFields(listing);
assert(!form.querySelector('[data-model$=".socials.twitter"]').disabled,"X is a base-package choice");
assert(form.querySelector('[data-model$=".socialPreviewPlatform"] option[value=twitter][selected]'));
assert(form.querySelector('[data-model$=".socialPreviewMediaId"] option[selected]'));
assert(form.querySelector('[data-model$=".socials.facebook"]').disabled,"Existing one-profile package cap stays intact");
assert(!form.hasCategoryLimitConflict("minimalista"),"A sole X profile must not block Minimalista");
const payload=form.buildDraftPayload();
assert.equal(payload.listings[0].socialPreviewPlatform,"twitter");
assert.equal(payload.listings[0].socialPreviewMediaId,imageId);
const php=`
define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
$_SERVER['HTTP_HOST']='www.szakmester.hu';
require 'artifacts/szakmester/public/php/master-onboarding-core.php';
require_once 'artifacts/szakmester/public/php/hu-ad-profile-core.php';
$draft=masterOnboardingValidateDraft(json_decode(stream_get_contents(STDIN),true,512,JSON_THROW_ON_ERROR));
masterFormValidate($draft,false);
masterPublicProfileMediaCheck($draft,[['id'=>'0123456789abcdef0123456789abcdef','kind'=>'photo']]);
$forged=$draft;$forged['listings'][0]['socialPreviewMediaId']='ffffffffffffffff';
try {masterFormValidate($forged,false);throw new RuntimeException('Foreign image accepted');}
catch(InvalidArgumentException $expected){}
try {masterPublicProfileMediaCheck($draft,[]);throw new RuntimeException('Unowned media accepted');}
catch(InvalidArgumentException $expected){}
$saved=json_decode(json_encode($draft,JSON_THROW_ON_ERROR),true,512,JSON_THROW_ON_ERROR);
$listing=masterFormPublicListing($saved['listings'][0]);
$safe=huAdEnrich(['id'=>'master:fixture','kind'=>'master','aliases'=>[],'category'=>'','categorySlug'=>'','description'=>'','subcategories'=>[]],$listing,[]);
if(($safe['socialPreviewPlatform']??'')!=='twitter')throw new RuntimeException('Public choice lost');
echo json_encode($saved,JSON_THROW_ON_ERROR);
`;
const saved=JSON.parse(execFileSync("php",["-r",php],{input:JSON.stringify(payload),encoding:"utf8"}));
assert.equal(saved.listings[0].socialPreviewPlatform,"twitter");
assert.equal(saved.listings[0].socials.twitter,"https://x.com/fixture");
assert.equal(saved.listings[0].socialPreviewMediaId,imageId);
console.log("PASS owner-selected still, basic X choice, photo ownership checks, unchanged package cap and real PHP preference/media roundtrip");
