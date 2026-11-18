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
        const slots=entry=>entry&&!entry.closed
          ?(Array.isArray(entry.sessions)?entry.sessions:[entry])
            .map(slot=>({from:time(slot?.from),to:time(slot?.to)}))
            .filter(slot=>slot.from!==null&&slot.to!==null&&slot.from!==slot.to).sort((a,b)=>a.from-b.from):[];
        const currentSlots=slots(current);
        const open=currentSlots.some(slot=>slot.from<slot.to?minutes>=slot.from&&minutes<slot.to:minutes>=slot.from)
          ||slots(previous).some(slot=>slot.from>slot.to&&minutes<slot.to);
        const later=currentSlots.find(slot=>slot.from>minutes);
        const pause=later&&currentSlots.some(slot=>slot.from<slot.to&&slot.to<=minutes);
        const clock=value=>`${String(Math.floor(value/60)).padStart(2,"0")}:${String(value%60).padStart(2,"0")}`;
        let next="";
        if(!open)for(let offset=0;offset<8;offset++){
          const candidate=week.find(row=>row.day===(day+offset)%7);
          const start=slots(candidate).find(slot=>offset>0||slot.from>minutes);
          if(start){
            next=` · Következő nyitás: ${offset===0?"ma":offset===1?"holnap":days[candidate.day]} ${clock(start.from)}`;break;
          }
        }
        board.textContent=open?"NYITVA":pause?`SZÜNET – nyitás ${clock(later.from)}`:!current?"A mai nyitvatartás nincs megadva":`JELENLEG ZÁRVA${next}`;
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
      const mapButton = make("button", "hu-ad-detail__load-map btn-gold", "Térkép betöltése");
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
    const submit = make("button", "hu-ad-detail__submit btn-gold", "Üzenet elküldése");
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
  window.HuAdDetail.nativeMount = mount;
})();
