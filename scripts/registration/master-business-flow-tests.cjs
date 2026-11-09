"use strict";
// Disposable native-PHP fixture only. Does not connect to live accounts, SMTP or FTP.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),crypto=require("node:crypto"),path=require("node:path"),{execFileSync}=require("node:child_process");
const base="http://127.0.0.1:8766",fixture=path.resolve("generated-artifacts/common-basic-qa");
async function newOwner(label) {
  let cookie="",csrf="";
  const email=`registration-${label}-${crypto.randomBytes(4).toString("hex")}@example.invalid`,password="Synthetic-Company-2026";
  async function request(action,data) {
    const r=await fetch(base+"/php/email-registration-api.php?role=master&action="+action,{method:data?"POST":"GET",
      headers:{Cookie:cookie,...(data?{"Content-Type":"application/json",Origin:base,"X-CSRF-Token":csrf}:{})},...(data?{body:JSON.stringify(data)}:{})});
    if(r.headers.get("set-cookie"))cookie=r.headers.get("set-cookie").split(";")[0];
    const body=await r.json();if(body.csrfToken)csrf=body.csrfToken;assert.equal(r.status,200,JSON.stringify(body));return body;
  }
  await request("status");await request("start",{email,consent:true});
  const mails=await(await fetch(base+"/qa-mail")).json(),mail=mails.findLast(m=>m.recipient===email);
  const token=new URL(mail.body.match(/https:\/\/[^\s]+/)[0]).searchParams.get("email_start");
  await request("complete",{token,password,firstName:"Minta",lastName:"Tulajdonos",birthDate:"1990-05-12",residenceCountry:"HU",
    county:"Pest",city:"Érd",street:"Minta utca",houseNumber:"1",phone:"+36301234567",avatarId:"face-20"});
  const {account}=await request("status");
  return {email,password,account,get cookie(){return cookie;},async api(action,data,expected=200){
    const r=await fetch(base+"/php/master-onboarding.php?action="+action,{method:data?"POST":"GET",
      headers:{Cookie:cookie,...(data?{"Content-Type":"application/json",Origin:base}:{})},...(data?{body:JSON.stringify({...data,csrfToken:csrf})}:{})});
    const b=await r.json();if(b.csrfToken)csrf=b.csrfToken;assert.equal(r.status,expected,`${action}: ${JSON.stringify(b)}`);return b;
  },async upload(kind,expected=200){
    const data=new FormData();data.set("csrfToken",csrf);data.set("kind",kind);
    data.set("file",new Blob([execFileSync("php",["-r","$i=imagecreatetruecolor(2200,1200);imagefill($i,0,0,imagecolorallocate($i,40,110,70));imagepng($i);"])],{type:"image/png"}),"nagy-kep.png");
    const r=await fetch(base+"/php/master-onboarding.php?action=upload",{method:"POST",headers:{Cookie:cookie,Origin:base},body:data});
    const b=await r.json();assert.equal(r.status,expected,JSON.stringify(b));return b;
  }};
}
const business={recordVersion:1,companyName:"PRIVAT HIVATALOS Teszt Kft",taxNumber:"12345678-1-13",registryNumber:"13-09-000001",
  country:"HU",zip:"2030",city:"Érd",county:"Pest",street:"PRIVAT Szekhely",houseNumber:"14",officialPhone:"+36301111111",
  email:"private-official@example.invalid",contactName:"PRIVAT Kepviselo",billingSameAsRegistered:false,billingCountry:"HU",
  billingZip:"1111",billingCity:"Budapest",billingStreet:"PRIVAT Szamlazas",billingHouseNumber:"18",
  truthConfirmed:true,privacyAccepted:true,representationConfirmed:true,logoPublicConsent:false,phones:[]};
