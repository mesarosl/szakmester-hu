"use strict";
// Real component/payload regression checks; no browser sessions, accounts or live mutations.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");
const { parseHTML } = require("../node_modules/linkedom");
const { document, window } = parseHTML('<html lang="hu"><head></head><body></body></html>');
const location = { href: "https://www.szakmester.hu/", pathname: "/", origin: "https://www.szakmester.hu", hostname: "www.szakmester.hu", hash: "", search: "" };
window.location = location;
Object.defineProperty(document, "currentScript", { value: { src: location.origin + "/js/master-onboarding-form-v1.js" } });
const context = vm.createContext({
  window, document, location, HTMLElement: window.HTMLElement, customElements: window.customElements,
  URL, console, setTimeout, clearTimeout, requestAnimationFrame: () => {},
  fetch: () => { throw Error("Network writes are forbidden in this fixture"); },
});
vm.runInContext(fs.readFileSync("artifacts/szakmester/public/js/master-onboarding-form-v1.js", "utf8"), context, { filename: "master-onboarding-form-v1.js" });
const Component = window.customElements.get("szakmester-registration-form");
const element = new Component();
element.state.ready = true;
element.state.preview = true;
element.state.account = { verified: true, email: "qa@example.invalid" };
for (const tier of ["minimalista", "profi", "maximalista"]) {
  element.state.draft.plan = tier;
  for (let step = 0; step < 6; step++) {
    element.state.step = step;
    assert(element.renderApp().length > 500, `${tier}: step ${step} renders`);
  }
  assert(!element.renderReview().includes("0 webshoptermék"), `${tier}: review does not invent a product quota`);
}
console.log("PASS all six steps render for all three packages, including opening hours");
const listing = element.state.draft.listings[0];
element.state.draft.plan = "minimalista";
listing.socials.youtube = "https://youtube.com/example";
element.innerHTML = element.socialFields(listing);
assert(!element.querySelector('[data-model$=".youtube"]').disabled);
assert(element.querySelector('[data-model$=".facebook"]').disabled);
listing.socials.youtube = "";
element.querySelector('[data-model$=".youtube"]').value = "";
element.syncPackageFields();
assert([...element.querySelectorAll("[data-package-group]")].every(input => !input.disabled));
element.innerHTML = element.renderListing(listing);
const youtubeInput = element.querySelector('[data-model$=".socials.youtube"]');
youtubeInput.value = "https://youtube.com/example";
element.handleInput({ target: youtubeInput });
assert.equal(element.querySelector('[data-model$=".socials.youtube"]'), youtubeInput, "Typing must not replace the input node or lose its focus");
assert(element.querySelector('[data-model$=".socials.facebook"]').disabled);
youtubeInput.value = "";
element.handleInput({ target: youtubeInput });
assert(!element.querySelector('[data-model$=".socials.facebook"]').disabled);
const whatsappInput = element.querySelector('[data-model="listings.HU.whatsapp"]');
whatsappInput.value = "+36201234567";
element.handleInput({ target: whatsappInput });
assert(element.querySelector('[data-model="listings.HU.viber"]').disabled);
whatsappInput.value = "";
element.handleInput({ target: whatsappInput });
assert(!element.querySelector('[data-model="listings.HU.viber"]').disabled);
console.log("PASS input handlers enforce and unlock social/messenger fields without replacing the active input node");
listing.socials.facebook = "https://facebook.com/example";
listing.socials.youtube = "https://youtube.com/example";
listing.whatsapp = "+36201234567";
listing.viber = "+36207654321";
element.state.draft.plan = "profi";
element.innerHTML = element.socialFields(listing);
assert([...element.querySelectorAll("[data-package-group]")].every(input => !input.disabled));
const before = JSON.stringify(element.state.draft);
element.render = () => {};
element.choosePlan("minimalista");
assert.equal(element.state.showPlanConflict, true);
element.resolvePlanConflict(false);
assert.equal(JSON.stringify(element.state.draft), before);
console.log("PASS Minimalista one-social limit includes YouTube; clearing unlocks; Profi supports all; downgrade cancellation preserves data");
element.state.draft.business.logoPublicConsent = true;
Object.assign(element.state.draft.business, {
  companyName: "Izolált egységteszt", address: "Teszt utca 1", registeredAddress: "Teszt utca 1",
  zip: "1111", city: "Budapest", county: "Budapest", taxNumber: "12345678-1-12",
  officialPhone: "+36123456789", email: "business@example.invalid", contactName: "Izolált próba",
  contactEmail: "contact@example.invalid", contactPhone: "+36123456789", truthConfirmed: true,
});
Object.assign(listing, {
  displayName: "Izolált nyilvános teszt", street: "Teszt utca", houseNumber: "2", zip: "1111",
  city: "Budapest", categorySlugs: ["villanyszerelo"],
});
listing.shortBio = "Rövid bemutatkozás.";
listing.longBio = "Hosszabb bemutatkozás.";
element.state.media = [{ id: "logo", kind: "logo" }, ...Array.from({ length: 8 }, (_, i) => ({ id: `photo-${i}`, kind: "photo" }))];
listing.mediaIds = ["logo", "photo-0"];
const payload = element.buildDraftPayload();
assert.equal(payload.business.logoPublicConsent, true);
assert.equal(payload.listings[0].shortBio, listing.shortBio);
assert.equal(payload.listings[0].longBio, listing.longBio);
assert.equal(payload.listings[0].shortDescription, listing.shortBio);
assert.equal(payload.listings[0].longDescription, listing.longBio);
assert.equal(JSON.stringify(payload.listings[0].socials), JSON.stringify(payload.listings[0].socialContent));
assert.equal(payload.listings[0].mediaIds.length, 8);
assert(!payload.listings[0].mediaIds.includes("logo"));
console.log("PASS saved payload preserves introductions, social aliases and logo consent; eight photos do not include logo");
const phpResult = execFileSync("php", ["-r", `
define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
$_SERVER['HTTP_HOST']='www.szakmester.hu';
require 'artifacts/szakmester/public/php/master-onboarding-core.php';
$draft=masterOnboardingValidateDraft(json_decode(stream_get_contents(STDIN),true,512,JSON_THROW_ON_ERROR));
masterFormValidate($draft,true);
echo 'PASS actual frontend payload passes complete PHP registration validation without writing data';
`], { input: JSON.stringify(payload), encoding: "utf8" });
console.log(phpResult);
