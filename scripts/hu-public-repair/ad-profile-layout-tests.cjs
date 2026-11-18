"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {parseHTML}=require("../node_modules/linkedom");
const {window}=parseHTML('<html><head><base href="https://www.szakmester.hu/"></head><body></body></html>');
const document=window.document;
vm.runInNewContext(fs.readFileSync("artifacts/szakmester/public/js/ad-profile-layout-v2.js","utf8"),{window,document,URL,console});
const layout=window.HuAdvertiserProfile;
const record={id:"master:fixture",kind:"master",name:"Fixture business",socialPreviewPlatform:"tiktok",socialPreviewImageUrl:"https://example.test/tiktok-still.webp",imageType:"logo",imageUrl:"https://example.test/logo.webp",
    publicAddress:"1234 Példaváros, Minta utca 2.",zip:"1234",city:"Példaváros",phone:"+3612345678",viber:"+3612345678",whatsapp:"+3612345678",email:"fixture@example.test",website:"https://example.test",
    firstPublishedAt:"2026-10-01T12:00:00Z",approvedAt:"2026-10-01T12:00:00Z",verification:{approved:true},favoriteCount:2,
    messenger:"https://m.me/fixture",phones:["+3612345678","+3622345678"],
    phoneContacts:[{number:"+3612345678",name:"Fixture contact",whatsapp:true,viber:true},{number:"+3622345678",name:"Other contact",whatsapp:true,viber:false}],
    websiteScreenshotUrl:"https://example.test/screenshot.webp",socials:{linkedin:"https://linkedin.com/company/example",
      facebook:"https://facebook.com/fixture",instagram:"https://instagram.com/fixture",
      tiktok:"https://www.tiktok.com/@fixture",twitter:"https://x.com/fixture",youtube:"https://youtube.com/@fixture"},
    videos:{enabled:true,urls:["https://www.youtube.com/watch?v=fixture"]},
    teamPartners:[{name:"Accepted fixture",logoUrl:"https://example.test/team.webp",profileUrl:"https://example.test/partner",accepted:true,isPublic:true}]};
