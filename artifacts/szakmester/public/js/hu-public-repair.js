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
      const automaticMap = record.kind === "platform" && google.isSample === true;
      const mapButton = automaticMap ? null : make("button", "hu-ad-detail__load-map btn-gold", "Térkép betöltése");
      const loadMap = () => {
        if (google.consent !== true || googleSection.querySelector("iframe")) return;
        const mapUrl = new URL("https://www.google.com/maps");
        mapUrl.searchParams.set("q", mapQuery);
        mapUrl.searchParams.set("output", "embed");
        const sanitized = safeWebUrl(mapUrl.href);
        if (!sanitized) return;
        const frame = make("iframe", "hu-ad-detail__map-frame");
        frame.src = sanitized;
        frame.title = "A hirdetés helyszínének Google-térképe";
        frame.loading = automaticMap ? "eager" : "lazy";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.setAttribute("allowfullscreen", "");
        if (mapButton) {
          mapButton.disabled = true;
          mapButton.textContent = "A térkép betöltve";
        }
        googleSection.append(frame);
      };
      if (automaticMap) loadMap();
      else {
        googleSection.append(make("p", "hu-ad-detail__google-note", "A térképet csak a gomb megnyomása után töltjük be."));
        mapButton.type = "button";
        mapButton.addEventListener("click", loadMap, { signal });
        googleSection.append(mapButton);
      }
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
    if(record.isTest===true){
      inquiry.querySelector(".hu-ad-detail__section-title").textContent="Kapcsolat a Szakmesterrel";
      const contact=make("a","hu-ad-detail__contact-link","Kapcsolatfelvétel");
      contact.href=new URL("/kapcsolat",options.canonicalUrl||window.location.href).href;
      inquiry.append(contact);
    }else inquiry.append(form);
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

/* Account-bound favorites: same private account session, real CSRF-protected server writes. */
(() => {
  "use strict";
  if (window.SMMasterFavorites) return;
  const script = document.currentScript;
  const endpoint = new URL("../php/szakmester_favorit_motor.php", script?.src || document.baseURI);
  let state = { authenticated: false, savedIds: [] }, flight = null, generation = 0;
  const buttons = new Set();
  const el = (tag, cls, value) => { const n=document.createElement(tag); if(cls)n.className=cls; if(value!=null)n.textContent=value; return n; };
  const feedback = (button, message, login = false) => {
    const root=button.closest("dialog") || button.closest(".sm-master-card") || button.parentElement;
    let status=root.querySelector(".sm-favorite-feedback");
    if(!status){status=el("p","sm-favorite-feedback");status.setAttribute("role","status");root.append(status);}
    status.replaceChildren(document.createTextNode(message));
    if(login){const a=el("a","","Belépés a fiókba");a.href=new URL("../master/dashboard.php",endpoint).href;status.append(document.createTextNode(" "),a);}
  };
  function sync() {
    buttons.forEach(button=>{
      if(!button.isConnected && button.dataset.wasConnected==="1"){buttons.delete(button);return;}
      if(button.isConnected)button.dataset.wasConnected="1";
      const saved=state.savedIds.includes(button.dataset.favoriteAdId);
      button.classList.toggle("active",saved);
      button.setAttribute("aria-pressed",String(saved));
      button.setAttribute("aria-label",saved?"Mester eltávolítása az elmentett mesterek közül":"Mester mentése a saját fiókba");
      button.title=button.getAttribute("aria-label");
    });
    window.dispatchEvent(new window.CustomEvent("sm-master-favorites-changed",{detail:{authenticated:state.authenticated,savedIds:[...state.savedIds]}}));
  }
  async function load(force=false) {
    if(flight&&!force)return flight;
    const current=++generation;
    if(force){state={authenticated:false,savedIds:[]};sync();}
    flight=(async()=>{
      const response=await fetch(endpoint,{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}});
      const body=await response.json();
      if(!response.ok||body.ok!==true||!Array.isArray(body.savedIds))throw Error(body.error||"A kedvencek betöltése nem sikerült.");
      if(current===generation){state=body;sync();}
      return body;
    })().finally(()=>{if(current===generation)flight=null;});
    return flight;
  }
  async function save(adId,saved) {
    if(!state.authenticated||!state.csrfToken)await load();
    if(!state.authenticated)throw Object.assign(Error("A kedvencek mentéséhez jelentkezzen be."),{login:true});
    const accountId=state.accountId,current=generation;
    const response=await fetch(endpoint,{method:"POST",credentials:"same-origin",cache:"no-store",
      headers:{"Content-Type":"application/json",Accept:"application/json"},
      body:JSON.stringify({adId,saved,csrfToken:state.csrfToken})});
    const body=await response.json();
    if(!response.ok||body.ok!==true||!Array.isArray(body.savedIds)){
      if(response.status===401||response.status===403)await load(true);
      throw Object.assign(Error(body.error||"A mentés nem sikerült."),{login:response.status===401});
    }
    if(current!==generation||body.accountId!==accountId){await load(true);throw Error("A fiók megváltozott. Ellenőrizze a kedvenceket.");}
    state=body;sync();return body;
  }
  function createButton(adId) {
    const button=el("button","sm-fav-btn");
    button.type="button";button.dataset.favoriteAdId=String(adId);button.setAttribute("aria-pressed","false");
    button.setAttribute("aria-label","Mester mentése a saját fiókba");
    button.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
    buttons.add(button);sync();
    load().catch(()=>{}); // The explicit error is displayed when a save is requested, never a false success.
    button.addEventListener("click",async event=>{
      event.stopPropagation();if(button.disabled)return;button.disabled=true;
      try {
        await load();
        const saved=!state.savedIds.includes(String(adId));await save(String(adId),saved);
        feedback(button,saved?"Elmentve a saját fiók „Elmentett mesterek” listájába.":"Eltávolítva az elmentett mesterek közül.");
      } catch(error){feedback(button,error.message,!!error.login);}
      finally{button.disabled=false;}
    });
    return button;
  }
  async function mountSaved(container) {
    container.replaceChildren(el("p","","Elmentett mesterek betöltése…"));
    try {
      const url=new URL(endpoint);url.searchParams.set("action","list");
      const response=await fetch(url,{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}});
      const body=await response.json();
      if(!response.ok||body.ok!==true)throw Error(body.error||"A lista nem tölthető be.");
      state=body;sync();container.replaceChildren();
      if(!body.authenticated){container.append(el("p","","Az elmentett mesterek megtekintéséhez jelentkezzen be a saját fiókjába."));return;}
      const grid=el("div","sm-saved-master-grid");
      for(const record of body.records||[]){
        const card=el("article","sm-saved-master-card");
        const link=el("a","sm-saved-master-link");
        const url=new URL(record.publicUrl,location.origin);
        if(url.protocol!=="https:"||!["szakmester.hu","www.szakmester.hu"].includes(url.hostname))continue;
        link.href=new URL(url.pathname+url.search+url.hash,location.origin).href;
        if(record.imageUrl){const image=el("img");const imageUrl=new URL(record.imageUrl,location.origin);if(["https:","http:"].includes(imageUrl.protocol)){image.src=imageUrl.href;image.alt=record.name;image.loading="lazy";link.append(image);}}
        link.append(el("strong","",record.name),el("span","",record.category||""));
        const remove=el("button","","Eltávolítás");remove.type="button";
        remove.addEventListener("click",async()=>{remove.disabled=true;try{await save(record.id,false);await mountSaved(container);}catch(error){remove.disabled=false;container.append(el("p","",error.message));}});
        card.append(link,remove);grid.append(card);
      }
      for(const id of body.unavailableIds||[]){
        const row=el("article","sm-saved-master-card");row.append(el("p","","Ez a korábban elmentett hirdetés már nem nyilvános."));
        const remove=el("button","","Eltávolítás");remove.type="button";
        remove.addEventListener("click",async()=>{remove.disabled=true;try{await save(id,false);await mountSaved(container);}catch(error){remove.disabled=false;container.append(el("p","",error.message));}});
        row.append(remove);grid.append(row);
      }
      container.append(grid);
      if(!grid.childElementCount)container.append(el("p","","Még nincs elmentett mestere. A hirdetéseknél a szívvel menthet."));
    }catch(error){container.replaceChildren(el("p","",error.message));const retry=el("button","","Újrapróbálás");retry.type="button";retry.addEventListener("click",()=>mountSaved(container),{once:true});container.append(retry);}
  }
  window.SMMasterFavorites={createButton,load,save,mountSaved};
  window.addEventListener("focus",()=>{load(true).catch(()=>{});});
  const dashboard=document.querySelector("[data-saved-masters]");
  if(dashboard){mountSaved(dashboard);window.addEventListener("focus",()=>mountSaved(dashboard));}
})();

