/* Public advertisement detail renderer for the native Szakmester profile dialog. */
(() => {
  "use strict";

  const make = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value != null) node.textContent = String(value);
    return node;
  };
  const safeWebUrl = (value, base = document.baseURI) => {
    if (!value) return "";
    const raw = String(value).trim();
    if (!raw) return "";
    try {
      const relative = raw.startsWith("/") || raw.startsWith("./") || raw.startsWith("../");
      const normalized = /^[a-z][a-z\d+.-]*:/i.test(raw) || relative ? raw : `https://${raw}`;
      const url = new URL(normalized, base);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch (_) { return ""; }
  };
  const safeImageUrl = (value) => {
    if (!value) return "";
    try {
      const url = new URL(String(value), document.baseURI);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch (_) { return ""; }
  };
  const safeGoogleProfileUrl = (value) => {
    const href = safeWebUrl(value);
    if (!href) return "";
    try {
      const host = new URL(href).hostname.toLowerCase();
      return host === "google.com" || host.endsWith(".google.com")
        || host === "google.hu" || host.endsWith(".google.hu")
        || host === "maps.app.goo.gl" || host === "g.page" ? href : "";
    } catch (_) { return ""; }
  };
  const safeMailto = (value) => {
    const email = String(value || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "";
    try {
      const url = new URL(`mailto:${email}`);
      return url.protocol === "mailto:" ? url.href : "";
    } catch (_) { return ""; }
  };
  const phoneHref = (value) => {
    const number = String(value || "").trim();
    if (!number) return "";
    const dial = number.replace(/[^\d+*#,;]/g, "");
    return /[0-9]/.test(dial) ? `tel:${dial}` : "";
  };
  const textValue = (value) => value == null ? "" : String(value).trim();
  const addField = (dl, label, value, always = false) => {
    const shown = textValue(value);
    if (!shown && !always) return;
    dl.append(make("dt", "hu-ad-detail__term", label), make("dd", "hu-ad-detail__value", shown || "Nincs megadva nyilvános adat"));
  };
  const section = (title, className = "") => {
    const node = make("section", `hu-ad-detail__section${className ? ` ${className}` : ""}`);
    if (title) node.append(make("h3", "hu-ad-detail__section-title", title));
    return node;
  };
  const contactRow = (label, values) => {
    if (!values.length) return null;
    const row = make("div", "hu-ad-detail__contact-row");
    row.append(make("span", "hu-ad-detail__contact-label", label));
    const list = make("div", "hu-ad-detail__contact-values");
    values.forEach(({ label: linkLabel, href, external }) => {
      const link = make("a", "hu-ad-detail__contact-link", linkLabel);
      link.href = href;
      if (external) { link.target = "_blank"; link.rel = "noopener noreferrer"; }
      list.append(link);
    });
    row.append(list);
    return row;
  };
  const normalizedPhoneList = (record) => {
    const candidates = Array.isArray(record.phones) ? record.phones.slice() : [];
    if (record.phone) candidates.unshift(record.phone);
    const seen = new Set();
    return candidates.map(textValue).filter((phone) => {
      if (!phone) return false;
      const key = phone.replace(/\s+/g, "");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };
  const socialHref = (kind, value) => {
    const raw = textValue(value);
    if (!raw) return "";
    if (kind === "viber" && /^viber:/i.test(raw)) {
      try { const url = new URL(raw); return url.protocol === "viber:" ? url.href : ""; } catch (_) { return ""; }
    }
    if (kind === "whatsapp" && /^https?:/i.test(raw)) {
      const href = safeWebUrl(raw);
      if (!href) return "";
      try {
        const host = new URL(href).hostname.toLowerCase();
        return host === "wa.me" || host.endsWith(".whatsapp.com") || host === "whatsapp.com" ? href : "";
      } catch (_) { return ""; }
    }
    if (kind === "messenger") {
      const href = safeWebUrl(raw);
      if (!href) return "";
      try {
        const host = new URL(href).hostname.toLowerCase();
        return host === "m.me" || host.endsWith(".facebook.com") || host === "facebook.com" ? href : "";
      } catch (_) { return ""; }
    }
    const number = raw.replace(/[^\d+]/g, "");
    if (!/[0-9]/.test(number)) return "";
    if (kind === "whatsapp") return `https://wa.me/${encodeURIComponent(number.replace(/\+/g, ""))}`;
    return `viber://chat?number=${encodeURIComponent(number)}`;
  };

  function mount(dialog, record, options = {}) {
    if (!(dialog instanceof HTMLDialogElement) || !record || typeof record !== "object") return () => {};
    const lifecycle = new AbortController();
    const { signal } = lifecycle;
    let token = "";
    let tokenExpiresAt = 0;
    let tokenRequest = null;
    let submitting = false;
    dialog.replaceChildren();
    dialog.setAttribute("aria-labelledby", "hu-master-dialog-title");
    dialog.dataset.masterId = String(record.id ?? "");

    const shell = make("div", "hu-master-dialog__shell hu-ad-detail");
    const close = make("button", "hu-master-dialog__close", "Bezárás");
    close.type = "button";
    close.setAttribute("aria-label", "Hirdetés bezárása");
    close.addEventListener("click", () => { if (typeof options.close === "function") options.close(); }, { signal });
    shell.append(close);

    const hero = make("header", "hu-master-dialog__hero hu-ad-detail__hero");
    const companyLogoUrl = safeImageUrl(record.imageUrl);
    if (companyLogoUrl) {
      const logo = make("img", "hu-ad-detail__logo");
      logo.src = companyLogoUrl;
      logo.alt = record.name ? `${record.name} logója` : "A hirdető logója";
      logo.loading = "eager";
      logo.decoding = "async";
      hero.append(logo);
    }
    const identity = make("div", "hu-ad-detail__identity");
    identity.append(make("p", "hu-master-dialog__eyebrow", record.kind === "platform" ? "Szakmester saját céges hirdetése" : record.kind === "worker" ? "Jóváhagyott munkakereső" : "Jóváhagyott szakember"));
    const title = make("h2", "hu-master-dialog__title", record.name || "Szakember");
    title.id = "hu-master-dialog-title";
    identity.append(title);
    if (record.title) identity.append(make("p", "hu-ad-detail__category", record.title));
    if (record.category) identity.append(make("p", "hu-ad-detail__category", record.category));
    const placeLine = [record.city, record.county].filter(Boolean).join(", ");
    if (placeLine) identity.append(make("p", "hu-ad-detail__place", placeLine));
    hero.append(identity);
    shell.append(hero);

    const content = make("div", "hu-master-dialog__content hu-ad-detail__content");

    if (record.platform && typeof record.platform === "object") {
      const platform = record.platform;
      const brandFrame = make("section", "hu-ad-detail__country-platform");
      const country = make("p", "hu-ad-detail__country", platform.countryName || record.publicationCountry || "");
      if (platform.name) country.append(make("span", "hu-ad-detail__platform-name", platform.name));
      brandFrame.append(country);
      const platformLogoUrl = safeImageUrl(platform.logoUrl);
      if (platformLogoUrl) {
        const platformLogo = make("img", "hu-ad-detail__platform-logo");
        platformLogo.src = platformLogoUrl;
        platformLogo.alt = platform.name ? `${platform.name} platformlogója` : "A hirdetési platform logója";
        platformLogo.loading = "lazy";
        platformLogo.decoding = "async";
        brandFrame.append(platformLogo);
      } else if (platform.name) {
        brandFrame.append(make("span", "hu-ad-detail__platform-logo-fallback", platform.name));
      }
      content.append(brandFrame);
    }

    const details = section("A hirdetés nyilvános adatai");
    const data = make("dl", "hu-ad-detail__data");
    addField(data, "Név / cégnév", record.name, record.kind === "platform");
    addField(data, "Hirdetés címe", record.title);
    addField(data, "Szakma / kategória", record.category);
    addField(data, "Hirdetésazonosító", record.registrationNumber);
    addField(data, "Alapítás éve", record.foundedYear);
    addField(data, "Hirdetés megjelenési országa", record.publicationCountry, record.kind === "platform");
    addField(data, record.kind === "platform" ? "Megjelenési város" : "Település", record.city, record.kind === "platform");
    addField(data, "Megye", record.county, record.kind === "platform");
    addField(data, "Irányítószám", record.zip, record.kind === "platform");
    addField(data, "Webhely neve", record.domain, record.kind === "platform");
    if (record.approvedAt && Number.isFinite(Date.parse(record.approvedAt))) {
      addField(data, "Közzététel", new Date(record.approvedAt).toLocaleDateString("hu-HU"));
    }
    details.append(data);
    if (record.kind === "platform") {
      details.append(make("p", "hu-ad-detail__hours-note", "Ez a platform saját bemutatóhirdetése. A fenti mezők a hirdetés felépítését mutatják; nem egy regisztrált szakmester adatai, a megjelenési város pedig nem igazolt céges székhely."));
    }
    content.append(details);

    const categoryItems = [];
    if (Array.isArray(record.categories)) {
      record.categories.forEach((item) => {
        const value = typeof item === "string" ? item : item?.name;
        if (textValue(value)) categoryItems.push(textValue(value));
      });
    }
    if (!categoryItems.length && record.category) categoryItems.push(textValue(record.category));
    const subcategories = Array.isArray(record.subcategories) ? record.subcategories : [];
    subcategories.forEach((item) => {
      const value = typeof item === "string" ? item : item?.name || item?.label;
      if (textValue(value) && !categoryItems.includes(textValue(value))) categoryItems.push(textValue(value));
    });
    if (categoryItems.length) {
      const categorySection = section("Szakmák és kategóriák");
      const list = make("ul", "hu-ad-detail__categories");
      categoryItems.forEach((name) => list.append(make("li", "hu-ad-detail__category-chip", name)));
      categorySection.append(list);
      content.append(categorySection);
    }

    const galleryItems = Array.isArray(record.gallery) ? record.gallery.map((item) => {
      if (!item || typeof item !== "object") return null;
      const url = safeImageUrl(item.url);
      return url ? { url, alt: textValue(item.alt), isDemo: item.isDemo === true } : null;
    }).filter(Boolean) : [];
    if (galleryItems.length) {
      const gallerySection = section(galleryItems.every(item=>item.isDemo) ? "Bemutató munkaképek" : "Referenciamunkák");
      gallerySection.classList.add("hu-ad-detail__gallery");
      const stage = make("div", "hu-ad-detail__gallery-stage");
      const main = make("img", "hu-ad-detail__gallery-main");
      main.src = galleryItems[0].url;
      main.alt = galleryItems[0].alt || `${record.name || "A hirdetés"} bemutatóképe`;
      main.loading = "eager";
      main.decoding = "async";
      stage.append(main);
      const selectedDemo = galleryItems[0].isDemo;
      if (selectedDemo) stage.append(make("p", "hu-ad-detail__gallery-caption", "Szemléltető platform-példa; nem valódi szakemberreferencia és nem igazolt elkészült munka."));
      gallerySection.append(stage);
      if (galleryItems.length > 1) {
        const thumbs = make("div", "hu-ad-detail__thumbnails");
        thumbs.setAttribute("role", "group");
        thumbs.setAttribute("aria-label", "Képek kiválasztása");
        galleryItems.forEach((item, index) => {
          const button = make("button", "hu-ad-detail__thumbnail");
          button.type = "button";
          button.setAttribute("aria-label", `Kép ${index + 1} megjelenítése`);
          button.setAttribute("aria-pressed", index === 0 ? "true" : "false");
          const image = make("img", "hu-ad-detail__thumbnail-image");
          image.src = item.url;
          image.alt = "";
          image.loading = "lazy";
          image.decoding = "async";
          button.append(image);
          button.addEventListener("click", () => {
            main.src = item.url;
            main.alt = item.alt || `${record.name || "A hirdetés"} bemutatóképe`;
            const previousCaption = stage.querySelector(".hu-ad-detail__gallery-caption");
            if (previousCaption) previousCaption.remove();
            if (item.isDemo) stage.append(make("p", "hu-ad-detail__gallery-caption", "Szemléltető platform-példa; nem valódi szakemberreferencia és nem igazolt elkészült munka."));
            thumbs.querySelectorAll(".hu-ad-detail__thumbnail").forEach((thumbnail) => thumbnail.setAttribute("aria-pressed", thumbnail === button ? "true" : "false"));
          }, { signal });
          thumbs.append(button);
        });
        gallerySection.append(thumbs);
      }
      if (galleryItems.some((item) => item.isDemo)) {
        gallerySection.append(make("p", "hu-ad-detail__demo-caption", "Az illusztratív képek a platform bemutató példái, nem valódi szakember által beküldött referenciák vagy ellenőrzött befejezett munkák."));
      }
      content.append(gallerySection);
    }

    if (record.description) {
      const description = section("Bemutatkozás");
      const paragraph = make("p", "hu-ad-detail__description hu-master-dialog__description", record.description);
      description.append(paragraph);
      content.append(description);
    }

    const phoneLinks = normalizedPhoneList(record).map((value) => {
      const href = phoneHref(value);
      return href ? { label: value, href } : null;
    }).filter(Boolean);
    const contact = section("Kapcsolat");
    contact.classList.add("hu-master-dialog__contacts");
    const contactList = make("div", "hu-ad-detail__contact-list");
    const phoneRow = contactRow("Telefon", phoneLinks);
    if (phoneRow) contactList.append(phoneRow);
    const emailHref = safeMailto(record.email);
    const emailRow = emailHref ? contactRow("E-mail", [{ label: textValue(record.email), href: emailHref }]) : null;
    if (emailRow) contactList.append(emailRow);
    const websiteHref = safeWebUrl(record.website);
    const websiteRow = websiteHref ? contactRow("Weboldal", [{ label: textValue(record.website), href: websiteHref, external: true }]) : null;
    if (websiteRow) contactList.append(websiteRow);
    for (const [label, kind, value] of [
      ["WhatsApp", "whatsapp", record.whatsapp],
      ["Viber", "viber", record.viber],
      ["Messenger", "messenger", record.messenger],
    ]) {
      const href = socialHref(kind, value);
      if (href) contactList.append(contactRow(label, [{ label: value, href, external: kind !== "viber" }]));
    }
    if (!contactList.childElementCount) contactList.append(make("p", "hu-ad-detail__hours-note", "Nincs megadva nyilvános kapcsolattartási adat."));
    contact.append(contactList);
    content.insertBefore(contact,details);

    const hours = record.workingHours && typeof record.workingHours === "object" ? record.workingHours : {};
    const hoursSection = section("Munkaidő");
    const hoursData = make("dl", "hu-ad-detail__data");
    addField(hoursData, "Hétköznap", hours.weekday);
    addField(hoursData, "Hétvégén", hours.weekend);
    if (hoursData.childElementCount) hoursSection.append(hoursData);
    const week = Array.isArray(record.openingHours) ? record.openingHours : [];
    if (week.length) {
      const days=["Hétfő","Kedd","Szerda","Csütörtök","Péntek","Szombat","Vasárnap"];
      const board=make("p","hu-ad-detail__open-board");
      const table=make("dl","hu-ad-detail__data");
      week.forEach(row=>addField(table,days[row.day]||"",row.closed?"Zárva":`${row.from} – ${row.to}`));
      const refresh=()=>{
        const now=new Date();
        const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Budapest",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now);
        const part=type=>parts.find(item=>item.type===type)?.value;
        const day=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].indexOf(part("weekday"));
        const minutes=Number(part("hour"))*60+Number(part("minute"));
        const time=value=>/^\d{2}:\d{2}$/.test(value||"")?Number(value.slice(0,2))*60+Number(value.slice(3)):null;
        const current=week.find(row=>row.day===day);
        const previous=week.find(row=>row.day===(day+6)%7);
        let open=false;
        if(current&&!current.closed){
          const start=time(current.from),end=time(current.to);
          if(start!==null&&end!==null)open=start<end?minutes>=start&&minutes<end:minutes>=start;
        }
        if(previous&&!previous.closed&&time(previous.from)>time(previous.to)&&minutes<time(previous.to))open=true;
        let next="";
        if(!open)for(let offset=0;offset<8;offset++){
          const candidate=week.find(row=>row.day===(day+offset)%7);
          if(candidate&&!candidate.closed&&time(candidate.from)!==null&&(offset>0||time(candidate.from)>minutes)){
            next=` · Következő nyitás: ${offset===0?"ma":offset===1?"holnap":days[candidate.day]} ${candidate.from}`;break;
          }
        }
        board.textContent=open?"NYITVA":`JELENLEG ZÁRVA${next}`;
        board.style.cssText=`display:inline-block;padding:12px 18px;border:3px double currentColor;font-weight:800;background:${open?"#e4f4e9":"#fff0ed"};color:${open?"#17663c":"#a32222"}`;
      };
      refresh();const timer=setInterval(refresh,60000);signal.addEventListener("abort",()=>clearInterval(timer),{once:true});
      hoursSection.append(board,table);
    }
    if (hoursSection.childElementCount>1) content.insertBefore(hoursSection,details);
    const socials=record.socials&&typeof record.socials==="object"?record.socials:{};
    const socialSection=section("Közösségi oldalak és videók");
    for(const [key,label] of [["facebook","Facebook"],["tiktok","TikTok"],["instagram","Instagram"],["twitter","Twitter / X"]]){
      const href=safeWebUrl(socials[key]);if(href)socialSection.append(contactRow(label,[{label,href,external:true}]));
    }
    const videoUrls=record.videos?.enabled===true&&Array.isArray(record.videos.urls)?record.videos.urls:[];
    const legacyVideo=safeWebUrl(socials.youtube);
    if(legacyVideo&&!videoUrls.includes(legacyVideo))videoUrls.push(legacyVideo);
    videoUrls.forEach((value,index)=>{
      const href=safeWebUrl(value);if(!href)return;
      const link=make("a","hu-ad-detail__contact-link",`Saját videó ${index+1} megnyitása az eredeti szolgáltatónál`);
      link.href=href;link.target="_blank";link.rel="noopener noreferrer";
      const row=make("p");row.append(link);socialSection.append(row);
    });
    if(socialSection.childElementCount>1)content.insertBefore(socialSection,details);
    if(record.sos?.enabled===true){
      const sosSection=section("SOS-elérhetőség");
      for(const [key,label] of [["phone","Telefon"],["whatsapp","WhatsApp"],["viber","Viber"],["email","E-mail"]]){
        const value=textValue(record.sos[key]);if(!value)continue;
        const href=key==="email"?safeMailto(value):key==="phone"?phoneHref(value):socialHref(key,value);
        if(href)sosSection.append(contactRow(label,[{label:value,href,external:key!=="phone"&&key!=="email"}]));
      }
      if(record.inquiryAvailable)sosSection.append(make("p","","SOS-üzenetet az alábbi üzenetküldő űrlapon is küldhet. Ez nem telefonhívás és nem garantált kiérkezés."));
      content.insertBefore(sosSection,details);
    }
    if(record.map&&Number.isFinite(Number(record.map.lat))&&Number.isFinite(Number(record.map.lng))&&record.map.lat!==""&&record.map.lng!==""){
      const location=section("Ellenőrzött térképpont");
      const href=new URL("https://www.google.com/maps");href.searchParams.set("q",`${record.map.lat},${record.map.lng}`);
      location.append(contactRow("Helyszín",[{label:"A hirdető által beállított hely megnyitása a térképen",href:href.href,external:true}]));
      content.insertBefore(location,details);
    }

    const google = record.google && typeof record.google === "object" ? record.google : {};
    const googleSection = section("Helyszín és Google-adatok");
    const placeUrl = google.consent === true ? safeGoogleProfileUrl(google.placeUrl) : "";
    const rating = Number(google.rating);
    if (google.consent === true && placeUrl && Number.isFinite(rating) && rating >= 1 && rating <= 5) {
      const ratingLine = make("p", "hu-ad-detail__google-rating");
      const ratingValue = make("strong", "", `${rating.toLocaleString("hu-HU", { maximumFractionDigits: 1 })} / 5`);
      ratingLine.append(make("span", "", "Google-értékelés:"), ratingValue);
      if (Number.isFinite(Number(google.ratingCount)) && Number(google.ratingCount) > 0) {
        ratingLine.append(make("span", "", `(${Number(google.ratingCount).toLocaleString("hu-HU")} értékelés)`));
      }
      const profile = make("a", "hu-ad-detail__google-link", "Megtekintés a Google-adatlapon");
      profile.href = placeUrl;
      profile.target = "_blank";
      profile.rel = "noopener noreferrer";
      ratingLine.append(profile);
      googleSection.append(ratingLine);
    }
    const mapQuery = google.consent === true ? textValue(google.mapQuery) : "";
    if (google.consent === true && mapQuery) {
      googleSection.append(make("p", "hu-ad-detail__google-note", "A térképet csak a gomb megnyomása után töltjük be."));
      const mapButton = make("button", "hu-ad-detail__load-map", "Térkép betöltése");
      mapButton.type = "button";
      mapButton.addEventListener("click", () => {
        if (google.consent !== true || googleSection.querySelector("iframe")) return;
        const mapUrl = new URL("https://www.google.com/maps");
        mapUrl.searchParams.set("q", mapQuery);
        mapUrl.searchParams.set("output", "embed");
        const sanitized = safeWebUrl(mapUrl.href);
        if (!sanitized) return;
        const frame = make("iframe", "hu-ad-detail__map-frame");
        frame.src = sanitized;
        frame.title = "A hirdetés helyszínének Google-térképe";
        frame.loading = "lazy";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.setAttribute("allowfullscreen", "");
        mapButton.disabled = true;
        mapButton.textContent = "A térkép betöltve";
        googleSection.append(frame);
      }, { signal });
      googleSection.append(mapButton);
    } else {
      const note = google.consent === true
        ? "A Google-helyadat nem érhető el: nincs megadva térképkeresés vagy nyilvános Google-adatlap."
        : "A térkép és a Google-értékelés nem érhető el, mert nincs rögzített hozzájárulás a Google-adatok megjelenítéséhez.";
      googleSection.append(make("p", "hu-ad-detail__google-note", note));
    }
    content.append(details,googleSection);

    const inquiry = section("Üzenet a mesternek");
    const form = make("form", "hu-ad-detail__form");
    form.noValidate = false;
    const nameLabel = make("label", "hu-ad-detail__field", "Név");
    const nameInput = make("input");
    nameInput.type = "text";
    nameInput.name = "name";
    nameInput.autocomplete = "name";
    nameInput.required = true;
    nameInput.minLength = 2;
    nameInput.maxLength = 100;
    nameLabel.append(nameInput);
    const phoneLabel = make("label", "hu-ad-detail__field", "Telefonszám");
    const phoneInput = make("input");
    phoneInput.type = "tel";
    phoneInput.name = "phone";
    phoneInput.autocomplete = "tel";
    phoneInput.required = true;
    phoneInput.maxLength = 60;
    phoneLabel.append(phoneInput);
    const messageLabel = make("label", "hu-ad-detail__field", "Üzenet");
    const messageInput = make("textarea");
    messageInput.name = "message";
    messageInput.required = true;
    messageInput.minLength = 10;
    messageInput.maxLength = 3000;
    messageLabel.append(messageInput);
    const consentLabel = make("label", "hu-ad-detail__consent");
    const consentInput = make("input");
    consentInput.type = "checkbox";
    consentInput.name = "consent";
    consentInput.required = true;
    consentLabel.append(consentInput, make("span", "", "Hozzájárulok, hogy a megadott adataimat az üzenet továbbításához kezeljék."));
    const honeypotLabel = make("label", "hu-ad-detail__honeypot", "Weboldal");
    honeypotLabel.setAttribute("aria-hidden", "true");
    const honeypot = make("input");
    honeypot.type = "text";
    honeypot.name = "website";
    honeypot.tabIndex = -1;
    honeypot.autocomplete = "off";
    honeypotLabel.append(honeypot);
    const status = make("p", "hu-ad-detail__status", "");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    const submit = make("button", "hu-ad-detail__submit", "Üzenet elküldése");
    submit.type = "submit";
    form.append(nameLabel, phoneLabel, messageLabel, consentLabel, honeypotLabel, submit, status);
    const sosInput=make("input");sosInput.type="checkbox";
    if(record.sos?.enabled===true){
      const label=make("label","hu-ad-detail__consent");
      label.append(sosInput,document.createTextNode(" Sürgős SOS-érdeklődés · a hirdető külön SOS-fogadó e-mail-címére"));
      form.insertBefore(label,messageLabel);
    }

    const inquiryEndpoint = safeWebUrl(options.inquiryEndpoint);
    const getToken = async (force = false) => {
      if (!inquiryEndpoint) throw new Error("Az üzenetküldés jelenleg nem érhető el.");
      if (!force && token && Date.now() < tokenExpiresAt) return token;
      if (tokenRequest) return tokenRequest;
      tokenRequest = (async () => {
        const url = new URL(inquiryEndpoint);
        url.searchParams.set("adId", String(record.id ?? ""));
        const response = await fetch(url.href, { method: "GET", credentials: "same-origin", headers: { Accept: "application/json" }, signal });
        let body;
        try { body = await response.json(); } catch (_) { body = null; }
        if (!response.ok || body?.ok !== true || typeof body.token !== "string" || !body.token) {
          throw new Error(textValue(body?.error) || "Az üzenetküldés előkészítése nem sikerült.");
        }
        token = body.token;
        const seconds = Number(body.expiresIn);
        tokenExpiresAt = Date.now() + (Number.isFinite(seconds) && seconds > 0 ? seconds : 0) * 1000;
        return token;
      })().finally(() => { tokenRequest = null; });
      return tokenRequest;
    };
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submitting) return;
      if (!form.reportValidity()) return;
      const phoneValue=phoneInput.value.trim();
      if(!/^\+?[0-9 ()\/.-]{7,60}$/.test(phoneValue)||phoneValue.replace(/\D/g,"").length<7){
        status.dataset.state="error";status.textContent="Adjon meg érvényes telefonszámot.";
        phoneInput.focus();return;
      }
      if (!consentInput.checked) {
        consentInput.focus();
        status.dataset.state = "error";
        status.textContent = "Az üzenet elküldéséhez jelölje be az adatkezelési hozzájárulást.";
        return;
      }
      submitting = true;
      submit.disabled = true;
      delete status.dataset.state;
      status.textContent = "Üzenet küldése…";
      try {
        let requestToken;
        try { requestToken = await getToken(); }
        catch (_) { requestToken = await getToken(true); }
        const response = await fetch(inquiryEndpoint, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            adId: record.id,
            sos: sosInput.checked,
            token: requestToken,
            name: nameInput.value.trim(),
            phone: phoneInput.value.trim(),
            message: messageInput.value.trim(),
            consent: true,
            website: honeypot.value,
          }),
          signal,
        });
        let body;
        try { body = await response.json(); } catch (_) { body = null; }
        if (!response.ok || body?.ok !== true) {
          if (response.status === 403 || response.status === 409) { token = ""; tokenExpiresAt = 0; }
          throw new Error(textValue(body?.error) || "Az üzenet elküldése nem sikerült. Próbálja meg később.");
        }
        status.dataset.state = "success";
        status.textContent = textValue(body.message) || "Az üzenet elküldése sikerült.";
        form.reset();
        token = ""; tokenExpiresAt = 0;
      } catch (error) {
        if (!signal.aborted) {
          status.dataset.state = "error";
          status.textContent = textValue(error?.message) || "Az üzenet elküldése nem sikerült. Próbálja újra.";
        }
      } finally {
        submitting = false;
        if (!signal.aborted) submit.disabled = false;
      }
    }, { signal });
    inquiry.append(form);
    content.append(inquiry);
    shell.append(content);

    const actions = make("div", "hu-master-dialog__actions hu-ad-detail__actions");
    const shareButton = make("button", "hu-button hu-button--share", "Hirdetés megosztása");
    shareButton.type = "button";
    shareButton.addEventListener("click", async () => {
      const payload = {
        title: record.name || "Szakember",
        text: `${record.name || "Szakember"} – ${record.category || "Szakember"}${record.city ? `, ${record.city}` : ""}`,
        url: safeWebUrl(options.canonicalUrl) || window.location.href,
      };
      if (typeof options.share === "function") {
        await options.share(payload, shareButton);
        return;
      }
      try {
        if (typeof navigator.share === "function") await navigator.share(payload);
        else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(payload.url);
          shareButton.textContent = "Hivatkozás másolva";
        } else {
          shareButton.textContent = "Másolja ki a címet a címsorból";
        }
      } catch (error) {
        if (error?.name !== "AbortError") shareButton.textContent = "A megosztás most nem sikerült";
      }
    }, { signal });
    actions.append(shareButton);
    const signup = safeWebUrl(record.signupUrl);
    if (record.kind === "platform" && signup) {
      const signupLink = make("a", "hu-button hu-button--signup", "Csatlakozás / saját hirdetés készítése");
      signupLink.href = signup;
      actions.append(signupLink);
    }
    shell.append(actions);
    dialog.append(shell);

    return () => {
      lifecycle.abort();
      if (dialog.contains(shell)) shell.remove();
    };
  }

  window.HuAdDetail = window.HuAdDetail || {};
  window.HuAdDetail.mount = mount;
})();