const card=document.createElement("article");
card.innerHTML='<div class="sm-card-header"><img class="sm-card-avatar" src="https://example.test/logo.webp"><div class="sm-card-identity"><h3>Fixture business</h3></div></div><div class="hu-master-card__copy"><span class="hu-master-card__badge">Jóváhagyott szakember</span><span class="hu-master-card__meta">Példaváros</span><span class="hu-master-card__public-preview"><span>Telefon: +3612345678</span><span>E-mail: fixture@example.test</span><span>Weboldal: https://example.test</span></span></div><a href="/keep-action">Megnyitás</a>';
layout.decorateCard(card,record);
const stableContact=card.querySelector(".hu-ad-profile-v2-card-contacts");
layout.decorateCard(card,record);
assert.equal(card.querySelector(".hu-ad-profile-v2-card-contacts"),stableContact,"unchanged observer rescans must not mutate card DOM");
assert.equal(card.querySelectorAll("[data-hu-ad-profile-v2-card-details]").length,1);
assert(card.textContent.includes(record.publicAddress));assert(card.querySelector('a[href="tel:+3612345678"]'));assert(card.querySelector('a[href="/keep-action"]'));
assert.equal(card.querySelector("[data-hu-ad-profile-v2-card-details]").parentElement,card.querySelector(".sm-card-identity"));
assert.equal(card.querySelectorAll(".hu-ad-profile-v2-address").length,1);
assert.equal(card.querySelectorAll(".hu-master-card__copy > .hu-master-card__meta").length,0);
assert.equal(card.querySelectorAll(".hu-master-card__public-preview").length,0,"remove duplicate expanded contacts, not their functionality");
assert(card.querySelector('a[href="viber://chat?number=%2B3612345678"] svg'));
assert(card.querySelector('a[href="https://wa.me/3612345678"] svg'));
assert.equal(card.querySelector(".hu-ad-profile-v2-contact-icon--viber").textContent,"Viber");
assert.equal(card.querySelector(".hu-ad-profile-v2-contact-icon--whatsapp").textContent,"WhatsApp");
assert.equal(card.querySelector(".hu-ad-profile-v2-card-contacts").parentElement,card.querySelector(".sm-card-header"));
assert.equal(card.querySelector(".hu-ad-profile-v2-contact-icon--phone").getAttribute("aria-label"),"Telefonhívás: +3612345678");
assert.equal(card.querySelector(".hu-ad-profile-v2-phone-number").textContent,"+3612345678");
assert(card.querySelector('a[href="mailto:fixture@example.test"]'));
const dialog=document.createElement("dialog");
dialog.innerHTML='<div class="hu-ad-detail"><div class="hu-ad-detail__content"><div class="hu-premium-left"><section><h3>Nyitvatartás</h3><p class="hu-premium-open-status">NYITVA</p><table class="hu-premium-hours"><tbody><tr><th>Hétfő</th><td>8–16</td></tr></tbody></table></section><section><h3>Kapcsolat</h3><a href="tel:+3612345678">Telefon</a></section><section><h3>Szakmák és kategóriák</h3><p>Kőműves</p></section></div><div class="hu-premium-right"><section><h3>Referenciamunkák</h3><button id="gallery-button">Kép</button></section><section><h3>Bemutatkozás</h3><p>Fixture description</p></section><section><h3>Helyszín és Google-adatok</h3><button id="map-button">Térkép betöltése</button></section><section><h3>Üzenet a mesternek</h3><form><input name="name"><button id="inquiry-button">Küldés</button></form></section></div></div></div>';
let navigated=null;
window.HuPublicRepair={getMasterNavigation:()=>({previous:null,next:{id:"master:next"}}),openMaster:row=>{navigated=row.id;}};
let clicks=0;dialog.querySelector("#inquiry-button").addEventListener("click",()=>clicks++);
layout.decorateDialog(dialog,record,new AbortController().signal);
layout.decorateDialog(dialog,record,new AbortController().signal);
assert.equal(dialog.querySelectorAll("form").length,1);dialog.querySelector("#inquiry-button").click();assert.equal(clicks,1);
assert(dialog.querySelector("#map-button"));assert(dialog.querySelector("#gallery-button"));
for(const href of ["https://m.me/fixture","https://facebook.com/fixture","https://instagram.com/fixture","https://www.tiktok.com/@fixture","https://x.com/fixture","https://youtube.com/@fixture","tel:+3622345678"])
  assert(dialog.querySelector(`a[href="${href}"]`),"complete Profi public contact/profile: "+href);
