/* Isolated review only. No authentication, account storage, mail or live API calls. */
(() => {
  "use strict";
  const target = document.getElementById("account-preview");
  const element = document.createElement("szakmester-registration-form");
  element.setAttribute("base", "./");
  const sampleAccount = { id: "DEMO-NEM-VALODI-FIOK", username: "Minta_mester", email: "mester@example.invalid", verified: true };
  let packageChoice = "profi";
  const originalRender = element.render.bind(element);
  element.render = function () {
    originalRender();
    const owner = this.querySelector(".sm-owner-dashboard");
    if (owner) owner.id = "fiok";
  };
  element.request = async function (action) {
    if (action === "status") return {
      account: sampleAccount,
      csrfToken: "DEMO-NINCS-VALODI-MUNKAMENET",
      application: this.state.application,
      publicationPaused: false,
      media: [],
    };
    throw new Error("Ez csak a fiók bemutatója: valódi adatmentés, beküldés, e-mail és fiókművelet nem történik.");
  };
  element.loadCategories = async function () {
    this.state.categories = window.accountPreviewCategories || [];
    this.state.categoriesState = "ready";
    this.render();
  };
  element.loadSubcategories = async function (slug) {
    this.state.subcategories[slug] = { status: "ready", items: [] };
  };
  const business = element.state.draft.business;
  Object.assign(business, {
    companyName: "Minta Víz- és Fűtésszerelés – kitalált vállalkozás",
    address: "Minta utca 1.", zip: "1111", city: "Budapest", county: "Budapest",
    registeredAddress: "1111 Budapest, Minta utca 1.",
    taxNumber: "MINTA – nem valódi adószám",
    officialPhone: "+36 00 000 0000", email: "ceg@example.invalid",
    contactName: "Minta kapcsolattartó", contactEmail: "kapcsolat@example.invalid",
    contactPhone: "+36 00 000 0000", billingEmail: "szamlazas@example.invalid",
    billingAddress: "Minta – egyeztetésre vár", truthConfirmed: true,
  });
  const listing = element.state.draft.listings[0];
  Object.assign(listing, {
    displayName: "Minta Víz- és Fűtésszerelés", city: "Budapest", zip: "1111",
    street: "Minta utca", houseNumber: "1", province: "Budapest",
    phones: ["+36 00 000 0000"], publicEmail: "mester@example.invalid",
    messageEmail: "privat@example.invalid", website: "https://example.invalid",
    shortBio: "Vízvezetékek és fűtési rendszerek javítása. Kitalált mintaszöveg.",
    longBio: "Ez nem valódi hirdető. A kitöltött minta a fiók és az adatlap megjelenésének közös átbeszéléséhez készült.",
    foundedYear: "2012",
    visibility: { phone: true, email: true, whatsapp: false, viber: false, googleReviews: false },
    openingHours: Array.from({ length: 7 }, (_, day) => ({ day, closed: day > 4, from: day < 5 ? "08:00" : "", to: day < 5 ? "17:00" : "" })),
  });
  const category = (window.accountPreviewCategories || []).find(item => /víz.*gáz.*fűtés/i.test(item.name));
  if (category) listing.categorySlugs = [category.slug];
  element.state.draft.terms.accepted = true;
  element.state.draft.video.comments = "disable";
  function selectScenario(choice) {
    packageChoice = choice;
    element.state.account = sampleAccount;
    element.state.draft.plan = choice === "pending" ? "profi" : choice;
    element.state.application = choice === "pending"
      ? { status: "pending" }
      : { status: "approved", registrationNumber: "MINTA – nem valódi azonosító", package: { tier: choice, startsAt: "2026-10-15", endsAt: "2027-04-15" } };
    element.state.step = 1;
    element.state.error = "";
    element.state.ready = true;
  }
  selectScenario(packageChoice);
  target.append(element);
  document.getElementById("demo-plan").addEventListener("change", event => {
    selectScenario(event.target.value);
    element.render();
    element.querySelector(".sm-owner-dashboard")?.scrollIntoView({ block: "start", behavior: "smooth" });
  });
  document.querySelectorAll("[data-review-step]").forEach(button => button.addEventListener("click", () => {
    element.state.step = Number(button.dataset.reviewStep);
    element.state.error = "";
    element.render();
    element.querySelector(".sm-card")?.scrollIntoView({ block: "start", behavior: "smooth" });
    if (button.dataset.reviewPart === "sos") {
      const heading = [...element.querySelectorAll("h3")].find(node => /sürgős/i.test(node.textContent));
      heading?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }));
  document.getElementById("show-account").addEventListener("click", () =>
    element.querySelector(".sm-owner-dashboard")?.scrollIntoView({ block: "start", behavior: "smooth" }));
  target.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link) return;
    const destination = new URL(link.href, location.href);
    if (destination.protocol === "blob:" || (destination.origin === location.origin &&
        destination.pathname.startsWith(new URL("./", location.href).pathname))) return;
    event.preventDefault();
    document.getElementById("review-message").textContent =
      `„${link.textContent.trim()}” egy másik felületre vezet a jelenlegi rendszerben. Ezt a bemutatót nem léptetjük át valódi fiókba. Ezt a külön képernyőt következőként tudjuk átnézni.`;
    document.getElementById("review-message").scrollIntoView({ block: "center", behavior: "smooth" });
  }, true);
})();
