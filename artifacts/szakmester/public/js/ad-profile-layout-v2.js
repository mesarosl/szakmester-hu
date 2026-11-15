/* Deterministic presentation helpers for public Hungarian advertiser records. */
(() => {
  "use strict";

  const text = (value) => String(value ?? "").trim();
  const safeUrl = (value, base = document.baseURI) => {
    const raw = text(value);
    if (!raw || /[\u0000-\u0020\\]/.test(raw)) return "";
    try {
      const url = new URL(raw, base);
      return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  };
  const node = (tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value != null) element.textContent = String(value);
    return element;
  };
  const externalLinks = new WeakSet();
  function keepOriginalPage(anchor) {
    if (!/^https?:/i.test(anchor.getAttribute("href") || "")) return;
    anchor.setAttribute("target", "_blank");
    anchor.setAttribute("rel", "noopener noreferrer");
    if (!externalLinks.has(anchor)) {
      // Keep parent card / SPA click handlers from taking over this navigation.
      anchor.addEventListener("click", event => event.stopPropagation());
      externalLinks.add(anchor);
    }
  }
  const link = (label, href, className = "") => {
    if (!href) return null;
    const anchor = node("a", className, label);
    anchor.setAttribute("href", href);
    anchor.rel = "noopener noreferrer";
    keepOriginalPage(anchor);
    return anchor;
  };
  const phoneHref = (value) => {
    const raw = text(value);
    if (!raw || !/^\+?[0-9 ()/.-]{7,60}$/.test(raw) || raw.replace(/\D/g, "").length < 7) return "";
    return `tel:${raw.replace(/[^\d+]/g, "")}`;
  };
  const emailHref = (value) => {
    const raw = text(value);
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? `mailto:${raw}` : "";
  };
  const unique = (values) => [...new Set(values.map(text).filter(Boolean))];
  const safeImage = (value) => safeUrl(value);
  const sectionTitle = (section) => text(section.querySelector("h2,h3,h4")?.textContent).toLocaleLowerCase("hu-HU");
  const cardSnapshots = new WeakMap();
  const cardLocations = new WeakMap();
  const contactPaths = {
    phone: ["M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"],
    viber: ["M20 11a8 8 0 0 1-8 8H7l-4 3v-7A8 8 0 1 1 20 11Z", "M8 7c0 4 2 6 6 7l1-2-2-1-1 1-2-2 1-1-1-2Z", "M13 5a5 5 0 0 1 5 5"],
    whatsapp: ["M21 11.5a9 9 0 0 1-13.4 7.9L3 21l1.6-4.6A9 9 0 1 1 21 11.5Z", "M8 7c0 4 2 6 6 7l1-2-2-1-1 1-2-2 1-1-1-2Z"],
    email: ["M3 5h18v14H3Z", "m3 6 9 7 9-7"],
    messenger: ["M21 11.5a9 8.5 0 0 1-9 8.5 10 10 0 0 1-4-.8L3 22v-5a8 8 0 0 1-1-4A9.5 9.5 0 0 1 12 3a9 8.5 0 0 1 9 8.5Z", "m6 14 5-5 3 3 4-3-5 6-3-3Z"],
    website: ["M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", "M3 12h18", "M12 3a18 18 0 0 1 0 18 18 18 0 0 1 0-18Z"],
  };
  function compactContact(kind, label, href, value, showNumber = false) {
    const anchor = link("", href, `hu-ad-profile-v2-contact-icon hu-ad-profile-v2-contact-icon--${kind}`);
    if (!anchor) return null;
    anchor.title = `${label}: ${value}`;
    anchor.setAttribute("aria-label", `${label}: ${value}`);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    contactPaths[kind].forEach((d) => {
      const path = document.createElementNS(svg.namespaceURI, "path");
      path.setAttribute("d", d); svg.append(path);
    });
    anchor.append(svg);
    if (showNumber) anchor.append(node("span", "hu-ad-profile-v2-phone-number", value));
    if (kind === "viber" || kind === "whatsapp") anchor.append(node("span", "hu-ad-profile-v2-app-name", label));
    return anchor;
  }

  function shareLinks(url, title) {
    const canonical = safeUrl(url);
    if (!canonical) return null;
    const group = node("section", "hu-ad-share-options");
    group.setAttribute("aria-label", "A hirdetés megosztása");
    group.append(node("h3", "", "Hirdetés megosztása"));
    const links = node("div", "hu-ad-share-options__links");
    const message = `${title || "Szakmester.hu hirdetés"}\n${canonical}`;
    for (const [kind, label, href] of [
      ["whatsapp", "WhatsApp", `https://wa.me/?text=${encodeURIComponent(message)}`],
      ["viber", "Viber", `viber://forward?text=${encodeURIComponent(message)}`],
      ["email", "E-mail", `mailto:?subject=${encodeURIComponent(title || "Szakmester.hu hirdetés")}&body=${encodeURIComponent(message)}`],
      ["messenger", "Messenger", `fb-messenger://share/?link=${encodeURIComponent(canonical)}`],
    ]) {
      const anchor = compactContact(kind, label, href, canonical);
      anchor.setAttribute("aria-label", `Hirdetés megosztása: ${label}`);
      if (kind !== "whatsapp" && kind !== "viber") anchor.append(node("span", "", label));
      anchor.title = `Megosztás: ${label}${kind === "messenger" || kind === "viber" ? " – telepített alkalmazás szükséges" : ""}`;
      links.append(anchor);
    }
    group.append(links, node("p", "hu-ad-share-options__note",
      "A Viber és a Messenger megnyitásához telepített alkalmazás szükséges. A megosztást Ön véglegesíti."));
    return group;
  }

  // Only official embed endpoints, never an arbitrary user-supplied iframe URL.
  function socialEmbedUrl(value) {
    const href = safeUrl(value);
    if (!href) return "";
    const url = new URL(href), host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "tiktok.com") {
      const creator = url.pathname.match(/^\/@([a-zA-Z0-9._]+)\/?$/);
      if (creator) return `https://www.tiktok.com/embed/@${encodeURIComponent(creator[1])}`;
      const video = url.pathname.match(/^\/@[^/]+\/video\/(\d+)\/?$/);
      if (video) return `https://www.tiktok.com/embed/v2/${video[1]}`;
    }
    if (host === "facebook.com" && url.pathname !== "/" &&
        !/^\/(?:profile\.php|messages|share|sharer|login|dialog)(?:\/|$)/i.test(url.pathname)) {
      return "https://www.facebook.com/plugins/page.php?href=" + encodeURIComponent(href) +
        "&tabs=timeline&width=500&height=600&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false";
    }
    if (host === "instagram.com" && /^\/(?:p|reel)\/[a-zA-Z0-9_-]+\/?$/.test(url.pathname))
      return `https://www.instagram.com${url.pathname.replace(/\/$/, "")}/embed/`;
    if (host === "instagram.com" && /^\/[a-zA-Z0-9._]+\/?$/.test(url.pathname) &&
        !/^\/(?:accounts|direct|explore|stories|reels)\/?$/i.test(url.pathname))
      return `https://www.instagram.com${url.pathname.replace(/\/$/, "")}/embed/`;
    if (["x.com", "twitter.com"].includes(host) && /^\/[a-zA-Z0-9_]{1,15}\/?$/.test(url.pathname)) {
      return `https://syndication.twitter.com/srv/timeline-profile/screen-name/${url.pathname.split("/")[1]}?dnt=true`;
    }
    if (["youtube.com", "m.youtube.com", "youtu.be"].includes(host)) {
      const id = host === "youtu.be" ? url.pathname.slice(1) :
        url.searchParams.get("v") || url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1];
      if (/^[a-zA-Z0-9_-]{11}$/.test(id || "")) return `https://www.youtube-nocookie.com/embed/${id}?autoplay=0`;
    }
    return "";
  }

  function makeSocialPreview(items, signal, preferred = "") {
    const section = node("section", "hu-ad-profile-v2-extra hu-ad-profile-v2-social-preview");
    section.append(node("h3", "sm-box-title", "Közösségi oldal előnézete"));
    const all = items.map(([label, value, key]) => ({label, key:key || label.toLowerCase(), href:safeUrl(value), embed:socialEmbedUrl(value)}));
    const options = all.filter(item => item.href && item.embed);
    section.append(node("p", "hu-ad-profile-v2-preview-notice",
      "A betöltéssel közvetlen kapcsolat jön létre a kiválasztott szolgáltatóval, amely sütiket használhat és bejelentkezést kérhet. A profil itt, az adatlap mellett nyílik meg."));
    const controls = node("div", "hu-ad-profile-v2-preview-controls");
    const choiceLabel = node("label", "hu-ad-profile-v2-preview-select", "Melyik közösségi oldal nyíljon meg?");
    const choice = node("select");
    choice.setAttribute("aria-label", "Megnyitandó közösségi oldal");
    all.forEach(item => {
      const option = node("option", "", item.label + (!item.href ? " – nincs megadva" : ""));
      option.value = item.key;
      option.disabled = !item.href || !item.embed;
      choice.append(option);
    });
    const selectChoice = key => Array.from(choice.children).forEach(option => { option.selected = option.value === key; });
    selectChoice(options.find(item => item.key === preferred)?.key || options[0]?.key || "");
    choice.disabled = !options.length;
    choiceLabel.append(choice);
    section.append(choiceLabel);
    const stage = node("div", "hu-ad-profile-v2-preview-stage");
    stage.setAttribute("aria-live", "polite");
    stage.append(node("p", "", options.length ? "Válassza ki, melyik nyilvános oldalt szeretné itt látni." :
      "Ehhez a hirdetéshez nincs közvetlenül beágyazható nyilvános oldal. A mellette lévő közösségi hivatkozások új lapon megnyithatók."));
    options.forEach(item => {
      const button = node("button", "", `${item.label} betöltése`);
      button.type = "button";
      button.dataset.socialPreview = item.label;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        selectChoice(item.key);
        controls.querySelectorAll("button").forEach(other => other.setAttribute("aria-pressed", String(other === button)));
        const frame = node("iframe", "hu-ad-profile-v2-social-frame");
        frame.title = `${item.label} – a hirdető nyilvános oldala`;
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.setAttribute("allow", "encrypted-media; fullscreen; picture-in-picture");
        frame.setAttribute("allowfullscreen", "");
        frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation");
        frame.src = item.embed;
        const direct = link(`${item.label} megnyitása külön lapon`, item.href, "hu-ad-profile-v2-social-link");
        const help = node("p", "hu-ad-profile-v2-preview-notice",
          "Ha a szolgáltató nem jeleníti meg a profilt, vagy bejelentkezést kér, használja a közvetlen megnyitást.");
        frame.addEventListener("error", () => { help.textContent = "Az előnézet nem tölthető be. A nyilvános oldal a közvetlen hivatkozással nyitható meg."; }, {once:true});
        stage.replaceChildren(frame, direct, help);
      }, signal ? {signal} : undefined);
      controls.append(button);
    });
    choice.addEventListener("change", () => {
      const item = options.find(option => option.key === choice.value);
      if (item) Array.from(controls.querySelectorAll("button")).find(button => button.dataset.socialPreview === item.label)?.click();
    }, signal ? {signal} : undefined);
    section.append(controls, stage);
    return section;
  }

  function decorateCard(card, record = {}) {
    if (!card?.querySelector || !record) return card;
    const fingerprint = JSON.stringify([record.name,record.imageType,record.imageUrl,record.publicAddress,record.address,
      record.street,record.zip,record.city,record.county,record.phones,record.phone,record.viber,record.whatsapp,record.email,record.website,
      record.kind,record.category,record.categories,record.subcategories]);
    if (cardSnapshots.get(card) === fingerprint && card.querySelector("[data-hu-ad-profile-v2-card-details]")) return card;
    const reactOwned = card.getAttribute("data-ad-react-owned") === "true" ||
      card.closest?.('[data-ad-react-owned="true"],[data-reactroot]') ||
      Object.keys(card).some((key) => key.startsWith("__reactFiber$") || key.startsWith("__reactProps$"));
    if (reactOwned) return card;
    card.classList.add("hu-ad-profile-v2-card");
    const professional = record.kind !== "worker";
    card.classList.toggle("hu-ad-card-compact-details", professional);
    const header = card.querySelector(".sm-card-header, .hu-master-card__header");
    const identity = card.querySelector(".sm-card-identity, .hu-master-card__identity");
    const image = header?.querySelector("img.sm-card-avatar, img.hu-master-card__image");
    if (header) header.classList.add("hu-ad-profile-v2-card-head");
    if (image) {
      image.classList.add("hu-ad-profile-v2-card-logo");
      if (record.imageType === "logo") image.alt = `${text(record.name) || "A hirdető"} logója`;
    }
    if (identity) identity.classList.add("hu-ad-profile-v2-card-identity");

    let details = card.querySelector("[data-hu-ad-profile-v2-card-details]");
    if (!details) {
      details = node("div", "hu-ad-profile-v2-card-details");
      details.dataset.huAdProfileV2CardDetails = "true";
    }
    if (identity && details.parentElement !== identity) identity.append(details);
    else if (!identity && !details.parentElement) card.append(details);
    if (!cardLocations.has(card)) cardLocations.set(card, card.querySelector(".hu-master-card__copy > .hu-master-card__meta"));
    details.replaceChildren();

    const publicAddress = text(record.publicAddress) || text(record.address);
    const missingPlace = [record.zip, record.city].map(text).filter((part) => part && !publicAddress.toLocaleLowerCase("hu-HU").includes(part.toLocaleLowerCase("hu-HU"))).join(" ");
    const addressText = publicAddress ? [missingPlace, publicAddress].filter(Boolean).join(", ") : unique([
      [record.zip, record.city].filter(Boolean).join(" "),
      record.street,
      record.county,
    ]).join(", ");
    if (addressText) {
      const row = cardLocations.get(card) || node("p");
      row.classList.add("hu-ad-profile-v2-address");
      row.textContent = addressText;
      row.setAttribute("aria-label", `Cím: ${addressText}`);
      details.append(row);
    }
    if (professional) {
      const labels = (items) => unique((Array.isArray(items) ? items : []).map((item) =>
        typeof item === "string" ? text(item) : text(item?.name || item?.label)));
      const categories = labels(record.categories);
      if (!categories.length && text(record.category)) categories.push(text(record.category));
      const subcategories = labels(record.subcategories);
      const profession = identity?.querySelector(".sm-card-profession");
      if (profession && categories.length) {
        profession.textContent = categories.join(" · ");
        profession.title = `Kategória: ${categories.join(" · ")}`;
        profession.setAttribute("aria-label", profession.title);
      }
      const town = text(record.city);
      const row = details.querySelector(".hu-ad-profile-v2-address");
      if (row) {
        row.replaceChildren();
        if (town) row.append(node("span", "hu-ad-card-town", town));
        // Only the already-public location is used, never the account's registration address.
        const address = publicAddress || text(record.street);
        const secondary = unique([text(record.zip), address]).filter((part, index, all) =>
          !all.some((other, otherIndex) => otherIndex !== index && other.length > part.length && other.includes(part)));
        if (secondary.length) row.append(node("span", "hu-ad-card-street", secondary.join(" · ")));
      }
      if (subcategories.length) {
        const sub = node("p", "hu-ad-card-subcategories");
        sub.append(node("span", "hu-ad-card-category-label", "Alkategória: "),
          document.createTextNode(subcategories.join(" · ")));
        sub.title = `Alkategóriák: ${subcategories.join(" · ")}`;
        details.append(sub);
      }
    }

    const contacts = header?.querySelector(":scope > .hu-ad-profile-v2-card-contacts") || node("div", "hu-ad-profile-v2-card-contacts");
    contacts.replaceChildren();
    contacts.setAttribute("aria-label", "Kapcsolatfelvétel");
    const contactValues = [];
    const phones = unique([...(Array.isArray(record.phones) ? record.phones : []), record.phone]);
    phones.forEach((number) => {
      const href = phoneHref(number);
      if (!href) return;
      contacts.append(compactContact("phone", "Telefonhívás", href, number, true));
      contactValues.push(number);
    });
    for (const [kind, label, value, href] of [
      ["viber", "Viber", record.viber, phoneHref(record.viber) ? `viber://chat?number=${encodeURIComponent(text(record.viber).replace(/[^\d+]/g, ""))}` : ""],
      ["whatsapp", "WhatsApp", record.whatsapp, phoneHref(record.whatsapp) ? `https://wa.me/${text(record.whatsapp).replace(/\D/g, "")}` : ""],
      ["email", "E-mail", record.email, emailHref(record.email)],
      ["website", "Weboldal", record.website, safeUrl(record.website)],
    ]) {
      if (!text(value) || !href) continue;
      contacts.append(compactContact(kind, label, href, value));
      contactValues.push(text(value));
    }
    if (contacts.childElementCount) (header || details).append(contacts);
    else contacts.remove();
    // These are the same public contacts, now represented by the compact links;
    // do not retain the previous extra, tall duplicate contact block as well.
    const duplicate = card.querySelector(".hu-master-card__public-preview");
    if (duplicate && duplicate.childElementCount && [...duplicate.children].every((child) => contactValues.some((value) => child.textContent.includes(value)))) duplicate.remove();
    cardSnapshots.set(card, fingerprint);
    return card;
  }

  function appendDateLine(target, label, value) {
    const raw = text(value);
    if (!raw) return;
    const timestamp = Date.parse(raw);
    const rendered = Number.isFinite(timestamp)
      ? new Date(timestamp).toLocaleDateString("hu-HU")
      : raw;
    const item = node("p", "hu-ad-profile-v2-date");
    item.append(node("strong", "", `${label}: `), document.createTextNode(rendered));
    target.append(item);
  }

  function decorateDialog(dialog, record = {}, signal) {
    if (!dialog?.querySelector || !record || signal?.aborted) return dialog;
    const shell = dialog.querySelector(".hu-ad-detail");
    const content = dialog.querySelector(".hu-ad-detail__content");
    if (!shell || !content) return dialog;
    dialog.dataset.huAdProfileLayout = "document";
    shell.querySelector(".hu-ad-profile-v2-navigation")?.remove();
    const navigation = node("nav", "hu-ad-profile-v2-navigation");
    navigation.setAttribute("aria-label", "Lapozás a nagy hirdetések között");
    const neighbours = window.HuPublicRepair?.getMasterNavigation?.(record.id) || {};
    for (const [direction, label] of [["previous", "‹ Előző"], ["next", "Következő ›"]]) {
      const button = node("button", `hu-ad-profile-v2-navigation-${direction}`, label);
      button.type = "button";
      button.disabled = !neighbours[direction];
      button.setAttribute("aria-label", direction === "previous" ? "Előző hirdetés megnyitása" : "Következő hirdetés megnyitása");
      button.addEventListener("click", () => {
        const target = window.HuPublicRepair?.getMasterNavigation?.(record.id)?.[direction];
        if (target) window.HuPublicRepair.openMaster(target);
      }, signal ? {signal} : undefined);
      navigation.append(button);
    }
    shell.prepend(navigation);
    if (record.isTest === true || record.isFictional === true) {
      const eyebrow = shell.querySelector(".hu-master-dialog__eyebrow");
      if (eyebrow) eyebrow.textContent = "Próbahirdetés — nem valódi szakember";
    }
    // Own the responsive width instead of inheriting the legacy fixed columns.
    dialog.style.setProperty("width", "min(1120px, calc(100vw - 32px))", "important");
    dialog.style.setProperty("max-width", "none", "important");
    dialog.style.setProperty("max-height", "calc(100dvh - 16px)", "important");
    dialog.style.setProperty("height", "auto", "important");
    dialog.style.setProperty("overflow-y", "auto", "important");
    dialog.style.setProperty("overflow-x", "hidden", "important");
    for (const element of [shell, content]) {
      element.style.setProperty("width", "100%", "important");
      element.style.setProperty("max-width", "none", "important");
      element.style.setProperty("min-width", "0", "important");
      element.style.setProperty("box-sizing", "border-box", "important");
    }
    shell.style.setProperty("overflow", "visible", "important");
    content.style.setProperty("display", "block", "important");
    const hero = shell.querySelector(".hu-ad-detail__hero");
    if (hero) {
      for (const control of shell.querySelectorAll(".sm-fav-btn, .hu-master-dialog__close")) {
        if (!control.matches(".hu-master-dialog__close") && !hero.contains(control)) continue;
        const previousParent = control.parentElement;
        hero.append(control);
        control.style.setProperty("position", "absolute", "important");
        control.style.setProperty("top", "12px", "important");
        control.style.setProperty("right", control.matches(".hu-master-dialog__close") ? "10px" : "64px", "important");
        control.style.setProperty("margin", "0", "important");
        if (previousParent !== hero && previousParent !== shell && !previousParent.childElementCount && !text(previousParent.textContent)) previousParent.remove();
      }
    }
    for (const frame of shell.querySelectorAll(".hu-ad-detail__country-platform")) {
      frame.style.setProperty("flex-wrap", "wrap", "important");
      const country = frame.querySelector(".hu-ad-detail__country");
      country?.style.setProperty("flex", "1 1 200px", "important");
      country?.style.setProperty("min-width", "0", "important");
    }
    const identity = shell.querySelector(".hu-ad-detail__identity");
    const publicAddress = text(record.publicAddress) || text(record.address);
    const missingPlace = [record.zip, record.city].map(text).filter((part) => part && !publicAddress.toLocaleLowerCase("hu-HU").includes(part.toLocaleLowerCase("hu-HU"))).join(" ");
    const address = publicAddress ? [missingPlace, publicAddress].filter(Boolean).join(", ") :
      unique([[record.zip, record.city].filter(Boolean).join(" "), record.street, record.county]).join(", ");
    if (identity && address) {
      let place = identity.querySelector(".hu-ad-detail__place");
      if (!place) { place = node("p", "hu-ad-detail__place"); identity.append(place); }
      place.textContent = address;
    }

    // Premium renderer supplies the live status and already consent-gated map/form.
    const left = content.querySelector(".hu-premium-left");
    const right = content.querySelector(".hu-premium-right");
    const columns = [left, right].filter(Boolean);
    let flow = content.querySelector(":scope > .hu-ad-profile-v2-flow");
    flow?.querySelectorAll(":scope > .hu-ad-profile-v2-extra").forEach((section) => section.remove());
    const unsectioned = [
      ...columns.flatMap((column) => Array.from(column.children)),
      ...Array.from(content.children).filter((element) => element !== flow && !columns.includes(element)),
    ].filter((element) => !element.matches("section"));
    const sections = [
      ...columns.flatMap((column) => Array.from(column.children)),
      ...(flow ? Array.from(flow.children) : []),
      ...Array.from(content.children).filter((element) => element !== flow && !columns.includes(element)),
    ]
      .filter((element) => element.matches("section"));
    if (!sections.length) sections.push(...Array.from(content.children).filter((element) => element.matches("section")));
    const seen = new Set();
    const allSections = sections.filter((section) => {
      if (seen.has(section)) return false;
      seen.add(section);
      return true;
    });

    if (!flow) {
      flow = node("div", "hu-ad-profile-v2-flow");
      flow.dataset.huAdProfileV2Flow = "true";
    }
    const inquiry = allSections.find((section) => /üzenet/.test(sectionTitle(section)));
    const find = (pattern) => allSections.find((section) => pattern.test(sectionTitle(section)));
    const hours = find(/munkaidő|nyitvatartás/);
    const contacts = find(/^kapcsolat$/);
    let gallery = allSections.find(section => section.dataset.profileArea === "gallery") || find(/referenciamunkák|bemutató munkaképek/);
    let description = find(/bemutatkozás/);
    let categories = find(/szakmák és kategóriák|kategóriák/);
    const publicData = find(/nyilvános adatai/);
    let socials = find(/közösségi oldalak/);
    const google = find(/google|helyszín/);

    // Complete public detail only. The compact card renderer above is unchanged.
    const social = record.socials && typeof record.socials === "object" ? record.socials :
      record.social && typeof record.social === "object" ? record.social : {};
    const missing = (target, value = "Nincs megadva nyilvános adat.") =>
      target.append(node("p", "hu-ad-profile-v2-missing", value));
    const extraSection = (title, className = "") => {
      const section = node("section", `hu-ad-profile-v2-extra ${className}`.trim());
      section.append(node("h3", "sm-box-title", title));
      allSections.push(section);
      return section;
    };
    if (contacts) {
      contacts.querySelector(".hu-ad-profile-v2-company-lead")?.remove();
      const companyLead = node("div", "hu-ad-profile-v2-company-lead");
      companyLead.append(node("p", "hu-ad-profile-v2-company-name", text(record.name)));
      companyLead.append(node("p", "hu-ad-profile-v2-company-address", address || "Pontos nyilvános cím nincs megadva."));
      contacts.querySelector("h3")?.after(companyLead);
      const contactList = node("div", "hu-ad-profile-v2-full-contacts");
      const phones = unique([...(Array.isArray(record.phones) ? record.phones : []), record.phone]);
      const messenger = safeUrl(record.messenger || social.messenger);
      const rows = [
        ["Telefonszámok", phones.map((value) => {
          const person = (record.phoneContacts || []).find((row) => row.number === value);
          return [person?.name ? `${person.name}: ${value}` : value, phoneHref(value)];
        })],
        ["Viber", [[record.viber, phoneHref(record.viber) ? `viber://chat?number=${encodeURIComponent(text(record.viber).replace(/[^\d+]/g, ""))}` : ""]]],
        ["WhatsApp", [[record.whatsapp, phoneHref(record.whatsapp) ? `https://wa.me/${text(record.whatsapp).replace(/\D/g, "")}` : ""]]],
        ["Messenger", [[messenger, messenger]]],
        ["E-mail", [[record.publicEmailName ? `${record.publicEmailName}: ${record.email}` : record.email, emailHref(record.email)]]],
        ["Weboldal", [[record.website, safeUrl(record.website)]]],
      ];
      const contactKinds = {Telefonszámok:"phone", Viber:"viber", WhatsApp:"whatsapp", Messenger:"messenger", "E-mail":"email", Weboldal:"website"};
      const fullContact = (kind, label, href, value) => {
        const anchor = compactContact(kind, label, href, value, true);
        anchor.querySelector(".hu-ad-profile-v2-app-name")?.remove();
        anchor.classList.add("hu-ad-profile-v2-full-contact-link");
        anchor.addEventListener("click", () => {
          contactList.querySelectorAll(".hu-contact-selected").forEach(other => other.classList.remove("hu-contact-selected"));
          anchor.classList.add("hu-contact-selected");
          // Restart the short feedback animation without changing the real link action.
          anchor.classList.remove("hu-contact-tap");
          void anchor.offsetWidth;
          anchor.classList.add("hu-contact-tap");
        });
        return anchor;
      };
      rows.forEach(([label, values]) => {
        const row = node("div", "hu-ad-profile-v2-full-contact");
        row.append(node("strong", "", `${label}: `));
        const links = values.filter(([, href]) => href);
        if (!links.length) row.append(node("span", "hu-ad-profile-v2-missing", "Nincs megadva nyilvánosan."));
        links.forEach(([value, href]) => row.append(fullContact(contactKinds[label], label, href, value)));
        contactList.append(row);
      });
      for (const person of Array.isArray(record.phoneContacts) ? record.phoneContacts : []) {
        if (!phoneHref(person.number)) continue;
        const row = node("div", "hu-ad-profile-v2-full-contact");
        if (person.whatsapp) row.append(fullContact("whatsapp", "WhatsApp", `https://wa.me/${person.number.replace(/\D/g, "")}`, `${person.name || person.number} · WhatsApp`));
        if (person.viber) row.append(fullContact("viber", "Viber", `viber://chat?number=${encodeURIComponent(person.number.replace(/[^\d+]/g, ""))}`, `${person.name || person.number} · Viber`));
        if (row.childElementCount) contactList.append(row);
      }
      const previous = contacts.querySelector(".hu-ad-detail__contact-list, .hu-ad-profile-v2-full-contacts");
      if (previous) previous.replaceWith(contactList);
      else contacts.append(contactList);
    }
    if (publicData) {
      const business = node("dl", "hu-ad-profile-v2-business");
      for (const [label, value] of [
        ["Cégnév / hirdető neve", record.name],
        ["Nyilvános cím", address],
        ["Irányítószám", record.zip],
        ["Település", record.city],
        ["Megye", record.county],
      ]) business.append(node("dt", "", label), node("dd", "", text(value) || "Nincs megadva nyilvánosan."));
      publicData.querySelector(".hu-ad-profile-v2-business")?.remove();
      publicData.querySelector("h3")?.after(business);
      if (!safeImage(record.imageUrl) && !publicData.querySelector(".hu-ad-profile-v2-missing"))
        missing(publicData, "Céges logó nincs megadva.");
    }
    if (!gallery) { gallery = extraSection("Referenciamunkák"); missing(gallery, "A hirdető még nem tett közzé referenciaképet."); }
    gallery.setAttribute("aria-label", "A hirdető képei");
    gallery.querySelector("h3")?.remove();
    if (!description) { description = extraSection("Bemutatkozás"); missing(description, text(record.description) || "A hirdető még nem adott meg bemutatkozást."); }
    for (const [key,label] of [["cardPayment","Bankkártyás fizetés"],["guarantee","Garancia"],["freeSurvey","Ingyenes felmérés"]]) {
      if (record.extras?.[key] === true && !description.querySelector(`[data-public-extra="${key}"]`)) {
        const extra = node("p", "", label); extra.dataset.publicExtra = key; description.append(extra);
      }
    }
    if (safeUrl(record.embeddedVideoUrl) && !description.querySelector("[data-public-embedded-video]")) {
      const video = link("A hirdető videójának megnyitása", safeUrl(record.embeddedVideoUrl));
      video.dataset.publicEmbeddedVideo = ""; description.append(video);
    }
    if (!categories) { categories = extraSection("Szakmák és kategóriák"); missing(categories, "Nincs megadva nyilvános kategória."); }

    const dates = node("section", "hu-ad-profile-v2-extra hu-ad-profile-v2-dates");
    dates.append(node("h3", "sm-box-title", "Hirdetés adatai"));
    appendDateLine(dates, "Csatlakozott", record.firstPublishedAt);
    appendDateLine(dates, "Jóváhagyva", record.approvedAt);
    if (dates.childElementCount === 1) missing(dates, "A közzététel és a csatlakozás dátuma nincs megadva.");
    allSections.push(dates);

    const videosEnabled = record.videos?.enabled === true;
    const videoUrls = record.videos?.enabled === true && Array.isArray(record.videos.urls)
      ? record.videos.urls
      : videosEnabled && record.video?.enabled === true && Array.isArray(record.video.items)
        ? record.video.items.map((item) => item?.url)
        : [];
    if (!socials) {
      socials = node("section", "hu-ad-profile-v2-extra");
      socials.append(node("h3", "sm-box-title", "Közösségi oldalak és videók"));
      allSections.push(socials);
    }
    if (socials) {
      let socialLinks = socials.querySelector(":scope > .hu-ad-profile-v2-social-links");
      if (!socialLinks) {
        socialLinks = node("div", "hu-ad-profile-v2-social-links");
        socials.append(socialLinks);
      }
      socialLinks.replaceChildren();
      const items = [
        ["Messenger", record.messenger || social.messenger],
        ["Facebook", social.facebook], ["Instagram", social.instagram],
        ["LinkedIn", social.linkedin], ["TikTok", social.tiktok],
        ["X", social.x || social.twitter],
      ];
      const nativeAnchors = Array.from(socials.querySelectorAll('a[href]'));
      const knownHrefs = new Set(nativeAnchors.map((anchor) => safeUrl(anchor.href)).filter(Boolean));
      const appendSocialLink = (label, value) => {
        const href = safeUrl(value);
        if (href && !knownHrefs.has(href)) {
          socialLinks.append(link(`${label} · ${href.replace(/^https?:\/\/(?:www\.)?/, "").replace(/\/$/, "")}`, href, "hu-ad-profile-v2-social-link"));
          knownHrefs.add(href);
        } else if (href) {
          const existing = nativeAnchors.find(anchor => safeUrl(anchor.href) === href);
          if (existing) existing.textContent = `${label} · ${href.replace(/^https?:\/\/(?:www\.)?/, "").replace(/\/$/, "")}`;
        }
      };
      items.forEach(([label, value]) => appendSocialLink(label, value));
      socials.querySelectorAll("a[href]").forEach(keepOriginalPage);
      if (videosEnabled) appendSocialLink("YouTube", social.youtube);
      if (videosEnabled) {
        videoUrls.forEach((url, index) => {
          appendSocialLink(`YouTube-videó ${index + 1}`, url);
        });
      } else {
        Array.from(socials.querySelectorAll('a[href]')).forEach((anchor) => {
          const href = safeUrl(anchor.href);
          let host = "";
          try { host = new URL(href).hostname.toLowerCase(); } catch (_) {}
          if (host === "youtube.com" || host.endsWith(".youtube.com") || host === "youtu.be" ||
              /youtube|saját videó/i.test(anchor.textContent || "")) {
            const row = anchor.closest("p");
            if (row && row.querySelectorAll("a").length === 1) row.remove();
            else anchor.remove();
          }
        });
      }
      const profileRows = node("div", "hu-ad-profile-v2-social-status");
      for (const [label, value] of [
        ["Messenger", record.messenger || social.messenger], ["LinkedIn", social.linkedin],
        ["Facebook", social.facebook], ["Instagram", social.instagram],
        ["TikTok", social.tiktok], ["X / Twitter", social.x || social.twitter],
        ["YouTube", videosEnabled ? social.youtube || videoUrls[0] : ""],
      ]) {
        if (safeUrl(value)) continue;
        profileRows.append(node("p", "hu-ad-profile-v2-missing", `${label}: ${label === "YouTube" && !videosEnabled ? "nincs engedélyezett nyilvános videó." : "nincs megadva nyilvános profil."}`));
      }
      socials.querySelector(".hu-ad-profile-v2-social-status")?.remove();
      socials.append(profileRows);
    }

    const socialPreview = makeSocialPreview([
      ["Facebook", social.facebook, "facebook"], ["Instagram", social.instagram, "instagram"],
      ["TikTok", social.tiktok, "tiktok"], ["X", social.x || social.twitter, "twitter"],
      ...(videosEnabled ? videoUrls.map((url, index) => [`YouTube ${index + 1}`, url]) : []),
    ], signal, record.socialPreviewPlatform);
    allSections.push(socialPreview);

    // Only explicitly accepted AND public partnerships are eligible for display.
    const partners = (Array.isArray(record.teamPartners) ? record.teamPartners : [])
      .filter((partner) => partner && partner.accepted === true &&
        (partner.isPublic === true || partner.public === true || partner.visibility === "public"));
    const partnerSection = node("section", "hu-ad-profile-v2-extra hu-ad-profile-v2-partners");
    partnerSection.append(node("h3", "sm-box-title", "Elfogadott partnerkapcsolatok"));
    partners.forEach((partner) => {
      const item = node("div", "hu-ad-profile-v2-partner");
      const imageUrl = safeImage(partner.logoUrl);
      if (imageUrl) {
        const image = node("img", "hu-ad-profile-v2-partner-logo");
        image.src = imageUrl;
        image.alt = `${text(partner.name) || "Partner"} logója`;
        image.loading = "lazy";
        image.decoding = "async";
        item.append(image);
      }
      const profileUrl = safeUrl(partner.profileUrl);
      item.append(profileUrl ? link(partner.name || "Partner adatlapja", profileUrl) : node("span", "", partner.name || "Partner"));
      partnerSection.append(item);
    });
    if (!partners.length) missing(partnerSection, "Nincs közzétett, elfogadott brigádpartner.");
    allSections.push(partnerSection);

    const screenshotUrl = safeImage(record.websiteScreenshotUrl);
    const screenshot = node("section", "hu-ad-profile-v2-extra hu-ad-profile-v2-website-shot");
    screenshot.append(node("h3", "sm-box-title", "Weboldal"));
    if (screenshotUrl) {
      const image = node("img", "", "");
      image.src = screenshotUrl;
      image.alt = `A(z) ${text(record.name) || "hirdető"} által feltöltött weboldal-képernyőkép`;
      image.loading = "lazy";
      image.decoding = "async";
      screenshot.append(image);
    }
    if (!screenshotUrl) missing(screenshot, "A hirdető nem tett közzé saját weboldal-képernyőképet.");
    allSections.push(screenshot);

    const approvalOkay = record.verification?.approved === true &&
      record.kind !== "platform" && record.isTest !== true && record.isDemo !== true && record.demo !== true;
    const ratingValue = Number(record.google?.rating);
    const hasRating = record.google?.consent === true && Number.isFinite(ratingValue) && ratingValue >= 1 && ratingValue <= 5;
    const hasFavoriteCount = Number.isInteger(record.favoriteCount) && record.favoriteCount >= 0;
    {
      const trust = node("aside", "hu-ad-profile-v2-trust");
      trust.setAttribute("aria-label", "Nyilvános bizalmi adatok");
      if (approvalOkay) {
        const seal = node("div", "hu-ad-profile-v2-seal");
        seal.setAttribute("role", "img");
        seal.setAttribute("aria-label", "Szakmester által jóváhagyott hirdető");
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 100 100");
        svg.setAttribute("aria-hidden", "true");
        const circle = document.createElementNS(svg.namespaceURI, "circle");
        circle.setAttribute("cx", "50"); circle.setAttribute("cy", "50"); circle.setAttribute("r", "43");
        circle.setAttribute("fill", "#f17928"); circle.setAttribute("stroke", "#102b4c"); circle.setAttribute("stroke-width", "5");
        const check = document.createElementNS(svg.namespaceURI, "path");
        check.setAttribute("d", "M29 51l14 14 29-31"); check.setAttribute("fill", "none");
        check.setAttribute("stroke", "#fffaf2"); check.setAttribute("stroke-width", "8");
        check.setAttribute("stroke-linecap", "round"); check.setAttribute("stroke-linejoin", "round");
        svg.append(circle, check);
        seal.append(svg, node("span", "", "Jóváhagyott hirdető"));
        trust.append(seal);
      }
      const previousTrust = shell.querySelector(":scope > .hu-ad-profile-v2-trust");
      if (hasRating) {
        const nativeGoogleRating = google?.querySelector(".hu-ad-detail__google-rating") ||
          previousTrust?.querySelector(".hu-ad-detail__google-rating");
        const profile = nativeGoogleRating?.querySelector(".hu-ad-detail__google-link");
        const profileHref = safeUrl(record.google.placeUrl);
        const ratingLine = node("p", "hu-ad-detail__google-rating");
        ratingLine.append(node("span", "", "Google-értékelés:"), node("strong", "", `${ratingValue.toLocaleString("hu-HU", { maximumFractionDigits: 1 })} / 5`));
        const ratingCount = Number(record.google.ratingCount);
        if (Number.isFinite(ratingCount) && ratingCount > 0) ratingLine.append(node("span", "", `(${ratingCount.toLocaleString("hu-HU")} értékelés)`));
        if (profileHref) {
          const ratingProfile = profile || link("Megtekintés a Google-adatlapon", profileHref, "hu-ad-detail__google-link");
          ratingProfile.href = profileHref;
          ratingProfile.target = "_blank";
          ratingProfile.rel = "noopener noreferrer";
          ratingLine.append(ratingProfile);
        }
        trust.append(ratingLine);
      }
      if (text(record.firstPublishedAt)) {
        const timestamp = Date.parse(record.firstPublishedAt);
        const joined = Number.isFinite(timestamp) ? new Date(timestamp).toLocaleDateString("hu-HU") : text(record.firstPublishedAt);
        trust.append(node("p", "hu-ad-profile-v2-trust-line", `Csatlakozott: ${joined}`));
      }
      if (hasFavoriteCount) {
        trust.append(node("p", "hu-ad-profile-v2-trust-line", `${Number(record.favoriteCount).toLocaleString("hu-HU")} mentés`));
      }
      if (!approvalOkay) missing(trust, record.kind === "platform" || record.isTest === true || record.isDemo === true
        ? "Bemutató / próbahirdetés — nem jóváhagyott mesterprofil."
        : "Jóváhagyási pecsét nem érhető el.");
      if (!hasRating) missing(trust, "Google-értékelés: nincs hozzájárulással közzétett, ellenőrzött értékelés.");
      if (!hasFavoriteCount) missing(trust, "A kedvencek száma jelenleg nem érhető el.");
      if (!text(record.firstPublishedAt)) missing(trust, "Csatlakozás dátuma: nincs megadva.");
      if (trust.childElementCount) {
        if (!previousTrust) shell.append(trust);
        else previousTrust.replaceWith(trust);
      }
    }

    const ordered = unique([
      contacts, socials, socialPreview, hours, gallery, google, description, publicData, categories, dates,
      partnerSection, screenshot,
    ].filter(Boolean).map((section) => String(allSections.indexOf(section))));
    const preferred = ordered.map((index) => allSections[Number(index)]).filter(Boolean);
    const included = new Set(preferred);
    const remainder = allSections.filter((section) => !included.has(section) && section !== inquiry);
    flow.replaceChildren();
    [...preferred, ...remainder].forEach((section) => {
      section.classList.add("sm-card-box", "hu-ad-profile-v2-section");
      section.style.setProperty("width", "100%", "important");
      section.style.setProperty("max-width", "none", "important");
      section.querySelector("h3")?.classList.add("sm-box-title");
      flow.append(section);
    });
    flow.dataset.layout = "company-gallery";
    for (const [area, section] of Object.entries({
      contacts, socials, socialPreview, hours, gallery, map: google, description,
    })) {
      if (section) section.dataset.profileArea = area;
    }
    unsectioned.forEach((element) => flow.append(element));
    if (inquiry) {
      inquiry.classList.add("hu-ad-profile-v2-section", "hu-ad-profile-v2-inquiry");
      flow.append(inquiry);
    }
    columns.forEach((column) => column.remove());
    content.querySelectorAll(":scope > section").forEach((section) => {
      if (section !== flow && section !== inquiry && !flow.contains(section)) flow.append(section);
    });
    if (flow.parentElement !== content) content.append(flow);

    const table = hours?.querySelector("table");
    const status = hours?.querySelector(".hu-premium-open-status");
    status?.setAttribute("role", "status");
    status?.setAttribute("aria-live", "polite");
    if (table) {
      table.classList.add("hu-ad-profile-v2-week");
      const shortDays = ["H", "K", "Sze", "Cs", "P", "Szo", "V"];
      table.querySelectorAll("tbody th").forEach((heading, index) => {
        if (heading.querySelector("abbr")) return;
        const full = text(heading.textContent);
        const abbreviation = node("abbr", "", shortDays[index] || full);
        abbreviation.title = full;
        heading.replaceChildren(node("span", "hu-ad-profile-v2-day-full", full), abbreviation);
      });
      table.querySelectorAll("tbody td").forEach((cell) => {
        if (cell.querySelector(".hu-ad-profile-v2-hour-full")) return;
        const full = text(cell.textContent);
        if (!/nincs megadva/i.test(full)) return;
        cell.setAttribute("aria-label", full);
        const short = node("span", "hu-ad-profile-v2-hour-short", "—");
        short.title = full;
        cell.replaceChildren(node("span", "hu-ad-profile-v2-hour-full", full), short);
      });
      let bar = hours.querySelector(".hu-ad-profile-v2-hours-bar");
      if (!bar) { bar = node("div", "hu-ad-profile-v2-hours-bar"); hours.querySelector("h3")?.after(bar); }
      if (status) bar.append(status);
      bar.append(table);
    }
    status?.classList.add("hu-ad-profile-v2-live-status");
    if (!dialog.querySelector(".hu-ad-share-options")) {
      const canonical = safeUrl(record.publicUrl) || (record.id
        ? `https://www.szakmester.hu/hirdetes.php?type=${record.kind === "worker" ? "worker" : "master"}&id=${encodeURIComponent(record.id)}`
        : "");
      const sharing = shareLinks(canonical, text(record.name));
      if (sharing) (dialog.querySelector(".hu-master-dialog__actions") || dialog).append(sharing);
    }
    return dialog;
  }

  window.HuAdvertiserProfile = window.HuAdvertiserProfile || {};
  window.HuAdvertiserProfile.decorateCard = decorateCard;
  window.HuAdvertiserProfile.decorateDialog = decorateDialog;
  // An async presentation script may arrive after the first public dialog opened.
  document.querySelectorAll("dialog[open]").forEach(dialog => {
    const view = dialog.__huPublicProfileView;
    if (view && !view.signal?.aborted) decorateDialog(dialog, view.record, view.signal);
  });
  window.HuAdvertiserProfile.shareLinks = shareLinks;
  const listing = document.querySelector("[data-hu-listing-share]");
  if (listing && !listing.querySelector(".hu-ad-share-options")) {
    const sharing = shareLinks(document.querySelector('link[rel="canonical"]')?.href || location.href,
      text(listing.querySelector("h1")?.textContent));
    if (sharing) listing.append(sharing);
  }
})();