assert.equal(dialog.querySelectorAll(".hu-ad-profile-v2-full-contacts").length,1);
for (const kind of ["phone","whatsapp","viber","messenger","email","website"]) {
  const contact=dialog.querySelector(`.hu-ad-profile-v2-full-contacts .hu-ad-profile-v2-contact-icon--${kind}`);
  assert(contact?.querySelector("svg path"),"Large contact icon missing: "+kind);
  assert(contact.querySelector(".hu-ad-profile-v2-phone-number")?.textContent,"Public contact value missing: "+kind);
}
const fullPhone=dialog.querySelector(".hu-ad-profile-v2-full-contacts a[href^='tel:']");
const fullWhatsApp=dialog.querySelector(".hu-ad-profile-v2-full-contacts .hu-ad-profile-v2-contact-icon--whatsapp");
fullPhone.dispatchEvent(new window.Event("click"));
assert.equal(dialog.querySelector(".hu-ad-profile-v2-contact-recipient").textContent,"Kit keres? Fixture contact");
assert.equal(dialog.querySelector(".hu-ad-profile-v2-contact-recipient").hidden,false);
assert.equal(fullPhone.getAttribute("href"),"tel:+3612345678","Real call must be retained");
assert(fullPhone.classList.contains("hu-contact-selected"));
assert(fullPhone.classList.contains("hu-contact-tap"));
fullWhatsApp.dispatchEvent(new window.Event("click"));
assert.equal(dialog.querySelector(".hu-ad-profile-v2-contact-recipient").textContent,"Kit keres? Fixture contact");
for (const row of dialog.querySelectorAll(".hu-ad-profile-v2-full-contact")) {
  assert(row.querySelector(":scope > strong"),"Each contact has an aligned label");
  assert(row.querySelector(":scope > .hu-ad-profile-v2-contact-values"),"Each contact has an aligned values column");
}
const websiteContact = dialog.querySelector(".hu-ad-profile-v2-full-contact-link.hu-ad-profile-v2-contact-icon--website");
assert(!websiteContact.title.includes("Kit keres?"),"A website has no contact recipient");
assert(!websiteContact.getAttribute("aria-label").includes("Kit keres?"));
websiteContact.dispatchEvent(new window.Event("click"));
assert.equal(dialog.querySelector(".hu-ad-profile-v2-contact-recipient").hidden,true,"Website click clears an earlier recipient");
assert.equal(dialog.querySelector(".hu-ad-profile-v2-contact-recipient").textContent,"");
fullWhatsApp.dispatchEvent(new window.Event("click"));
assert(fullWhatsApp.classList.contains("hu-contact-selected"));
assert(!fullPhone.classList.contains("hu-contact-selected"));
assert.equal(dialog.querySelectorAll(".hu-ad-profile-v2-company-lead").length,1);
assert.equal(dialog.querySelector(".hu-ad-profile-v2-company-name").textContent,record.name);
assert.equal(dialog.querySelector(".hu-ad-profile-v2-company-address").textContent,record.publicAddress);
assert.equal(dialog.querySelector(".hu-premium-open-status").getAttribute("role"),"status");
assert.equal(dialog.querySelectorAll(".hu-ad-profile-v2-website-shot").length,1);
assert.equal(dialog.querySelectorAll(".hu-ad-profile-v2-seal").length,1);
assert(dialog.querySelector(".hu-ad-profile-v2-seal").textContent.includes("ELLENŐRZÖTT HIRDETÉS"));
assert(dialog.querySelector(".hu-ad-profile-v2-website-shot a").getAttribute("target")==="_blank");
assert.equal(dialog.querySelectorAll(".hu-ad-profile-v2-website-still-link img").length,1);
assert.equal(dialog.querySelector(".hu-ad-profile-v2-website-still-link").getAttribute("target"),"_blank");
assert(dialog.querySelector(".hu-ad-profile-v2-website-still-link").getAttribute("rel").includes("noopener"));
assert.equal(dialog.querySelector(".hu-ad-profile-v2-website-shot iframe"),null);
layout.decorateDialog(dialog,{...record,websiteScreenshotUrl:""},new AbortController().signal);
assert(dialog.querySelector(".hu-ad-profile-v2-website-shot a[href='https://example.test/']") ||
  dialog.querySelector(".hu-ad-profile-v2-website-shot a[href='https://example.test']"));