const terms={accepted:true,version:"2026-10-12"};
(async()=>{
  const owner=await newOwner("backend");let status=await owner.api("status");
  await owner.api("business",{business:{...business,registryNumber:""},terms,businessVersion:status.businessVersion},422);
  const saved=await owner.api("business",{business,terms,businessVersion:status.businessVersion});
  assert(saved.companyId);assert(saved.businessVersion);assert.equal(saved.business.contactEmail,business.email);
  assert(saved.business.billingAddress.includes("PRIVAT Szamlazas"));
  await owner.api("business",{business,terms,businessVersion:"stale"},409);
  status=await owner.api("status");assert.equal(status.businessVersion,saved.businessVersion);assert.equal(status.companyId,saved.companyId);
  assert.equal(status.application,null);
  const listing={country:"HU",displayName:"Nyilvános Villany Műhely",street:"Kozponti utca",houseNumber:"2",zip:"2030",city:"Érd",
    province:"Pest",shortBio:"Villanyszerelés és hibaelhárítás a vállalt területen.",longBio:"Helyszíni felmérés és javítás.",
    categorySlugs:["villanyszerelo"],subcategories:[],regionMode:"selected",regions:["Pest"],
    phoneContacts:[{number:"+36302222222",name:"Ügyfélszolgálat",viber:false,whatsapp:true}],phones:["+36302222222"],
    publicEmail:"public-service@example.invalid",publicEmailName:"Ajánlatkérés",messageEmail:"private-messages@example.invalid",
    visibility:{phone:true,email:true,viber:false,whatsapp:true,googleReviews:false},openingHours:[],
    sos:{enabled:true,allDay:true,visibility:{}},extras:{cardPayment:true,guarantee:true,freeSurvey:false},
    embeddedVideoUrl:"https://www.youtube.com/watch?v=abcdefghijk",consents:{sharing:true,publication:true,videoSocial:"no"},mediaIds:[]};
  const draft={version:1,formVersion:2,plan:"minimalista",business:saved.business,terms,video:{},listings:[listing]};
  await owner.api("draft",{draft:{...draft,business:{...draft.business,companyName:"Nem mentett ceg"}}},409);
  await owner.api("draft",{draft:{...draft,listings:[{...listing,mediaIds:["a".repeat(32)]}]}},422);
  await owner.api("draft",{draft});
  let media;
  for(let i=0;i<8;i++)media=(await owner.upload("photo")).media;
  await owner.upload("photo",422);
  media=(await owner.upload("storefront")).media;
  await owner.upload("storefront",422);
  listing.mediaIds=media.filter(x=>x.kind==="photo").map(x=>x.id);
  listing.storefrontMediaId=media.find(x=>x.kind==="storefront").id;
  const image=await fetch(base+media[0].url,{headers:{Cookie:owner.cookie}});
  const bytes=Buffer.from(await image.arrayBuffer());assert.equal(bytes.toString("ascii",0,4),"RIFF");
  const dimensions=JSON.parse(execFileSync("php",["-r","$p=tempnam(sys_get_temp_dir(),'img');file_put_contents($p,stream_get_contents(STDIN));echo json_encode(getimagesize($p));unlink($p);"],{input:bytes}).toString());
  assert(dimensions[0]<=1200&&dimensions[1]<=1200);
  await owner.api("submit",{draft:{...draft,listings:[{...listing,consents:{...listing.consents,publication:false}}]}},422);
  const duplicate={...listing,country:"AT",copiedFromCountry:"HU",translationConfirmed:false};
  await owner.api("submit",{draft:{...draft,plan:"profi",listings:[listing,duplicate]}},422);
  let submitted=await owner.api("submit",{draft});
  assert.equal(submitted.application.status,"pending");assert.equal(submitted.application.companyId,saved.companyId);
  assert(submitted.application.mediaSnapshot.some(x=>x.kind==="monogram"));
  assert.equal(submitted.mail.sent,1,"confirmation passed to fixture mail transport");
  await owner.api("submit",{draft},422);
  const publicId=crypto.createHash("sha256").update("public-master|HU:"+owner.account.id).digest("hex").slice(0,32);
  const php=`putenv('WORKER_ACCOUNT_PRIVATE_DATA_DIR=${fixture}/accounts');$_SERVER['HTTP_HOST']='www.szakmester.hu';$_SERVER['DOCUMENT_ROOT']='${fixture}/public';require '${fixture}/public/php/master-registration-core.php';require '${fixture}/public/php/public-member-registrations.php';require_once '${fixture}/public/php/profile-read-guard.php';$before=pmp_registered_masters('HU');foreach($before as $row)if($row['id']==='${publicId}')exit(4);registrationReview('HU:${owner.account.id}','grant',['tier'=>'minimalista','endsAt'=>'2027-12-31'],'fixture-owner');echo json_encode(pmp_registered_masters('HU'));`;
  const publicRows=JSON.parse(execFileSync("php",["-r",php],{maxBuffer:1024*1024}).toString());
  const published=publicRows.find(x=>x.id===publicId);assert(published);
  const publicJson=JSON.stringify(published);
  for(const secret of [business.companyName,business.email,business.contactName,business.street,business.billingStreet,listing.messageEmail])
    assert(!publicJson.includes(secret),"Private data leaked: "+secret);
  assert.equal(published.phoneContacts[0].name,"Ügyfélszolgálat");assert.equal(published.publicEmailName,"Ajánlatkérés");
  assert.equal(published.gallery.length,9);assert(published.imageUrl);assert(published.extras.cardPayment);
  const reloaded=await owner.api("status");assert.equal(reloaded.draft.listings[0].phoneContacts[0].name,"Ügyfélszolgálat");
  const browser=await newOwner("browser");
  await fs.writeFile(fixture+"/company-browser-login.json",JSON.stringify({email:browser.email,password:browser.password,role:"master"}));
  const second=await browser.api("status");assert.equal(second.companyId,null);assert.equal(second.draft?.business,undefined);
  const anon=await fetch(base+"/php/master-onboarding.php?action=business",{method:"POST",headers:{"Content-Type":"application/json",Origin:base},body:JSON.stringify({business})});
  assert.equal(anon.status,403);
  console.log("PASS private save/reload, company binding, optimistic conflicts, isolated owners/CSRF, own media, 8+1 limits, 1200px WebP, explicit publication, copy guard, pending approval, receipt mail, approved public projection and no private leakage.");
})().catch(e=>{console.error(e.stdout?.toString()||e);process.exitCode=1});