/* HU-only public master search and profile dialog. Load after the Szakmester page bundle. */
(() => {
  "use strict";
  if (window.__huPublicRepairInstalled) return;
  const host = location.hostname.toLowerCase();
  const script = document.currentScript;
  if (host !== "szakmester.hu" && host !== "www.szakmester.hu" && script?.dataset.preview !== "hu") return;
  window.__huPublicRepairInstalled = true;
  const sharedMasterPage = !!document.querySelector("[data-hu-shared-master]");

  const endpoint = script?.dataset.endpoint || new URL("../../php/hu-public-masters.php", script?.src || location.href).href;
  const categoriesEndpoint = script?.dataset.categories || new URL("../data/categories.json", script?.src || location.href).href;
  const previewBase = script?.dataset.preview === "hu" ? new URL("../",script.src).pathname.replace(/\/$/,"") : "";
  const own = "data-hu-public-repair";
  const norm = (value) => String(value ?? "").trim().toLocaleLowerCase("hu-HU")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const slug = (value) => norm(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  let records = [];
  const cardRecords=new Map(),cardRequests=new Map();
  let indexedSearch=false,publicationRevision="",cardRevision=0,cardFailure="",indexHasSearchText=false;
  let dataRevision = 0;
  let recordSnapshot = "";
  let handledDeepLink = "";
  let postcodes = [];
  let categoryCatalog = [];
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
    const record = dialog?.__huPublicProfileView?.record;
    const shareData = record && window.HuAdvertiserProfile?.sharePayload
      ? window.HuAdvertiserProfile.sharePayload(record, canonicalUrl(record))
      : { title: payload.title || "Szakmester.hu", text: payload.text || "", url: payload.url || location.href };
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
    article.className = "hu-master-card sm-master-card";
    const logo = record.kind === "platform" || record.imageType === "logo";
    if (logo) article.classList.add("hu-master-card--logo");
    article.dataset.masterId = String(record.id);
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "hu-master-card__open sm-card-btn btn-gold";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.textContent = "Adatlap megnyitása";
    const publicLink = text("a", "Megosztható hirdetési adatlap", "hu-public-results__note");
    publicLink.href="https://www.szakmester.hu/hirdetes.php?type=master&id="+encodeURIComponent(record.id);
    publicLink.target="_blank";publicLink.rel="noopener";
    const header = text("div", "", "sm-card-header");
    const imageUrl = safeUrl(record.imageUrl);
    if (imageUrl) {
      const image = document.createElement("img");
      image.className = "hu-master-card__image sm-card-avatar";
      image.src = imageUrl;
      image.alt = record.name ? `${record.name} ${logo ? "logója" : "bemutatkozó képe"}` : "";
      image.loading = "lazy"; image.decoding = "async";
      header.append(image);
    } else {
      const monogram = text("span", String(record.name || "S").trim().split(/\s+/).slice(0,2).map(part=>part[0]).join("").toLocaleUpperCase("hu-HU"), "hu-master-card__monogram sm-card-avatar");
      monogram.setAttribute("aria-hidden", "true"); header.append(monogram);
    }
    const identity = text("div", "", "sm-card-identity");
    identity.append(text("h3", record.name || "Szakember", "hu-master-card__name sm-card-name"),
      text("p", record.category || "", "sm-card-profession"));
    header.append(identity);
    if (window.SMMasterFavorites) header.append(window.SMMasterFavorites.createButton(record.id));
    const body = text("div", "", "hu-master-card__copy sm-card-meta");
    const badge = text("span", record.isTest === true ? "Szakmester saját bemutatóhirdetése" : record.kind === "platform" ? "Szakmester saját céges hirdetése" : record.kind === "worker" ? "Jóváhagyott munkakereső" : "Jóváhagyott szakember", "hu-master-card__badge");
    const meta = text("span", [...new Set([record.city, record.county].filter(Boolean))].join(" · "), "hu-master-card__meta");
    const summary = text("span", record.description || "", "hu-master-card__summary");
    body.append(badge, meta);
    if (record.isTest === true) {
      article.dataset.isTest = "true";
      body.append(text("span", `Hirdető országa: ${record.originCountryName || "Magyarország"} · származási település: ${record.originCity || record.city}`, "hu-master-card__meta"));
    }
    if (summary.textContent) body.append(summary);
    if (record.kind === "platform") {
      const preview = text("span","","hu-master-card__public-preview");
      for (const [label,value] of [["Telefon",record.phone],["E-mail",record.email],["Weboldal",record.website]]) {
        if (value) preview.append(text("span",`${label}: ${value}`));
      }
      if (preview.childElementCount) body.append(preview);
    }
    const footer = text("div", "", "sm-card-footer");
    const status = text("span", "Nyitvatartás nincs megadva", "sm-status-badge");
    status.dataset.state = "unknown";
    window.SMMasterModalComponent?.registerCardStatus?.(status, record);
    footer.append(status, trigger);
    const feedback = text("p", "", "sm-favorite-feedback");
    feedback.setAttribute("role", "status");
    trigger.addEventListener("click", () => window.HuPublicRepair.openMaster(record));
    article.append(header, body, footer, feedback);
    article.addEventListener("click", event => {
      if (!event.target.closest("a,button,input,select,textarea")) window.HuPublicRepair.openMaster(record);
    });
    article.append(publicLink);
    // Keep origin metadata on cards rendered through lexical (unwrapped) calls too.
    article.dataset.adOriginCountry = record.originCountryName || record.originCountry || record.originCountryCode || "";
    article.dataset.adOriginCountryCode = record.originCountryCode || "";
    window.HuAdCardPresentation?.decorate(article, record,
      record.kind === "worker" ? "worker" : record.kind === "platform" ? "company" : "master");
    return article;
  }
  function renderCards(rows, container, append = false) {
    if (!container) return;
    if (!append) container.replaceChildren();
    rows.forEach((record) => container.append(makeCard(record)));
  }
  window.HuPublicRepair.renderCards = renderCards;

  function knownRecord(id) {
    return cardRecords.get(String(id))||records.find(item=>String(item.id)===String(id));
  }
  function requestCardRecords(rows) {
    const missing=rows.filter(row=>!cardRecords.has(String(row.id)));
    if(!indexedSearch||!missing.length)return Promise.resolve(rows.map(row=>cardRecords.get(String(row.id))||row));
    const ids=missing.slice(0,20).map(row=>String(row.id)),epoch=publicationRevision,key=epoch+"|"+JSON.stringify(ids);
    let pending=cardRequests.get(key);
    if(!pending){
      const url=new URL(endpoint,location.href);url.searchParams.set("view","cards");url.searchParams.set("ids",JSON.stringify(ids));
      pending=fetch(url.href,{cache:"no-store",credentials:"same-origin"}).then(async response=>{
        const payload=await response.json();
        if(!response.ok||payload.ok!==true||!Array.isArray(payload.records))throw Error("A hirdetések nem tölthetők be.");
        if(epoch!==publicationRevision)throw new DOMException("Elavult hirdetési kérés","AbortError");
        const allowed=new Set(ids);
        if(payload.records.length!==ids.length||payload.records.some(row=>!allowed.has(String(row.id))))throw Error("Egy hirdetés már nem elérhető.");
        payload.records.forEach(row=>cardRecords.set(String(row.id),row));
        cardRevision++;
      }).finally(()=>cardRequests.delete(key));
      cardRequests.set(key,pending);
    }
    return pending.then(()=>requestCardRecords(rows));
  }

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
    if(record.__huIndexOnly){
      return requestCardRecords([record]).then(rows=>openMaster(rows[0])).catch(()=>{
        const target=searchTarget();if(target)showFailure(target);
      });
    }
    if(record.isTest===true)record={...record,kind:"platform",inquiryAvailable:false};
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
  window.HuPublicRepair.getMasterNavigation = id => {
    // Keep the exact filtered search order, including results not yet expanded.
    let rows = filterRecords(records, collectFilters());
    let index = rows.findIndex(row => String(row.id) === String(id));
    if (index < 0) {
      rows = records;
      index = rows.findIndex(row => String(row.id) === String(id));
    }
    return {
      previous: index > 0 ? rows[index - 1] : null,
      next: index >= 0 && index < rows.length - 1 ? rows[index + 1] : null,
    };
  };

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
      box = document.createElement("div");
      box.className = "hu-public-results";
      box.dataset.huPublicRepair = "results";
      box.setAttribute("aria-labelledby", "hu-public-results-title");
    }
    const form=main.querySelector(".hu-map-activity--masters .nmf-form");
    if(form){
      const group=form.closest(".network-map-finder");
      if(group){
        const label="Találatok a keresésre";let heading=group.querySelector(".nmf-title");
        const headingTag=window.HuApprovedCopyHead?.()?.path?.startsWith("/szakmesterek_")?"H2":"H1";
        if(heading&&heading.tagName!==headingTag){const mainHeading=document.createElement(headingTag.toLowerCase());for(const attr of heading.attributes)mainHeading.setAttribute(attr.name,attr.value);mainHeading.textContent=heading.textContent;heading.replaceWith(mainHeading);heading=mainHeading;}
        if(group.dataset.huUnifiedMasterSearch!=="true")group.dataset.huUnifiedMasterSearch="true";
        if(group.getAttribute("aria-label")!==label)group.setAttribute("aria-label",label);
        if(heading){
          if(heading.id!=="hu-public-results-title")heading.id="hu-public-results-title";
          if(heading.textContent!==label)heading.textContent=label;
        }
      }
      if(box.previousElementSibling!==form)form.insertAdjacentElement("afterend",box);
    }else if(!box.isConnected){
      const guide=main.querySelector(".master-search__guide");
      if(guide?.parentElement)guide.before(box);else main.append(box);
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
      const matchesControl = (input) => {
        const descriptor = `${input.name || ""} ${input.id || ""} ${input.dataset.testid || ""} ${input.getAttribute("aria-label") || ""}`;
        if (input.type === "search" && /subcategory|alkategoria/i.test(descriptor)) return false;
        if (keys[0] === "category" && /subcategory|alkategoria|category.?group|szakcsoport/i.test(descriptor)) return false;
        return controls.test(descriptor);
      };
      const el = all.find((input) => input.hasAttribute && input.hasAttribute("data-hu-map-filter") && matchesControl(input))
        || all.find(matchesControl);
      if (el && keys[0] === "postcode") {
        el.dataset.huPostcodeFilter = "";
        if (!el.dataset.testid) el.dataset.testid = "master-postcode-filter";
      }
      if (el && keys[0] === "categoryGroup") {
        el.dataset.huCategoryGroupFilter = "";
      }
      return el ? el.value : param || "";
    };
    return {
      category: valueBy(["category", "categoryId", "categorySlug", "profession"], /category|szakma|profession/i),
      categoryGroup: valueBy(["categoryGroup", "category_group", "group"], /category.?group|szakcsoport/i),
      subcategory: valueBy(["subcategory", "subcategoryId", "subcategorySlug"], /subcategory|alkategoria/i),
      city: valueBy(["city", "varos", "telepules"], /city|varos|telepules/i),
      county: valueBy(["county", "megye"], /county|megye/i),
      company: valueBy(["company", "companyName", "cegnev"], /company|cegnev|cégnév/i),
      postcode: valueBy(["postcode", "zip", "zipCode", "postalCode"], /postcode|zip-code|postal-code/i),
      search: valueBy(["q", "search", "query", "name"], /(^|[\s_-])(q|search|query|name|kereses|nev)([\s_-]|$)/i),
    };
  }
  function matchesTerm(values, term, exactNumeric = false) {
    if (!term) return true;
    const candidates = [term, ...String(term).split(":")].map((value) => norm(value)).filter(Boolean);
    return values.some((value) => {
      const v = norm(typeof value === "object" ? value?.name || value?.label || value?.slug || value?.id : value);
      return v && candidates.some((candidate) => {
        if(exactNumeric&&(/^\d+$/.test(v)||/^\d+$/.test(candidate)))return v===candidate;
        return v === candidate || slug(v) === slug(candidate) || v.includes(candidate) || candidate.includes(v);
      });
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
    const companyTerm=norm(filters.company);
    const places = filters.postcode ? postcodes.filter(place => String(place.zip || "").startsWith(filters.postcode)) : [];
    const groupCategoryKeys = filters.categoryGroup ? categoryCatalog.filter((item) => item.group === filters.categoryGroup)
      .flatMap((item) => [item.id, item.slug, item.name].map(String)) : [];
    const groupCategoryIndex=new Set(groupCategoryKeys.flatMap(key=>[norm(key),slug(key)]));
    return rows.filter((record) => {
      if(companyTerm&&![record.companyName,record.company,record.name].some(value=>typeof value==="string"&&norm(value).includes(companyTerm)))return false;
      const aliases = Array.isArray(record.aliases) ? record.aliases : record.aliases ? [record.aliases] : [];
      const categoryValues = [record.category, record.categorySlug, record.categoryId, record.parentSlug, ...aliases];
      const subcategories = Array.isArray(record.subcategories) ? record.subcategories : [];
      const subValues = subcategories.flatMap(item => typeof item === "object" && item ? [item.id,item.slug,item.name] : [item]);
      if (record.parentSlug) subValues.push(record.categoryId,record.categorySlug,record.category,...aliases);
      const subParts = String(filters.subcategory || "").split(":");
      const selectedSub = subParts.pop();
      const subParent = subParts.join(":");
      const recordCategoryKeys = [record.categoryId,record.categorySlug,record.category,record.parentSlug,...aliases].filter(Boolean).map(String);
      const groupMatches = !filters.categoryGroup || recordCategoryKeys.some(key=>groupCategoryIndex.has(norm(key))||groupCategoryIndex.has(slug(key)))
        || matchesTerm([record.categoryGroup,record.group],filters.categoryGroup,true);
      const declaredZips = [record.zip, ...(Array.isArray(record.zipCodes) ? record.zipCodes : [])]
        .map(value => String(value || "").replace(/\D/g, "")).filter(Boolean);
      const postcodeMatches = !filters.postcode || (declaredZips.length
        ? declaredZips.some(zip => zip.startsWith(filters.postcode))
        : places.some(place => matchesLocation([record.city], place.city)));
      return matchesTerm(categoryValues, filters.category,true)
        && groupMatches
        && postcodeMatches
        && matchesTerm(categoryValues, subParent,true)
        && matchesTerm(subValues, selectedSub,true)
        && matchesLocation([record.city], filters.city)
        && matchesLocation([record.county], filters.county)
        && matchesTerm([record.name, record.category, record.city, record.county, record.description, ...subcategories], filters.search);
    });
  }
  function dispatchSearchSnapshot(rows, filters) {
    const safeRows = rows.map((record) => ({
      id: String(record.id), kind: record.kind, name: record.name, title: record.title,
      category: record.category, categorySlug: record.categorySlug, parentSlug: record.parentSlug,
      categoryId: record.categoryId, city: record.city, county: record.county, zip: record.zip,
      approvedAt: record.approvedAt, firstPublishedAt: record.firstPublishedAt,
      isTest: record.isTest === true, isFictional: record.isFictional === true,
      isRealMember: record.isRealMember, countInRealStatistics: record.countInRealStatistics,
      subcategories: record.subcategories,
    }));
    window.dispatchEvent(new CustomEvent("hu:master-search-snapshot", {
      detail: { path: route().path, rows: safeRows, filters: { ...filters }, generatedAt: new Date().toISOString() },
    }));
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
  function searchPaintSignature(filters) {
    return `${loaded}|${loading}|${failure}|${dataRevision}|${cardRevision}|${JSON.stringify(filters)}`;
  }
  function paintSearch() {
    const target = searchTarget();
    if (!target) return;
    const filters = collectFilters();
    const signature = searchPaintSignature(filters);
    if (target.dataset.huPaintSignature === signature) return;
    target.dataset.huPaintSignature = signature;
    target.replaceChildren();
    if(!target.closest('[data-hu-unified-master-search="true"]')){
      const heading=text(window.HuApprovedCopyHead?.()?.path?.startsWith("/szakmesterek_")?"h2":"h1", "Találatok a keresésre", "hu-public-results__title");
      heading.id="hu-public-results-title";target.append(heading);
    }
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
    const filtered = filterRecords(records, filters);
    const filterKey = JSON.stringify(filters);
    if (target.dataset.huPaginationFilter !== filterKey) {
      target.dataset.huPaginationFilter = filterKey;
      target.dataset.huVisibleRows = "20";
      cardFailure="";
    }
    dispatchSearchSnapshot(filtered, filters);
    const realMasterCount = filtered.filter(row => row && row.kind !== "platform" && row.isTest !== true).length;
    const demoOnly = filtered.length > 0 && realMasterCount === 0;
    const countSuffix = demoOnly ? "bemutatóhirdetés (0 regisztrált mesterprofil)" : "hirdetés";
    const legacyStatus = document.querySelector("[data-testid='status-profiles-paused']");
    if (legacyStatus) {
      legacyStatus.dataset.huPublicLoadedStatus = "true";
      const replacement = ensureContainer(legacyStatus, "search-status");
      replacement.className = "hu-public-search-status";
      replacement.replaceChildren(
        text("strong", demoOnly ? `${filtered.length} Szakmester bemutatóhirdetés (0 regisztrált mesterprofil)` : `${filtered.length} nyilvános találat`),
        text("span", demoOnly ? "Jelenleg a platform saját bemutatóhirdetései láthatók; valódi regisztrált mesterprofil még nincs." : filtered.length ? "Az eredmények megfelelnek a megadott szűrőknek." : "A szűrőkkel nem található jóváhagyott hirdetés.")
      );
    }
    const count = text("p", `Megjelenítve: ${Math.min(filtered.length,Math.max(20,Number(target.dataset.huVisibleRows)||20))} / ${filtered.length} ${countSuffix}`, "hu-public-results__count");
    count.dataset.testid = "master-filtered-count";
    count.dataset.huFilteredCount = String(filtered.length);
    count.setAttribute("aria-live", "polite"); target.append(count);
    const categoryCount = text("p", `${filtered.length} találat a kiválasztott kategóriában`, "hu-public-results__category-count");
    categoryCount.dataset.huCategoryFilteredCount = "";
    categoryCount.hidden = !filters.category && !filters.categoryGroup;
    target.append(categoryCount);
    if (!filtered.length) {
      const empty = text("div", "", "hu-public-state hu-public-state--empty");
      empty.setAttribute("role", "status");
      empty.append(text("strong", "Ezekkel a szűrőkkel nincs találat."), text("p", "Próbáljon másik kategóriát, települést vagy keresőkifejezést."));
      target.append(empty); return;
    }
    const grid = document.createElement("div"); grid.className = "hu-master-grid";
    const visibleCount = Math.max(20, Number(target.dataset.huVisibleRows) || 20);
    const visibleRows=filtered.slice(0,visibleCount);
    if(indexedSearch&&visibleRows.some(row=>!cardRecords.has(String(row.id)))){
      if(cardFailure){showFailure(target);return;}
      showLoading(target);
      requestCardRecords(visibleRows).then(()=>schedule()).catch(error=>{
        if(error?.name==="AbortError")return;
        if(target.dataset.huPaginationFilter!==filterKey)return;
        cardFailure=error.message;cardRevision++;schedule();
      });
      return;
    }
    renderCards(visibleRows.map(row=>cardRecords.get(String(row.id))||row), grid); target.append(grid);
    if (visibleCount < filtered.length) {
      const more = text("button", "Több szakmester", "hu-button hu-public-results__more");
      more.type = "button";
      more.dataset.testid = "master-load-more";
      more.dataset.huLoadMore = "";
      more.setAttribute("aria-label", `További ${Math.min(20, filtered.length - visibleCount)} szakmester megjelenítése`);
      more.addEventListener("click", () => {
        if(more.disabled)return;
        const start = Math.max(20, Number(target.dataset.huVisibleRows) || 20);
        const nextRows = filtered.slice(start, start + 20);
        if (!nextRows.length) return;
        const selectedFilter=target.dataset.huPaginationFilter;
        more.disabled=true;more.textContent="Betöltés…";
        return requestCardRecords(nextRows).then(rows=>{
          if(target.dataset.huPaginationFilter!==selectedFilter||!grid.isConnected)return;
          renderCards(rows, grid, true);
          const nextVisible = start + nextRows.length;
          target.dataset.huVisibleRows = String(nextVisible);
          const counter=target.querySelector?.('[data-testid="master-filtered-count"]');
          if(counter)counter.textContent=`Megjelenítve: ${nextVisible} / ${filtered.length} ${countSuffix}`;
          target.dataset.huPaintSignature=searchPaintSignature(filters);
          if (nextVisible >= filtered.length) more.remove();
          else more.setAttribute("aria-label", `További ${Math.min(20, filtered.length - nextVisible)} szakmester megjelenítése`);
        }).catch(()=>{
          const error=text("p","A következő adag nem tölthető be. A gombbal újrapróbálhatja.","hu-public-state");
          error.setAttribute("role","alert");more.after(error);
        }).finally(()=>{more.disabled=false;more.textContent="Több szakmester";});
      });
      target.append(more);
    }
  }
  function sync() {
    pendingFrame = false;
    if (sharedMasterPage) return;
    if (!isHome() && !isSearch()) { closeDialog(); return; }
    if (dialog && route().params.get("master") && String(route().params.get("master")) !== dialog.dataset.masterId) closeDialog();
    paintHome(); paintSearch();
    if (loaded) {
      const id = route().params.get("master");
      const record = id && knownRecord(id);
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
    loading = true; failure = false; cardFailure="";controller?.abort();
    controller = new AbortController();
    schedule();
    try {
      if(!window.__huMasterCategoryCatalogPromise)window.__huMasterCategoryCatalogPromise=
        fetch(categoriesEndpoint, { cache: "no-store", credentials: "same-origin" })
          .then((catalogResponse) => { if(!catalogResponse.ok)throw new Error(`Catalogue HTTP ${catalogResponse.status}`);return catalogResponse.json(); })
          .catch((error) => { window.__huMasterCategoryCatalogPromise=null;throw error; });
      const searchUrl=new URL(endpoint,location.href),searchMode=isSearch(),initialFilters=searchMode ? collectFilters() : {};
      if(searchMode){
        searchUrl.searchParams.set("view","search");
        if(Object.values(initialFilters).some(Boolean))searchUrl.searchParams.set("seed","0");
        if(initialFilters.search)searchUrl.searchParams.set("legacySearch","1");
      }
      const [response, catalogPayload] = await Promise.all([
        fetch(searchUrl.href, { cache: "no-store", credentials: "same-origin", signal: controller.signal }),
        window.__huMasterCategoryCatalogPromise.catch(() => []),
      ]);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload=await response.json();
      if (payload?.ok !== true || !Array.isArray(payload.records)) throw new Error("Invalid public master payload");
      postcodes = Array.isArray(payload.postcodes) ? payload.postcodes : [];
      categoryCatalog = Array.isArray(catalogPayload) ? catalogPayload.filter((item) =>
        item && item.isActive === true && typeof item.group === "string" && typeof item.slug === "string" && typeof item.name === "string"
      ) : [];
      indexedSearch=searchMode&&Array.isArray(payload.index?.fields)&&Array.isArray(payload.index?.rows);
      const nextRevision=payload.revision||"legacy";
      if(nextRevision==="legacy"||publicationRevision!==nextRevision){publicationRevision=nextRevision;cardRecords.clear();cardRevision++;}
      payload.records.forEach(row=>{if(row&&row.id!=null)cardRecords.set(String(row.id),row);});
      indexHasSearchText=!indexedSearch||payload.index.fields.includes("description");
      const sourceRows=indexedSearch ? payload.index.rows.map(values=>{
        const row={__huIndexOnly:true};payload.index.fields.forEach((key,index)=>{if(values[index]!=null)row[key]=values[index];});return row;
      }) : payload.records;
      records = sourceRows.filter((row) => row && row.id != null && ["master", "platform"].includes(row.kind));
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
    if(indexedSearch&&collectFilters().search&&!indexHasSearchText&&!loading){load(true);return;}
    const next = contextSignature();
    if (next !== lastContext) { lastContext = next; schedule(); }
  }
  let pendingQuickFilter=false;
  function queueFilterRefresh(target){
    if(!target?.hasAttribute?.("data-hu-map-filter")){window.setTimeout(watchContext,0);return;}
    if(pendingQuickFilter)return;
    pendingQuickFilter=true;
    queueMicrotask(()=>{pendingQuickFilter=false;watchContext();});
  }
  const observer = new MutationObserver((mutations) => {
    if (mutations.some((m) => [...m.addedNodes, ...m.removedNodes].some((n) =>
      !(n instanceof Element && (n.matches(`[${own}]`) || n.closest(`[${own}]`)))
    ))) schedule();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("input", event => { queueFilterRefresh(event.target); }, true);
  document.addEventListener("change", (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) {
      const descriptor = `${target.name || ""} ${target.id || ""} ${target.dataset.testid || ""} ${target.getAttribute("aria-label") || ""}`;
      if (/category.?group|szakcsoport/i.test(descriptor)) {
        const group = target.value;
        const scope = document.querySelector("main[data-independent-master-filter],main.master-search") || document;
        const controls = [...scope.querySelectorAll(target.hasAttribute("data-hu-map-filter") ? "[data-hu-map-filter]" : "select,input")];
        const categoryControl = controls.find((control) => {
          const label = `${control.name || ""} ${control.id || ""} ${control.dataset.testid || ""} ${control.getAttribute("aria-label") || ""}`;
          return /category|szakma/i.test(label) && !/subcategory|alkategoria|category.?group|szakcsoport/i.test(label) && control.value;
        });
        if (categoryControl) {
          const selected = categoryCatalog.find((item) =>
            String(item.id) === categoryControl.value || item.slug === categoryControl.value || norm(item.name) === norm(categoryControl.value)
          );
          if (group && (!selected || selected.group !== group || !categoryCatalog.length)) {
            const setValue = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(categoryControl), "value")?.set;
            if (setValue) setValue.call(categoryControl, "");
            else categoryControl.value = "";
            categoryControl.dispatchEvent(new Event("input", { bubbles: true }));
            categoryControl.dispatchEvent(new Event("change", { bubbles: true }));
            controls.filter((control) => {
              const label = `${control.name || ""} ${control.id || ""} ${control.dataset.testid || ""} ${control.getAttribute("aria-label") || ""}`;
              return /subcategory|alkategoria/i.test(label) && control.value;
            }).forEach((control) => {
              const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(control), "value")?.set;
              if (setter) setter.call(control, ""); else control.value = "";
              control.dispatchEvent(new Event("input", { bubbles: true }));
              control.dispatchEvent(new Event("change", { bubbles: true }));
            });
          }
        }
      }
    }
    queueFilterRefresh(target);
  }, true);
  window.addEventListener("hashchange", watchContext);
  window.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest(".hu-master-card__open");
    if (!button) return;
    const card = button.closest(".hu-master-card");
    const record = knownRecord(card?.dataset.masterId);
    if (record) { event.preventDefault(); event.stopImmediatePropagation(); openMaster(record); }
  }, true);
  document.addEventListener("click", event => {
    if (!(event.target instanceof Element) || event.target.closest("a,button,input,select")) return;
    const card = event.target.closest("[data-platform-category-ad-id]");
    if (!card) return;
    const record = knownRecord(`platform:${card.dataset.platformCategoryAdId}`);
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
  if (!sharedMasterPage) load();
})();

/* Live premium master dialog. Selected-ad public projection only; no onboarding or draft reads. */
(() => {
  "use strict";
  if (window.__smPremiumPublicVersion === "luxury-account-3" || !window.HuAdDetail?.mount) return;
  window.__smPremiumPublicInstalled = true;
  window.__smPremiumPublicVersion = "luxury-account-3";
  let baseMount = window.HuAdDetail.nativeMount || window.HuAdDetail.mount;
  const scriptUrl = document.currentScript?.src || new URL("js/hu-public-repair.js", document.baseURI).href;
  const endpoint = new URL("../php/hu-public-masters.php", scriptUrl);
  const days = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
  const cardStatuses = new Map();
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
      const sessions = (Array.isArray(value.sessions) ? value.sessions : [value]).map(slot => {
        const from = minutes(slot?.from), to = minutes(slot?.to);
        return from !== null && to !== null && from !== to ? {from, to, label: `${slot.from} – ${slot.to}`} : null;
      }).filter(Boolean).sort((a,b)=>a.from-b.from);
      return sessions.length ? {day, ...sessions[0], sessions, label:sessions.map(slot=>slot.label).join(" · "), closed:false} : null;
    });
  }
  function openingStatus(week, date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
    const part = type => parts.find(value => value.type === type)?.value;
    const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(part("weekday"));
    const time = Number(part("hour")) * 60 + Number(part("minute"));
    const current = week[day], previous = week[(day + 6) % 7];
    const slots = entry => entry && !entry.closed ? entry.sessions || [entry] : [];
    const overnight = slots(previous).some(slot=>slot.from>slot.to && time<slot.to);
    if (overnight || slots(current).some(slot=>slot.from<slot.to ? time>=slot.from && time<slot.to : time>=slot.from)) return "NYITVA";
    if (!current) return "A mai nyitvatartás nincs megadva";
    const next = slots(current).find(slot=>slot.from>time);
    if (next && slots(current).some(slot=>slot.to<=time && slot.from<slot.to)) {
      const clock = `${String(Math.floor(next.from/60)).padStart(2,"0")}:${String(next.from%60).padStart(2,"0")}`;
      return `SZÜNET – nyitás ${clock}`;
    }
    return "JELENLEG ZÁRVA";
  }
  function printProfile(dialog, signal) {
    document.getElementById("sm-print-master-sheet")?.remove();
    const sheet = document.createElement("div");
    sheet.id = "sm-print-master-sheet";
    sheet.className = "hu-master-dialog hu-master-dialog--premium sm-modal-backdrop sm-print-target";
    sheet.style.cssText = dialog.style.cssText;
    sheet.append(dialog.querySelector(".hu-ad-detail").cloneNode(true));
    sheet.querySelectorAll("[id]").forEach(element => element.removeAttribute("id"));
    sheet.querySelectorAll("form").forEach(form => form.closest("section")?.remove());
    sheet.querySelectorAll(".sm-recommendation-section,.sm-favorite-feedback,.sm-favorite-help").forEach(element => element.remove());
    document.body.append(sheet);
    document.documentElement.classList.add("sm-print-master");
    const cleanup = () => { sheet.remove(); document.documentElement.classList.remove("sm-print-master"); };
    window.addEventListener("afterprint", cleanup, { once: true, signal });
    signal.addEventListener("abort", cleanup, { once: true });
    try { window.print(); } catch(error) { cleanup(); throw error; }
  }
  function recommendations(dialog, record, signal) {
    const section = node("section", "sm-recommendation-section");
    const heading = node("h3", "sm-box-title", "További elérhető hirdetések");
    const controls = node("div", "sm-carousel-controls");
    const previous = node("button", "sm-carousel-arrow", "‹"), next = node("button", "sm-carousel-arrow", "›");
    previous.type = next.type = "button";
    previous.setAttribute("aria-label", "Előző ajánlások"); next.setAttribute("aria-label", "Következő ajánlások");
    const track = node("div", "sm-recommendation-track");
    track.setAttribute("role", "list"); track.setAttribute("aria-label", "Ajánlott nyilvános hirdetések");
    track.tabIndex = 0;
    const message = node("p", "sm-recommendation-message", "Ajánlások betöltése…");
    message.setAttribute("role", "status");
    const scrollCarousel = direction => track.scrollBy({ left: direction * Math.max(240, track.clientWidth * .8), behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    previous.addEventListener("click", () => scrollCarousel(-1), { signal });
    next.addEventListener("click", () => scrollCarousel(1), { signal });
    const update = () => { previous.disabled = track.scrollLeft <= 1; next.disabled = track.scrollWidth <= track.clientWidth + track.scrollLeft + 2; };
    track.addEventListener("scroll", update, { passive: true, signal });
    controls.append(previous, next); section.append(heading, controls, message, track);
    dialog.querySelector(".hu-ad-detail").append(section);
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(update); observer.observe(track);
      signal.addEventListener("abort", () => observer.disconnect(), { once: true });
    }
    const load = async () => {
      try {
        const url = new URL(endpoint); url.searchParams.set("recommendFor", record.id);
        const response = await fetch(url, { cache: "no-store", credentials: "same-origin", signal, headers: { Accept: "application/json" } });
        const data = await response.json();
        if (!response.ok || data.ok !== true || !Array.isArray(data.records)) throw Error("Az ajánlások most nem tölthetők be.");
        if (signal.aborted) return;
        track.replaceChildren();
        // Use the very same public card renderer as the search results.
        window.HuPublicRepair.renderCards(
          data.records.filter(item => item && String(item.id) !== String(record.id)), track);
        track.querySelectorAll(":scope > .hu-master-card").forEach(card => {
          card.classList.add("sm-recommendation-item");
          card.setAttribute("role", "listitem");
        });
        message.textContent = track.childElementCount ? `${track.childElementCount} elérhető hirdetés` : "Nincs más elérhető nyilvános hirdetés.";
        requestAnimationFrame(update);
      } catch(error) {
        if (!signal.aborted) { message.textContent = "Az ajánlások betöltése nem sikerült."; previous.disabled = next.disabled = true; }
      }
    };
    update(); load();
  }
  function decorate(dialog, record, signal) {
    dialog.classList.add("hu-master-dialog--premium", "sm-modal-backdrop", "sm-premium-modal");
    const color = (value, fallback) => /^#[a-f\d]{6}$/i.test(value || "") ? value : fallback;
    dialog.style.setProperty("--master-primary", color(record.colors?.primaryColor, "#D4AF37"));
    dialog.style.setProperty("--master-secondary", color(record.colors?.secondaryColor, "#0B2545"));
    const shell = dialog.querySelector(".hu-ad-detail"), hero = dialog.querySelector(".hu-ad-detail__hero");
    const content = dialog.querySelector(".hu-ad-detail__content");
    if (!shell || !hero || !content) return;
    const country = content.querySelector(".hu-ad-detail__country-platform");
    if (country) {
      country.classList.add("sm-country-header");
      country.querySelector(".hu-ad-detail__country")?.classList.add("sm-country-info");
      country.querySelector(".hu-ad-detail__platform-logo")?.classList.add("sm-site-logo");
      shell.insertBefore(country, hero);
    }
    hero.classList.add("sm-brand-section", "sm-premium-modal-header");
    hero.querySelector(".hu-master-dialog__title")?.classList.add("sm-premium-modal-title");
    const brandLeft = node("div", "sm-brand-left");
    const identity = hero.querySelector(".hu-ad-detail__identity");
    const logo = hero.querySelector(".hu-ad-detail__logo");
    if (logo) { logo.classList.add("sm-modal-logo"); brandLeft.append(logo); }
    if (identity) { identity.classList.add("sm-modal-title-box"); brandLeft.append(identity); }
    const brandActions = node("div", "sm-brand-actions");
    if (window.SMMasterFavorites) brandActions.append(window.SMMasterFavorites.createButton(record.id));
    const close = dialog.querySelector(".hu-master-dialog__close");
    if (close) { close.textContent = "×"; close.classList.add("sm-close-btn"); brandActions.append(close); }
    hero.append(brandLeft, brandActions);
    const sections = Array.from(content.children);
    content.classList.add("sm-modal-body", "sm-premium-modal-body");
    const left = node("div", "hu-premium-left sm-col"), right = node("div", "hu-premium-right sm-col");
    sections.forEach(section => {
      section.classList.add("sm-card-box");
      section.querySelector("h3")?.classList.add("sm-box-title");
      const title = section.querySelector("h3")?.textContent || "";
      (/Kapcsolat|Munkaidő|Nyitvatartás|Elérhetős|kategória|nyilvános adatai|Elhelyezkedés/i.test(title) ? left : right).append(section);
    });
    content.append(left, right);
    let hours = sections.find(section => /^(?:Munkaidő|Nyitvatartás)$/.test(section.querySelector("h3")?.textContent || ""));
    if (!hours) {
      hours = node("section", "hu-ad-detail__section sm-card-box");
      hours.append(node("h3", "hu-ad-detail__section-title sm-box-title", "Nyitvatartás"));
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
    dialog.querySelector(".hu-ad-detail__thumbnails")?.classList.add("sm-thumb-container");
    dialog.querySelectorAll(".hu-ad-detail__thumbnail-image").forEach(image => image.classList.add("sm-thumb-img"));
    const feedback = node("p", "sm-favorite-feedback"); feedback.setAttribute("role", "status");
    const hint = node("p", "sm-favorite-help", "A szív a bejelentkezett fiók Elmentett mesterek listájába ment.");
    shell.append(feedback, hint);
    let actions = shell.querySelector(".hu-ad-detail__actions");
    if (!actions) { actions = node("div", "hu-ad-detail__actions"); shell.append(actions); }
    actions.classList.add("sm-print-action-bar");
    const print = node("button", "sm-print-btn btn-gold", "MESTER ADATLAP NYOMTATÁSA / PDF"); print.type = "button";
    print.addEventListener("click", () => {
      try { printProfile(dialog, signal); }
      catch(error) { feedback.textContent = "A nyomtatás nem indult el. Próbálja újra."; }
    }, { signal });
    actions.append(print);
    recommendations(dialog, record, signal);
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
    dialog.classList.add("hu-master-dialog--premium", "sm-premium-modal");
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
        dialog.__huPublicProfileView = {record:result.record, signal};
        decorate(dialog, result.record, signal);
        window.HuAdvertiserProfile?.decorateDialog(dialog, result.record, signal);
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
    const cleanup = () => { lifecycle.abort(); delete dialog.__huPublicProfileView; mountedCleanup?.(); };
    dialog.addEventListener("close", cleanup, { once: true, signal });
    return cleanup;
  }
  const registerCardStatus = (badge, record) => {
    cardStatuses.set(badge, record);
    const status = openingStatus(schedule(record));
    const closed = status === "JELENLEG ZÁRVA" || status.startsWith("SZÜNET");
    badge.textContent = status === "NYITVA" ? "JELENLEG NYITVA" : closed ? status : "Nincs megadva";
    badge.title = status;
    badge.dataset.state = status === "NYITVA" ? "open" : closed ? "closed" : "unknown";
    badge.classList.toggle("closed", badge.dataset.state === "closed");
  };
  setInterval(() => {
    cardStatuses.forEach((record, badge) => {
      if (!badge.isConnected) cardStatuses.delete(badge); else registerCardStatus(badge, record);
    });
  }, 60000);
  window.SMMasterModalComponent = { init, schedule, openingStatus, registerCardStatus };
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

;(function heroSliderVideoFix() {
  "use strict";
  if (window.__huHeroSliderVideoFix) return;
  window.__huHeroSliderVideoFix = true;

  function activateVideo(video) {
    if (!video || video.tagName !== "VIDEO") return;
    const src = video.getAttribute("src") || video.currentSrc || "";
    if (!src) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    video.controls = true;
    if (video.getAttribute("preload") === "none") {
      video.setAttribute("preload", "metadata");
      video.preload = "metadata";
    }
    if (video.dataset.huVideoAutoSrc !== src) {
      video.dataset.huVideoAutoSrc = src;
      const tryPlay = () => {
        if (!video.isConnected || !video.paused) return;
        const p = video.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      };
      if (video.readyState >= 2) tryPlay();
      else {
        video.addEventListener("canplay", tryPlay, { once: true });
        try { video.load(); } catch (_) {}
        tryPlay();
      }
    }
  }

  function scan() {
    document.querySelectorAll("video.direction-hero__video").forEach(activateVideo);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scan, { once: true });
  } else {
    scan();
  }
  const obs = new MutationObserver(scan);
  obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
})();

;(function audienceCardsVideoFix() {
  "use strict";
  if (window.__huAudienceCardsVideoFix) return;
  window.__huAudienceCardsVideoFix = true;

  const CARDS = [
    {
      id: "01",
      key: "hero-carpenter.jpg",
      poster: "/images/hero-carpenter.jpg",
      src: "/videos/szakember-hirdetesek-szakmester-hu.mp4?v=20261208-3",
      title: "Szakember hirdetések – Szakmester.hu",
      description: "Szakember vagyok: mutassa be szakmáját és szolgáltatásait a megrendelőknek a Szakmester.hu oldalán.",
    },
    {
      id: "02",
      key: "hero-jobseeker.jpg",
      poster: "/images/hero-jobseeker.jpg",
      src: "/videos/munkat-keresek-allas-szakma-szakmester-hu.mp4?v=20261208-3",
      title: "Munkát keresek – Állás és szakma a Szakmester.hu-n",
      description: "Munkát keresek: találja meg a szakmájához kapcsolódó munkalehetőségeket a Szakmester.hu portálon.",
    },
    {
      id: "03",
      key: "hero-garden.jpg",
      poster: "/images/hero-garden.jpg",
      src: "/videos/munkat-adok-fel-szakember-kereses-szakmester-hu.mp4?v=20261208-3",
      title: "Munkát adok fel – Szakember keresés a Szakmester.hu-n",
      description: "Munkát adok fel: adja fel feladatát és találjon megbízható helyi szakembert a Szakmester.hu segítségével.",
    },
  ];

  let adminOverrides = {};

  function resolveVideoSrc(spec) {
    const custom = adminOverrides && typeof adminOverrides[spec.id] === "string" ? adminOverrides[spec.id].trim() : "";
    if (custom && /^\/?(?:videos|images\/hero-admin)\/[a-zA-Z0-9._-]+\.(?:mp4|webm)$/i.test(custom)) {
      return custom.startsWith("/") ? custom : "/" + custom;
    }
    return spec.src;
  }

  function injectVideoSchema() {
    if (!document.head) return;
    const origin = "https://www.szakmester.hu";
    const items = CARDS.map((spec) => ({
      "@type": "VideoObject",
      "name": spec.title,
      "description": spec.description,
      "thumbnailUrl": [origin + spec.poster],
      "contentUrl": origin + resolveVideoSrc(spec).split("?")[0],
      "embedUrl": origin + "/",
      "uploadDate": "2026-12-08T12:00:00+01:00",
      "inLanguage": "hu",
      "publisher": {
        "@type": "Organization",
        "name": "Szakmester.hu",
        "url": origin + "/"
      }
    }));
    const payload = JSON.stringify({ "@context": "https://schema.org", "@graph": items });
    let tag = document.head.querySelector('script[data-hu-audience-video-schema="true"]');
    if (!tag) {
      tag = document.createElement("script");
      tag.type = "application/ld+json";
      tag.setAttribute("data-hu-audience-video-schema", "true");
      document.head.appendChild(tag);
    }
    if (tag.textContent !== payload) tag.textContent = payload;
  }

  function ensurePlaying(video) {
    if (!video || !video.isConnected) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    if (!video.paused) return;
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }

  function enhanceCard(article, index) {
    if (!article) return;
    const img = article.querySelector("img");
    const imgSrc = (img && (img.getAttribute("src") || img.src)) || "";
    const spec = CARDS.find((c) => imgSrc.includes(c.key)) || CARDS[index];
    if (!spec) return;
    const targetSrc = resolveVideoSrc(spec);

    const existing = article.querySelector("video.editorial-audience__video");
    if (existing) {
      if (existing.getAttribute("src") !== targetSrc) {
        existing.src = targetSrc;
        existing.setAttribute("src", targetSrc);
        try { existing.load(); } catch (_) {}
      }
      ensurePlaying(existing);
      return;
    }

    if (img) {
      img.style.display = "none";
      img.setAttribute("aria-hidden", "true");
    }

    const video = document.createElement("video");
    video.className = "editorial-audience__video";
    video.setAttribute("data-hu-audience-video", "true");
    video.autoplay = true;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("autoplay", "");
    video.setAttribute("muted", "");
    video.setAttribute("loop", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.preload = "metadata";
    video.setAttribute("preload", "metadata");
    video.poster = spec.poster;
    video.src = targetSrc;
    video.title = spec.title;
    video.setAttribute("aria-label", spec.title);

    video.addEventListener("canplay", () => ensurePlaying(video), { once: true });
    article.insertBefore(video, article.firstChild);
    article.dataset.huAudienceVideoMounted = "true";
    ensurePlaying(video);
  }

  function scan() {
    const cards = document.querySelectorAll(".editorial-audiences .editorial-audience");
    if (!cards.length) return;
    cards.forEach((article, idx) => enhanceCard(article, idx));
    injectVideoSchema();
  }

  fetch("/data/site-settings.json", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((cfg) => {
      if (cfg && cfg.audienceVideos && typeof cfg.audienceVideos === "object") {
        adminOverrides = cfg.audienceVideos;
        scan();
      }
    })
    .catch(() => {});

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scan, { once: true });
  } else {
    scan();
  }
  const obs = new MutationObserver(scan);
  obs.observe(document.documentElement, { childList: true, subtree: true });
})();