assert(!dialog.querySelector(".hu-ad-profile-v2-website-shot").textContent.includes("nem tett közzé"));
layout.decorateDialog(dialog,{...record,verification:{approved:false}},new AbortController().signal);
assert.equal(dialog.querySelector(".hu-ad-profile-v2-seal"),null);
layout.decorateDialog(dialog,record,new AbortController().signal);
assert(dialog.textContent.includes("Accepted fixture"));assert(dialog.querySelector("svg"));
assert(dialog.textContent.includes("2 mentés"));assert(dialog.querySelector('a[href^="https://www.youtube.com/"]'));
const titles=[...dialog.querySelector(".hu-ad-profile-v2-flow").children].map(e=>e.querySelector("h3")?.textContent||"");
assert(!dialog.querySelector('[data-profile-area="gallery"] h3'));
assert(dialog.querySelector('[data-profile-area="gallery"] #gallery-button'));
assert(titles.indexOf("Közösségi oldalak és videók")<titles.indexOf("Nyitvatartás"));
assert(dialog.querySelector(".hu-ad-profile-v2-navigation-previous").disabled);
dialog.querySelector(".hu-ad-profile-v2-navigation-next").dispatchEvent(new window.Event("click"));
assert.equal(navigated,"master:next");
assert.equal(dialog.querySelector('[data-profile-area="socials"] [data-social-platform="Messenger"] .hu-ad-social-profile__name').textContent,"fixture");
for (const platform of ["Messenger","Facebook","Instagram","LinkedIn","TikTok","X","YouTube"]) {
  const row=dialog.querySelector(`[data-profile-area="socials"] [data-social-platform="${platform}"]`);
  assert(row?.querySelector("svg path"),"A recognizable SVG icon is present: "+platform);
  assert.equal(row.tagName,"A","Available public profiles are clickable: "+platform);
}
assert.equal(dialog.querySelector('[data-social-platform="TikTok"] .hu-ad-social-profile__name').textContent,"@fixture");
assert(!dialog.querySelector('[data-profile-area="socials"]').textContent.includes("tiktok.com"),"Show the profile name, not a full URL");
const socialSection=dialog.querySelector('[data-profile-area="socials"]');
const oldRow=document.createElement("div");oldRow.className="hu-ad-detail__contact-row";
oldRow.innerHTML='<span class="hu-ad-detail__contact-label">Facebook</span><div><a href="https://facebook.com/fixture">Facebook</a></div>';
socialSection.append(oldRow);
layout.decorateDialog(dialog,record,new AbortController().signal);
assert.equal(dialog.querySelectorAll('[data-profile-area="socials"] .hu-ad-detail__contact-row').length,0,"No orphan legacy platform labels");
for (const anchor of dialog.querySelectorAll('[data-profile-area="socials"] a[href]')) {
  assert.equal(anchor.getAttribute("target"),"_blank","Social links must preserve the original page");
  assert(anchor.getAttribute("rel").includes("noopener"));
}
const preview=dialog.querySelector('[data-profile-area="socialPreview"]');
assert(preview,"Social preview must be placed next to the social links");
assert.equal(preview.querySelectorAll("img").length,1,"Exactly one owner-selected still");
assert.equal(preview.querySelectorAll("select,button,iframe,h3,p").length,0,"Picture only: no viewer picker, loading buttons, embed or headings");
assert.equal(preview.querySelector("img").getAttribute("src"),record.socialPreviewImageUrl);
assert.equal(preview.querySelector("a").getAttribute("href"),"https://www.tiktok.com/@fixture");
assert.equal(preview.querySelector("a").getAttribute("target"),"_blank");
assert.equal(titles[0],"Kapcsolat","public contacts must be visible at the beginning, not after the entire profile");
assert.equal(dialog.dataset.huAdProfileLayout,"document");
assert(dialog.querySelector(".hu-ad-profile-v2-hours-bar table"));
assert.equal(dialog.querySelector(".hu-ad-profile-v2-week abbr").getAttribute("title"),"Hétfő");
assert(titles.indexOf("Bemutatkozás")<titles.indexOf("Szakmák és kategóriák"));
assert(titles.indexOf("Helyszín és Google-adatok")<titles.indexOf("Bemutatkozás"));
assert(titles.indexOf("Helyszín és Google-adatok")<titles.indexOf("Üzenet a mesternek"));
assert.equal(dialog.querySelector(".hu-ad-profile-v2-flow").dataset.layout,"company-gallery");
for (const [area, title] of Object.entries({contacts:"Kapcsolat",hours:"Nyitvatartás",map:"Helyszín és Google-adatok",description:"Bemutatkozás"}))
  assert.equal(dialog.querySelector(`[data-profile-area="${area}"] h3`).textContent,title);
layout.decorateDialog(dialog,{...record,isTest:true,verification:{approved:true},videos:{enabled:false,urls:[]},teamPartners:[]},new AbortController().signal);
assert.equal([...dialog.querySelectorAll("svg")].filter(svg=>!svg.closest(".hu-ad-share-options,.hu-ad-profile-v2-full-contacts,.hu-ad-social-profile")).length,0);
assert.equal(dialog.querySelectorAll('a[href*="youtube.com"]').length,0);
assert.equal(dialog.querySelectorAll(".hu-ad-share-options").length,1);
assert.equal(dialog.querySelectorAll(".hu-ad-share-options a svg").length,4);
const sharing=layout.shareLinks("https://www.szakmester.hu/hirdetes.php?type=master&id=a%26b","Árvíztűrő & mester");
assert.equal(sharing.querySelectorAll("a").length,4);
for(const prefix of ["https://wa.me/","viber://forward?","mailto:?","fb-messenger://share/"])
  assert([...sharing.querySelectorAll("a")].some(a=>a.getAttribute("href").startsWith(prefix)));