/* HU-only public master search and profile dialog. Load after the Szakmester page bundle. */
(() => {
  "use strict";
  if (window.__huPublicRepairInstalled) return;
  const host = location.hostname.toLowerCase();
  const script = document.currentScript;
  if (host !== "szakmester.hu" && host !== "www.szakmester.hu" && script?.dataset.preview !== "hu") return;
  window.__huPublicRepairInstalled = true;

  const endpoint = script?.dataset.endpoint || new URL("../../php/hu-public-masters.php", script?.src || location.href).href;
  const previewBase = script?.dataset.preview === "hu" ? new URL("../",script.src).pathname.replace(/\/$/,"") : "";
  const own = "data-hu-public-repair";
  const norm = (value) => String(value ?? "").trim().toLocaleLowerCase("hu-HU")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const slug = (value) => norm(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  let records = [];
  let dataRevision = 0;
  let recordSnapshot = "";
  let handledDeepLink = "";
  let postcodes = [];
  let loaded = false;
  let loading = false;
  let failure = false;
  let controller;
  let dialog = null;
  let returnFocus = null;
  let pendingFrame = false;
  let lastContext = "";

  function route() {
    const params = new URLSearchParams(location.search);
    if (location.hash.startsWith("#/")) {
      const [path, query = ""] = location.hash.slice(1).split("?");
      new URLSearchParams(query).forEach((value, key) => params.set(key, value));
      return { path: appPath(path), params };
    }
    return { path: appPath(location.pathname), params };
  }
  function appPath(path) {
    return previewBase && (path === previewBase || path.startsWith(previewBase+"/")) ? path.slice(previewBase.length) || "/" : path;
  }
  function isHome() {
    const path = route().path.replace(/\/+$/, "") || "/";
    return path === "/" || /^\/(?:index\.html?|index\.php|home)$/i.test(path);
  }
  function isSearch() {
    const path = `${route().path} ${location.hash}`.toLocaleLowerCase("hu-HU");
    return Boolean(document.querySelector("[data-independent-master-filter]"))
      || /szakmesterek|mesterkereso|mester-kereso|szakemberkereso|szakember-kereso|mesterek-keresese/.test(path);
  }
  function safeUrl(value, protocols = ["http:", "https:"]) {
    if (!value) return "";
    try {
      const parsed = new URL(String(value), script?.dataset.preview === "hu" ? "https://www.szakmester.hu/" : location.origin);
      return protocols.includes(parsed.protocol) ? parsed.href : "";
    } catch (_) { return ""; }
  }
  function text(tag, value, className) {
    const node = document.createElement(tag);
    if (value != null) node.textContent = String(value);
    if (className) node.className = className;
    return node;
  }
  function changeLabel(node, value) {
    if (!node || node.textContent === value) return;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    let leaf = walker.nextNode(), first = true;
    while (leaf) { leaf.nodeValue = first ? value : ""; first = false; leaf = walker.nextNode(); }
  }
  function canonicalUrl(record) {
    return safeUrl(record.publicUrl) || location.href;
  }
  function shareMenu(payload, trigger) {
    const parent = trigger?.parentElement;
    if (!parent) return;
    parent.querySelector(`[${own}="share-menu"]`)?.remove();
    const menu = document.createElement("div");
    menu.className = "hu-share-menu";
    menu.dataset.huPublicRepair = "share-menu";
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", "Megosztási lehetőségek");
    const url = payload.url || location.href;
    const message = [payload.title, payload.text, url].filter(Boolean).join(" — ");
    const open = (href) => window.open(href, "_blank", "noopener,noreferrer");
    const addButton = (label, action) => {
      const button = text("button", label, "hu-share-menu__item");
      button.type = "button";
      button.addEventListener("click", action);
      menu.append(button);
    };
    addButton("Hivatkozás másolása", async () => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
        else {
          const field = document.createElement("textarea");
          field.value = url; field.setAttribute("readonly", ""); field.style.position = "fixed"; field.style.opacity = "0";
          document.body.append(field); field.select();
          if (!document.execCommand("copy")) throw new Error("copy failed");
          field.remove();
        }
        addButton("A hivatkozás a vágólapra került", () => menu.remove());
      } catch (_) { addButton("Másolja ki a hivatkozást a címsorból", () => menu.remove()); }
    });
    addButton("Megosztás WhatsAppon", () => open(`https://wa.me/?text=${encodeURIComponent(message)}`));
    addButton("Megosztás Facebookon", () => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`));
    addButton("Megosztás Viberen", () => { location.href = `viber://forward?text=${encodeURIComponent(message)}`; });
    addButton("Küldés e-mailben", () => {
      location.href = `mailto:?subject=${encodeURIComponent(payload.title || "Szakmester.hu")}&body=${encodeURIComponent(message)}`;
    });
    const appId = script?.dataset.messengerAppId;
    if (/^\d+$/.test(appId || "")) {
      addButton("Messenger webes megosztás", () => open(
        `https://www.facebook.com/dialog/send?app_id=${encodeURIComponent(appId)}&link=${encodeURIComponent(url)}&redirect_uri=${encodeURIComponent(url)}`
      ));
    }
    parent.append(menu);
    menu.querySelector("button")?.focus();
  }
  async function share(payload, trigger) {
    const shareData = { title: payload.title || "Szakmester.hu", text: payload.text || "", url: payload.url || location.href };
    if (typeof navigator.share === "function") {
      try { await navigator.share(shareData); return true; }
      catch (error) { if (error?.name === "AbortError") return true; }
    }
    shareMenu(shareData, trigger);
    return false;
  }
  window.HuPublicRepair = window.HuPublicRepair || {};
  window.HuPublicRepair.share = share;

  function makeCard(record) {
    const article = document.createElement("article");
    article.className = "hu-master-card";
    const logo = record.kind === "platform" || record.imageType === "logo";
    if (logo) article.classList.add("hu-master-card--logo");
    article.dataset.masterId = String(record.id);
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "hu-master-card__open";
    trigger.setAttribute("aria-haspopup", "dialog");
    const imageUrl = safeUrl(record.imageUrl);
    if (imageUrl) {
      const image = document.createElement("img");
      image.className = "hu-master-card__image";
      image.src = imageUrl;
      image.alt = record.name ? `${record.name} ${logo ? "logója" : "bemutatkozó képe"}` : "";
      image.loading = "lazy"; image.decoding = "async";
      trigger.append(image);
    } else {
      const monogram = text("span", String(record.name || "S").trim().slice(0, 1).toLocaleUpperCase("hu-HU"), "hu-master-card__monogram");
      monogram.setAttribute("aria-hidden", "true"); trigger.append(monogram);
    }
    const body = text("span", "", "hu-master-card__copy");
    const badge = text("span", record.kind === "platform" ? "Szakmester saját céges hirdetése" : record.kind === "worker" ? "Jóváhagyott munkakereső" : "Jóváhagyott szakember", "hu-master-card__badge");
    const name = text("strong", record.name || "Szakember", "hu-master-card__name");
    const meta = text("span", [record.category, record.city, record.county].filter(Boolean).join(" · "), "hu-master-card__meta");
    const summary = text("span", record.description || "", "hu-master-card__summary");
    body.append(badge, name, meta);
    if (summary.textContent) body.append(summary);
    if (record.kind === "platform") {
      const preview = text("span","","hu-master-card__public-preview");
      for (const [label,value] of [["Telefon",record.phone],["E-mail",record.email],["Weboldal",record.website]]) {
        if (value) preview.append(text("span",`${label}: ${value}`));
      }
      if (preview.childElementCount) body.append(preview);
    }
    body.append(text("span", record.kind === "platform" ? "Teljes hirdetés megnyitása" : "Profil megtekintése", "hu-master-card__link"));
    trigger.append(body);
    trigger.addEventListener("click", () => window.HuPublicRepair.openMaster(record));
    article.append(trigger);
    return article;
  }
  function renderCards(rows, container) {
    if (!container) return;
    container.replaceChildren();
    rows.forEach((record) => container.append(makeCard(record)));
  }
  window.HuPublicRepair.renderCards = renderCards;

  function makeContact(label, value, protocol) {
    if (!value) return null;
    const href = safeUrl(protocol === "tel" ? `tel:${value}` : protocol === "mailto" ? `mailto:${value}` : value,
      protocol === "tel" ? ["tel:"] : protocol === "mailto" ? ["mailto:"] : ["http:", "https:"]);
    if (!href) return null;
    const link = text("a", value, "hu-master-dialog__contact");
    link.href = href;
    if (protocol === "url") { link.target = "_blank"; link.rel = "noopener noreferrer"; }
    const wrap = text("div", "", "hu-master-dialog__contact-row");
    wrap.append(text("span", label, "hu-master-dialog__contact-label"), link);
    return wrap;
  }
  function closeDialog() {
    if (!dialog) return;
    const current = dialog;
    dialog = null;
    const url = new URL(location.href);
    if (route().params.get("master") === current.dataset.masterId) {
      url.searchParams.delete("master");
      if (url.hash.startsWith("#/")) {
        const [path, query = ""] = url.hash.slice(1).split("?");
        const params = new URLSearchParams(query); params.delete("master");
        url.hash = path + (params.size ? `?${params}` : "");
      }
      history.replaceState(history.state, "", url);
    }
    if (current.open) current.close();
    current.remove();
    if (returnFocus?.isConnected) returnFocus.focus();
    returnFocus = null;
  }
  function openMaster(record) {
    if (!record || record.id == null) return;
    closeDialog();
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const d = document.createElement("dialog");
    d.className = "hu-master-dialog";
    const logo = record.kind === "platform" || record.imageType === "logo";
    if (logo) d.classList.add("hu-master-dialog--logo");
    d.setAttribute("aria-labelledby", "hu-master-dialog-title");
    if (window.HuAdDetail?.mount) {
      d.dataset.masterId=String(record.id);
      const endpoint=new URL("../php/hu-master-inquiry.php",script?.src||location.href).href;
      const cleanup=window.HuAdDetail.mount(d,record,{close:closeDialog,share,canonicalUrl:canonicalUrl(record),inquiryEndpoint:endpoint});
      d.addEventListener("cancel",event=>{event.preventDefault();closeDialog();});
      d.addEventListener("click",event=>{if(event.target===d)closeDialog();});
      d.addEventListener("close",()=>{cleanup?.();if(dialog===d)closeDialog();},{once:true});
      document.body.append(d);dialog=d;d.showModal();
      d.querySelector("button")?.focus();
      return;
    }
    const shell = text("div", "", "hu-master-dialog__shell");
    const close = text("button", "Bezárás", "hu-master-dialog__close");
    close.type = "button"; close.setAttribute("aria-label", "Profil bezárása"); close.addEventListener("click", closeDialog);
    const kind = text("p", record.kind === "platform" ? "Szakmester saját céges hirdetése" : record.kind === "worker" ? "Jóváhagyott munkakereső" : "Jóváhagyott szakember", "hu-master-dialog__eyebrow");
    const title = text("h2", record.name || "Szakember", "hu-master-dialog__title");
    title.id = "hu-master-dialog-title";
    const hero = document.createElement("div"); hero.className = "hu-master-dialog__hero";
    if (safeUrl(record.imageUrl)) {
      const image = document.createElement("img");
      image.src = safeUrl(record.imageUrl); image.alt = record.name ? `${record.name} ${logo ? "logója" : "bemutatkozó képe"}` : "";
      image.loading = "eager"; image.decoding = "async"; hero.append(image);
    }
    const identity = text("div", "", "hu-master-dialog__identity");
    identity.append(kind, title);
    const category = text("p", record.category || "", "hu-master-dialog__category");
    const place = text("p", [record.city, record.county].filter(Boolean).join(", "), "hu-master-dialog__place");
    identity.append(category, place); hero.append(identity);
    const content = text("div", "", "hu-master-dialog__content");
    const details = document.createElement("section");
    details.append(text("h3","A hirdetés nyilvános adatai"));
    const data = text("dl","","hu-master-dialog__data");
    const fields = [
      ["Név / cégnév",record.name],["Hirdetés címe",record.title],
      ["Szakma / kategória",record.category],
      ["Hirdetés megjelenési országa",record.publicationCountry],
      [record.kind === "platform" ? "Megjelenési város" : "Település",record.city],
      ["Megye",record.county],["Irányítószám",record.zip],
      ["Webhely neve",record.domain],
    ];
    for (const [label,value] of fields) {
      if (!value && record.kind !== "platform") continue;
      data.append(text("dt",label),text("dd",value || "Nincs megadva nyilvános adat"));
    }
    if (record.approvedAt && Number.isFinite(Date.parse(record.approvedAt))) {
      data.append(text("dt","Közzététel"),text("dd",new Date(record.approvedAt).toLocaleDateString("hu-HU")));
    }
    details.append(data);
    if (record.kind === "platform") details.append(text("p","Ez a platform saját bemutatóhirdetése. A fenti mezők megmutatják a hirdetés felépítését; nem egy regisztrált szakmester adatai, és a megjelenési város nem igazolt céges székhely.","hu-master-dialog__demo-note"));
    if (data.childElementCount) content.append(details);
    if (record.description) {
      const section = document.createElement("section");
      section.append(text("h3", "Bemutatkozás"), text("p", record.description));
      content.append(section);
    }
    if (Array.isArray(record.subcategories) && record.subcategories.length) {
      const section = document.createElement("section");
      section.append(text("h3", "Szakterületek"));
      const list = document.createElement("ul");
      record.subcategories.forEach((item) => list.append(text("li", typeof item === "string" ? item : item?.name || item?.label || "")));
      section.append(list); content.append(section);
    }
    const contacts = document.createElement("section"); contacts.className = "hu-master-dialog__contacts";
    contacts.append(text("h3", "Kapcsolat"));
    [makeContact("Telefon", record.phone, "tel"), makeContact("E-mail", record.email, "mailto"), makeContact("Weboldal", record.website, "url")]
      .filter(Boolean).forEach((node) => contacts.append(node));
    if (contacts.childElementCount > 1) content.append(contacts);
    const actions = text("div", "", "hu-master-dialog__actions");
    const shareButton = text("button", "Profil megosztása", "hu-button hu-button--share");
    shareButton.type = "button";
    shareButton.addEventListener("click", () => share({ title: record.name, text: `${record.name || "Szakember"} – ${record.category || "Szakember"}${record.city ? `, ${record.city}` : ""}`, url: canonicalUrl(record) }, shareButton));
    actions.append(shareButton);
    const signup = safeUrl(record.signupUrl);
    if (record.kind === "platform" && signup) {
      const link = text("a","Csatlakozás / saját hirdetés készítése","hu-button hu-button--signup");
      link.href = signup; actions.append(link);
    }
    shell.append(close, hero);
    if (content.childElementCount) shell.append(content);
    shell.append(actions); d.append(shell); document.body.append(d); dialog = d;
    d.addEventListener("cancel", (event) => { event.preventDefault(); closeDialog(); });
    d.addEventListener("click", (event) => { if (event.target === d) closeDialog(); });
    d.addEventListener("close", () => { if (dialog === d) closeDialog(); });
    d.dataset.masterId = String(record.id);
    d.showModal(); close.focus();
  }
  window.HuPublicRepair.openMaster = openMaster;

  function sortedRows(rows) {
    return rows.slice().sort((a, b) => (Date.parse(b.approvedAt || "") || 0) - (Date.parse(a.approvedAt || "") || 0));
  }
  function homeTarget() {
    return document.querySelector("[data-testid='home-master-slots'],[data-testid='status-home-top-empty'],[data-testid='home-master-placeholder-0']");
  }
  function searchTarget() {
    const main = document.querySelector("main[data-independent-master-filter],main.master-search,[data-independent-master-filter]");
    if (!main) return null;
    let box = main.querySelector(`[${own}="results"]`);
    if (!box) {
      box = document.createElement("section");
      box.className = "hu-public-results";
      box.dataset.huPublicRepair = "results";
      box.setAttribute("aria-labelledby", "hu-public-results-title");
      const guide = main.querySelector(".master-search__guide");
      if (guide?.parentElement) guide.before(box); else main.append(box);
    }
    return box;
  }
  function ensureContainer(parent, name) {
    if (!parent) return null;
    let node = parent.querySelector(`:scope > [${own}="${name}"]`);
    if (!node) {
      node = document.createElement("div");
      node.dataset.huPublicRepair = name;
      parent.append(node);
    }
    return node;
  }
  function collectFilters() {
    const params = route().params;
    const scope = document.querySelector("main[data-independent-master-filter],main.master-search") || document;
    const all = [...scope.querySelectorAll("input,select")];
    const valueBy = (keys, controls) => {
      const param = keys.map((key) => params.get(key)).find(Boolean);
      const el = all.find((input) => {
        const descriptor = `${input.name || ""} ${input.id || ""} ${input.dataset.testid || ""} ${input.getAttribute("aria-label") || ""}`;
        if (input.type === "search" && /subcategory|alkategoria/i.test(descriptor)) return false;
        if (keys[0] === "category" && /subcategory|alkategoria/i.test(descriptor)) return false;
        return controls.test(descriptor);
      });
      return el ? el.value : param || "";
    };
    return {
      category: valueBy(["category", "categoryId", "categorySlug", "profession"], /category|szakma|profession/i),
      subcategory: valueBy(["subcategory", "subcategoryId", "subcategorySlug"], /subcategory|alkategoria/i),
      city: valueBy(["city", "varos", "telepules"], /city|varos|telepules/i),
      county: valueBy(["county", "megye"], /county|megye/i),
      postcode: valueBy(["postcode", "zip", "zipCode", "postalCode"], /postcode|zip-code|postal-code/i),
      search: valueBy(["q", "search", "query", "name"], /(^|[\s_-])(q|search|query|name|kereses|nev)([\s_-]|$)/i),
    };
  }
  function matchesTerm(values, term) {
    if (!term) return true;
    const candidates = [term, ...String(term).split(":")].map((value) => norm(value)).filter(Boolean);
    return values.some((value) => {
      const v = norm(typeof value === "object" ? value?.name || value?.label || value?.slug || value?.id : value);
      return v && candidates.some((candidate) =>
        v === candidate || slug(v) === slug(candidate) || v.includes(candidate) || candidate.includes(v)
      );
    });
  }
  function matchesLocation(values, term) {
    if (!term) return true;
    const candidates = [term, ...String(term).split(":")].map((value) => norm(value)).filter(Boolean);
    return values.some((value) => {
      const v = norm(value);
      return v && candidates.some((candidate) => v === candidate || slug(v) === slug(candidate));
    });
  }
  function filterRecords(rows, filters) {
    const places = filters.postcode ? postcodes.filter(place => place.zip === filters.postcode) : [];
    return rows.filter((record) => {
      const aliases = Array.isArray(record.aliases) ? record.aliases : record.aliases ? [record.aliases] : [];
      const categoryValues = [record.category, record.categorySlug, record.categoryId, record.parentSlug, ...aliases];
      const subcategories = Array.isArray(record.subcategories) ? record.subcategories : [];
      const subValues = subcategories.flatMap(item => typeof item === "object" && item ? [item.id,item.slug,item.name] : [item]);
      if (record.parentSlug) subValues.push(record.categoryId,record.categorySlug,record.category,...aliases);
      const selectedSub = String(filters.subcategory || "").split(":").pop();
      return matchesTerm(categoryValues, filters.category)
        && (!filters.postcode || record.zip === filters.postcode || places.some(place => matchesLocation([record.city], place.city)))
        && matchesTerm(subValues, selectedSub)
        && matchesLocation([record.city], filters.city)
        && matchesLocation([record.county], filters.county)
        && matchesTerm([record.name, record.category, record.city, record.county, record.description, ...subcategories], filters.search);
    });
  }
  function showLoading(container) {
    container.replaceChildren();
    const status = text("div", "", "hu-public-state hu-public-state--loading");
    status.setAttribute("role", "status");
    status.append(text("span", "", "hu-skeleton"), text("span", "", "hu-skeleton"), text("span", "", "hu-skeleton"));
    status.append(text("span", "Jóváhagyott profilok betöltése…"));
    container.append(status);
  }
  function showFailure(container) {
    container.replaceChildren();
    const state = text("div", "", "hu-public-state hu-public-state--error");
    state.setAttribute("role", "alert");
    state.append(text("p", "A nyilvános szakemberadatok betöltése nem sikerült. Ellenőrizze a kapcsolatot, majd próbálja újra."));
    const retry = text("button", "Újrapróbálás", "hu-button");
    retry.type = "button"; retry.addEventListener("click", () => load(true));
    state.append(retry); container.append(state);
  }
  function paintHome() {
    const target = homeTarget();
    if (!target) return;
    const container = ensureContainer(target, "home-cards");
    const signature = `${loaded}|${loading}|${failure}|${dataRevision}`;
    if (container.dataset.huPaintSignature === signature) return;
    container.dataset.huPaintSignature = signature;
    target.dataset.huPublicHomeSlot = "true";
    const layout = target.closest(".editorial-top__layout");
    if (layout) {
      layout.dataset.huPublicHomeLayout = "true";
      for (const heading of layout.querySelectorAll("h2")) {
        if (/top\s*6\s*szakmester|legutóbbi 8 hirdetés/i.test(heading.textContent.trim())) changeLabel(heading, "Legújabb 8 szakmesterhirdetés");
      }
      for (const kicker of layout.querySelectorAll(".editorial-kicker")) {
        if (/kiemelt mesterek/i.test(kicker.textContent.trim())) changeLabel(kicker, "Friss hirdetések");
      }
      for (const paragraph of layout.querySelectorAll("p")) {
        if (/nyilvános mesterprofil|nem jelenítünk nyilvános|profilok.*szünetel/i.test(paragraph.textContent)) {
          paragraph.dataset.huPublicObsoleteCopy = "true";
          paragraph.hidden = true;
        }
      }
    }
    if (!loaded) { loading ? showLoading(container) : failure ? showFailure(container) : null; return; }
    container.replaceChildren();
    if (!records.length) {
      const empty = text("div", "", "hu-public-state hu-public-state--empty");
      empty.setAttribute("role", "status");
      empty.append(text("strong", "Jelenleg nincs megjeleníthető jóváhagyott profil."), text("p", "A nyilvános profilok ellenőrzött adatokkal jelennek meg ezen az oldalon."));
      container.append(empty);
      return;
    }
    const cards = document.createElement("div"); cards.className = "hu-master-grid hu-master-grid--home";
    renderCards(sortedRows(records).slice(0, 8), cards);
    cards.querySelectorAll(".hu-master-card").forEach((card) => card.classList.add("hu-master-card--home"));
    container.append(cards);
    const note = text("p", "Szakemberek és külön jelölt, Szakmester saját céges hirdetések.", "hu-public-results__note");
    container.append(note);
  }
  function paintSearch() {
    const target = searchTarget();
    if (!target) return;
    const filters = collectFilters();
    const signature = `${loaded}|${loading}|${failure}|${dataRevision}|${JSON.stringify(filters)}`;
    if (target.dataset.huPaintSignature === signature) return;
    target.dataset.huPaintSignature = signature;
    target.replaceChildren();
    target.append(text("h2", "Jóváhagyott nyilvános profilok", "hu-public-results__title"));
    if (!loaded) {
      if (loading) showLoading(target); else if (failure) showFailure(target);
      return;
    }
    const main = document.querySelector("main[data-independent-master-filter],main.master-search");
    const copy = [
      [".master-search__lead", "Keressen szakma, alkategória, megye vagy irányítószám szerint a jóváhagyott nyilvános hirdetések között."],
      [".master-search__paused-pill", "Nyilvános hirdetések"],
      [".master-search__panel-footer > p", "A találatok a megadott szempontok szerint frissülnek. Az irányítószám településére is kereshet."],
    ];
    for (const [selector,value] of copy) {
      const item = main?.querySelector(selector);
      changeLabel(item, value);
    }
    const filtered = sortedRows(filterRecords(records, filters));
    const legacyStatus = document.querySelector("[data-testid='status-profiles-paused']");
    if (legacyStatus) {
      legacyStatus.dataset.huPublicLoadedStatus = "true";
      const replacement = ensureContainer(legacyStatus, "search-status");
      replacement.className = "hu-public-search-status";
      replacement.replaceChildren(
        text("strong", `${filtered.length} nyilvános találat`),
        text("span", filtered.length ? "Az eredmények megfelelnek a megadott szűrőknek." : "A szűrőkkel nem található jóváhagyott hirdetés.")
      );
    }
    const count = text("p", `${filtered.length} találat`, "hu-public-results__count");
    count.setAttribute("aria-live", "polite"); target.append(count);
    if (!filtered.length) {
      const empty = text("div", "", "hu-public-state hu-public-state--empty");
      empty.setAttribute("role", "status");
      empty.append(text("strong", "Ezekkel a szűrőkkel nincs találat."), text("p", "Próbáljon másik kategóriát, települést vagy keresőkifejezést."));
      target.append(empty); return;
    }
    const grid = document.createElement("div"); grid.className = "hu-master-grid";
    renderCards(filtered, grid); target.append(grid);
  }
  function sync() {
    pendingFrame = false;
    if (!isHome() && !isSearch()) { closeDialog(); return; }
    if (dialog && route().params.get("master") && String(route().params.get("master")) !== dialog.dataset.masterId) closeDialog();
    paintHome(); paintSearch();
    if (loaded) {
      const id = route().params.get("master");
      const record = id && records.find((item) => String(item.id) === String(id));
      if (!id) handledDeepLink = "";
      if (record && handledDeepLink !== String(record.id)) { handledDeepLink = String(record.id); openMaster(record); }
    }
  }
  function schedule() {
    if (pendingFrame) return;
    pendingFrame = true;
    requestAnimationFrame(sync);
  }
  async function load(force = false) {
    if (loading || loaded && !force) return;
    loading = true; failure = false; controller?.abort();
    controller = new AbortController();
    schedule();
    try {
      const response = await fetch(endpoint, { cache: "no-store", credentials: "same-origin", signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (payload?.ok !== true || !Array.isArray(payload.records)) throw new Error("Invalid public master payload");
      postcodes = Array.isArray(payload.postcodes) ? payload.postcodes : [];
      records = payload.records.filter((row) => row && row.id != null && ["master", "platform"].includes(row.kind));
      const snapshot = JSON.stringify(records);
      if (snapshot !== recordSnapshot) { recordSnapshot = snapshot; dataRevision++; }
      loaded = true; failure = false;
    } catch (error) {
      if (error?.name !== "AbortError") { failure = true; loaded = false; }
    } finally { loading = false; schedule(); }
  }
  function contextSignature() {
    const filters = collectFilters();
    return `${location.pathname}|${location.hash}|${JSON.stringify(filters)}|${isHome()}|${isSearch()}`;
  }
  function watchContext() {
    const next = contextSignature();
    if (next !== lastContext) { lastContext = next; schedule(); }
  }
  const observer = new MutationObserver((mutations) => {
    if (mutations.some((m) => [...m.addedNodes, ...m.removedNodes].some((n) =>
      !(n instanceof Element && (n.matches(`[${own}]`) || n.closest(`[${own}]`)))
    ))) schedule();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("input", () => { window.setTimeout(watchContext, 0); }, true);
  document.addEventListener("change", () => { window.setTimeout(watchContext, 0); }, true);
  window.addEventListener("hashchange", watchContext);
  window.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest(".hu-master-card__open");
    if (!button) return;
    const card = button.closest(".hu-master-card");
    const record = records.find(item => String(item.id) === card?.dataset.masterId);
    if (record) { event.preventDefault(); event.stopImmediatePropagation(); openMaster(record); }
  }, true);
  document.addEventListener("click", event => {
    if (!(event.target instanceof Element) || event.target.closest("a,button,input,select")) return;
    const card = event.target.closest("[data-platform-category-ad-id]");
    if (!card) return;
    const record = records.find(item => item.id === `platform:${card.dataset.platformCategoryAdId}`);
    if (record) { event.preventDefault(); openMaster(record); }
  }, true);
  window.addEventListener("popstate", watchContext);
  window.setInterval(watchContext, 500);
  window.setInterval(() => { if (!document.hidden && (isHome() || isSearch())) load(true); }, 60000);
  const styles = document.createElement("link");
  styles.rel = "stylesheet";
  const styleUrl = new URL("../css/hu-public-repair.css", script?.src || location.href);
  const styleVersion = script?.src && new URL(script.src).searchParams.get("v");
  if (styleVersion) styleUrl.searchParams.set("v",styleVersion);
  styles.href = script?.dataset.styles || styleUrl.href;
  styles.dataset.huPublicRepairCss = "1";
  if (![...document.querySelectorAll('link[rel="stylesheet"]')].some(link=>link.href===styles.href)) document.head.append(styles);
  lastContext = contextSignature();
  load();
})();

/* Live premium master dialog. Public selected-ID projection only; no onboarding/account requests. */
(() => {
  "use strict";
  if (window.__smPremiumPublicInstalled || !window.HuAdDetail?.mount) return;
  window.__smPremiumPublicInstalled = true;
  let baseMount = window.HuAdDetail.mount;
  const scriptUrl = document.currentScript?.src || new URL("js/hu-public-repair.js", document.baseURI).href;
  const endpoint = new URL("../php/hu-public-masters.php", scriptUrl);
  const days = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
  const node = (tag, name, value) => {
    const element = document.createElement(tag);
    if (name) element.className = name;
    if (value != null) element.textContent = String(value);
    return element;
  };
  const minutes = value => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value || "")
    ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3)) : null;
  function schedule(record) {
    const source = Array.isArray(record.openingHours) ? record.openingHours : [];
    return days.map((_, day) => {
      const value = source.find(item => item && item.day === day);
      if (!value) return null;
      if (value.closed === true) return { day, closed: true };
      const from = minutes(value.from), to = minutes(value.to);
      return from !== null && to !== null && from !== to ? { day, from, to, label: `${value.from} – ${value.to}`, closed: false } : null;
    });
  }
  function openingStatus(week, date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
    const part = type => parts.find(value => value.type === type)?.value;
    const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(part("weekday"));
    const time = Number(part("hour")) * 60 + Number(part("minute"));
    const current = week[day], previous = week[(day + 6) % 7];
    const overnight = previous && !previous.closed && previous.from > previous.to && time < previous.to;
    if (overnight || (current && !current.closed && (current.from < current.to ? time >= current.from && time < current.to : time >= current.from))) return "NYITVA";
    if (!current) return "A mai nyitvatartás nincs megadva";
    return "JELENLEG ZÁRVA";
  }
  function decorate(dialog, record, signal) {
    dialog.classList.add("hu-master-dialog--premium");
    const color = (value, fallback) => /^#[a-f\d]{6}$/i.test(value || "") ? value : fallback;
    dialog.style.setProperty("--master-primary", color(record.colors?.primaryColor, "#F1C40F"));
    dialog.style.setProperty("--master-secondary", color(record.colors?.secondaryColor, "#1A1A1A"));
    const shell = dialog.querySelector(".hu-ad-detail"), hero = dialog.querySelector(".hu-ad-detail__hero");
    const content = dialog.querySelector(".hu-ad-detail__content");
    if (!shell || !hero || !content) return;
    const country = content.querySelector(".hu-ad-detail__country-platform");
    if (country) shell.insertBefore(country, hero);
    const close = dialog.querySelector(".hu-master-dialog__close");
    if (close) { close.textContent = "×"; hero.append(close); }
    const sections = Array.from(content.children);
    const left = node("div", "hu-premium-left"), right = node("div", "hu-premium-right");
    sections.forEach(section => {
      const title = section.querySelector("h3")?.textContent || "";
      (/Kapcsolat|Munkaidő|Nyitvatartás|Elérhetős|kategória|nyilvános adatai|Elhelyezkedés/i.test(title) ? left : right).append(section);
    });
    content.append(left, right);
    let hours = sections.find(section => /^(?:Munkaidő|Nyitvatartás)$/.test(section.querySelector("h3")?.textContent || ""));
    if (!hours) {
      hours = node("section", "hu-ad-detail__section");
      hours.append(node("h3", "hu-ad-detail__section-title", "Nyitvatartás"));
      left.prepend(hours);
    }
    // Keep the existing free-text working-hours information, but replace legacy derived status/table.
    const legacyText = node("p", "hu-ad-detail__hours-note", [record.workingHours?.weekday, record.workingHours?.weekend].filter(Boolean).join(" · "));
    const title = hours.querySelector("h3");
    hours.replaceChildren(title || node("h3", "hu-ad-detail__section-title", "Nyitvatartás"));
    const week = schedule(record), table = node("table", "hu-premium-hours");
    table.setAttribute("aria-label", "Heti nyitvatartás, magyarországi helyi idő szerint");
    const body = node("tbody");
    days.forEach((label, index) => {
      const row = node("tr"), heading = node("th", "", label), entry = week[index];
      heading.scope = "row";
      row.append(heading, node("td", "", entry ? entry.closed ? "ZÁRVA" : entry.label : "Nincs megadva"));
      body.append(row);
    });
    table.append(body);
    const status = node("p", "hu-premium-open-status");
    status.setAttribute("aria-live", "polite");
    const refresh = () => { status.textContent = openingStatus(week); status.dataset.open = String(status.textContent === "NYITVA"); };
    refresh();
    const hoursTimer = setInterval(refresh, 60000);
    signal.addEventListener("abort", () => clearInterval(hoursTimer), { once: true });
    hours.append(status, table);
    if (legacyText.textContent) hours.append(legacyText);
    const thumbs = Array.from(dialog.querySelectorAll(".hu-ad-detail__thumbnails button"));
    if (thumbs.length > 1) {
      let paused = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
      let index = 0;
      thumbs.forEach((button, i) => button.addEventListener("click", () => { index = i; }, { signal }));
      const pause = node("button", "hu-premium-gallery-pause");
      pause.type = "button";
      const label = () => { pause.textContent = paused ? "Képek automatikus váltása" : "Képváltás szüneteltetése"; pause.setAttribute("aria-pressed", String(paused)); };
      label();
      pause.addEventListener("click", () => { paused = !paused; label(); }, { signal });
      thumbs[0].closest("section")?.append(pause);
      const timer = setInterval(() => { if (!paused && !document.hidden && dialog.open) { index = (index + 1) % thumbs.length; thumbs[index].click(); } }, 5000);
      signal.addEventListener("abort", () => clearInterval(timer), { once: true });
    }
  }
  function init(target, record, options = {}) {
    const dialog = typeof target === "string" ? document.querySelector(target) : target;
    if (!(dialog instanceof HTMLDialogElement)) return () => {};
    if (!["master", "platform"].includes(record?.kind)) return baseMount(dialog, record, options);
    const lifecycle = new AbortController(), { signal } = lifecycle;
    let mountedCleanup = null;
    const shell = node("div", "hu-master-dialog__shell");
    const message = node("p", "hu-premium-load-message", "A kiválasztott hirdetés nyilvános adatainak betöltése…");
    message.setAttribute("role", "status");
    const close = node("button", "hu-master-dialog__close", "×");
    close.type = "button"; close.setAttribute("aria-label", "Hirdetés bezárása");
    close.addEventListener("click", () => options.close?.(), { signal });
    dialog.dataset.masterId = String(record.id);
    dialog.classList.add("hu-master-dialog--premium");
    dialog.setAttribute("aria-label", "Szakmester hirdetés");
    shell.append(close, message); dialog.replaceChildren(shell);
    const load = async () => {
      const url = new URL(endpoint);
      url.searchParams.set("id", record.id);
      try {
        const response = await fetch(url, { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal });
        const result = await response.json();
        if (!response.ok || result.ok !== true || !result.record || String(result.record.id) !== String(record.id) || result.country !== "hu") {
          throw new Error("A hirdetés már nem nyilvános, vagy jelenleg nem érhető el.");
        }
        if (signal.aborted || !dialog.isConnected) return;
        mountedCleanup = baseMount(dialog, result.record, options);
        decorate(dialog, result.record, signal);
        dialog.querySelector(".hu-master-dialog__close")?.focus();
      } catch (error) {
        if (signal.aborted) return;
        message.textContent = error?.message?.includes("nem nyilvános") ? error.message : "A hirdetés betöltése nem sikerült. Kérjük, próbálja újra.";
        const retry = node("button", "hu-button", "Újrapróbálás");
        retry.type = "button";
        retry.addEventListener("click", () => { retry.remove(); message.textContent = "Betöltés…"; load(); }, { signal, once: true });
        shell.append(retry);
      }
    };
    load();
    const cleanup = () => { lifecycle.abort(); mountedCleanup?.(); };
    dialog.addEventListener("close", cleanup, { once: true, signal });
    return cleanup;
  }
  window.SMMasterModalComponent = { init, schedule, openingStatus };
  const premiumMount = (dialog, record, options) => init(dialog, record, options);
  // Older entry pages/bootstrap loaders can execute the native bundle a second time.
  // Keep one premium owner while accepting refreshed native renderers, including cached legacy ones.
  Object.defineProperty(window.HuAdDetail, "mount", {
    configurable: true,
    enumerable: true,
    get: () => premiumMount,
    set: renderer => { if (typeof renderer === "function" && renderer !== premiumMount) baseMount = renderer; },
  });
})();