const message=new URL(sharing.querySelector('a[href^="https://wa.me/"]').getAttribute("href")).searchParams.get("text");
assert(message.includes("Árvíztűrő & mester"));
assert(message.includes("id=a%26b"));
assert.equal(layout.shareLinks("javascript:alert(1)","bad"),null);
const disabledYouTube=dialog.querySelector('[data-social-platform="YouTube"]');
assert.equal(disabledYouTube.tagName,"SPAN");
assert.equal(disabledYouTube.getAttribute("aria-disabled"),"true");
assert(!disabledYouTube.hasAttribute("href"),"Disabled video profiles never expose a link");
assert(dialog.textContent.includes("Nincs közzétett, elfogadott brigádpartner."));
layout.decorateDialog(dialog,{...record,socialPreviewPlatform:"facebook"},new AbortController().signal);
assert.equal(dialog.querySelector('[data-profile-area="socialPreview"] a').getAttribute("href"),record.socials.facebook);
assert.equal(dialog.querySelectorAll('[data-profile-area="socialPreview"] img').length,1);
layout.decorateDialog(dialog,{...record,socialPreviewImageUrl:""},new AbortController().signal);
assert.equal(dialog.querySelector('[data-profile-area="socialPreview"]'),null,"No invented screenshot when none was approved");
layout.decorateDialog(dialog,{...record,phoneContacts:record.phoneContacts.map(person=>({...person,name:"  "}))},new AbortController().signal);
assert.equal(dialog.querySelector('.hu-ad-profile-v2-full-contact-link[href="tel:+3612345678"] .hu-ad-profile-v2-phone-number').textContent,record.phone);
for (const anchor of dialog.querySelectorAll(".hu-ad-profile-v2-full-contact-link")) {
  assert(!anchor.title.includes("Kit keres?"),"No company-name fallback when optional recipient is blank");
  anchor.dispatchEvent(new window.Event("click"));
  assert.equal(dialog.querySelector(".hu-ad-profile-v2-contact-recipient").hidden,true);
  assert.equal(dialog.querySelector(".hu-ad-profile-v2-contact-recipient").textContent,"");
}
const formSource=fs.readFileSync("artifacts/szakmester/public/js/master-onboarding-form-v1.js","utf8");
assert(formSource.includes('Kit keressenek? Név vagy cégnév (opcionális)'));
assert(formSource.includes('Ha üresen hagyja, nem jelenik meg név vagy felirat.'));
const updated = {...record, category:"Vízszerelő",categories:[{name:"Vízszerelő"},{name:"Épületgépészet"}],
  subcategories:[{name:"Csaptelep javítása"},"Karbantartás"]};
layout.decorateCard(card,updated);
assert(card.classList.contains("hu-ad-card-compact-details"));
assert(card.querySelector(".hu-ad-card-subcategories").textContent.includes("Csaptelep javítása"));
assert(card.querySelector(".hu-ad-card-subcategories").textContent.includes("Karbantartás"));
assert.equal(card.querySelector(".hu-ad-card-town").textContent,record.city);
assert(card.querySelector(".hu-ad-card-street").textContent.includes(record.zip));
layout.decorateCard(card,{...updated,subcategories:[{name:"Új alkategória"}]});
assert.equal(card.querySelectorAll(".hu-ad-card-subcategories").length,1);
assert(card.querySelector(".hu-ad-card-subcategories").textContent.includes("Új alkategória"));
layout.decorateCard(card,{...record,kind:"worker",phone:"",phones:[],publicAddress:"",address:"",zip:"",city:""});
assert(!card.classList.contains("hu-ad-card-compact-details"));
assert.equal(card.querySelectorAll(".hu-ad-profile-v2-contact-icon--phone").length,0);
assert.equal(card.querySelectorAll(".hu-ad-card-subcategories").length,0);
console.log("PASS native cards, live category updates, public location, no invented phone, worker isolation, section order, private form listeners, optional evidence, idempotence, no demo approval or disabled YouTube");
const shared=layout.sharePayload({...record,publicUrl:"https://www.szakmester.hu/hirdetes/fixture-business-peldavaros-123/"});
assert(shared.text.includes("Telefon: "+record.phone));
assert(shared.text.includes("A teljes hirdetés megnyitása:"));
assert(!shared.text.includes("undefined"));
assert.equal(shared.url,"https://www.szakmester.hu/hirdetes/fixture-business-peldavaros-123/");
const wa=layout.shareLinks(shared.url,record.name,record).querySelector('a[href^="https://wa.me/"]');
const sharedMessage=new URL(wa.getAttribute("href")).searchParams.get("text");
assert(sharedMessage.includes(record.phone)&&sharedMessage.includes(shared.url));
layout.decorateDialog(dialog,{...record,messenger:"",socials:{facebook:"javascript:alert(1)"},videos:{enabled:false,urls:[]}},new AbortController().signal);
const inactiveRows=dialog.querySelectorAll('[data-profile-area="socials"] .hu-ad-social-profile--inactive');
assert.equal(inactiveRows.length,7,"Every missing/invalid profile keeps a muted non-clickable brand icon");
assert.equal(dialog.querySelectorAll('[data-profile-area="socials"] a').length,0);
for(const row of inactiveRows){
 assert(row.querySelector("svg path"));
 assert.equal(row.getAttribute("aria-disabled"),"true");
 assert(!row.hasAttribute("href"));
}
console.log("PASS social icons, readable handles, unavailable states, safe links, and repeated rendering");
const officeRecord={...record,kind:"platform",customerService:{note:"Ügyfélfogadás kizárólag telefonon és e-mailben."},
 openingHours:Array.from({length:7},(_,day)=>day===6?{day,closed:true}:{day,sessions:day===5?[{from:"09:00",to:"11:00"}]:[{from:"09:00",to:"12:00"},{from:"14:00",to:"18:00"}]})};
layout.decorateDialog(dialog,officeRecord,new AbortController().signal);
layout.decorateDialog(dialog,officeRecord,new AbortController().signal);
assert.equal(dialog.querySelectorAll(".hu-ad-office-contact").length,1);
assert.equal(dialog.querySelectorAll(".hu-ad-office-contact a").length,2);
assert(dialog.querySelector('.hu-ad-office-contact a[href^="tel:"]'));
assert(dialog.querySelector('.hu-ad-office-contact a[href^="mailto:"]'));
assert.equal(dialog.querySelectorAll(".hu-ad-office-hours__slot").length,2,"Both weekday time intervals remain separate");
assert(dialog.querySelector(".hu-ad-office-contact").textContent.includes(officeRecord.customerService.note));
console.log("PASS own-ad opening hours, separate slots, telephone/email notice and idempotence");
const mapRecord={...officeRecord,google:{consent:true,isSample:true,mapQuery:"1051 Budapest, Széchenyi István tér"},
 sampleLocation:{address:"1051 Budapest, Széchenyi István tér",note:"Mintahelyszín – nem valódi központ."}};
layout.decorateDialog(dialog,mapRecord,new AbortController().signal);
layout.decorateDialog(dialog,mapRecord,new AbortController().signal);
assert.equal(dialog.querySelectorAll(".hu-ad-sample-location").length,1);
assert(dialog.querySelector(".hu-ad-sample-location").textContent.includes("nem valódi központ"));
const mapsLink=dialog.querySelector('.hu-ad-sample-location a');
assert.equal(new URL(mapsLink.getAttribute("href")).searchParams.get("query"),mapRecord.sampleLocation.address);
assert.equal(mapsLink.getAttribute("target"),"_blank");
assert(dialog.querySelector("#map-button"),"Existing click-to-load map control is preserved");
console.log("PASS clearly labeled sample address, genuine Maps link, and preserved map control");
