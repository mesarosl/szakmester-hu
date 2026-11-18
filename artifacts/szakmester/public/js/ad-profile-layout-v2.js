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

  function sharePayload(record = {}, url = "") {
    const phones = unique([...(Array.isArray(record.phones) ? record.phones : []),record.phone]).filter(phoneHref);
    return {
      title: text(record.name) || "Szakmester.hu hirdetés",
      text: [text(record.name), unique([record.category, record.city]).join(" · "),
        phones.length ? `Telefon: ${phones.join(", ")}` : "",
        "A teljes hirdetés megnyitása:"].filter(Boolean).join("\n"),
      url: safeUrl(url || record.publicUrl),
    };
  }
  function shareLinks(url, title, record = {}) {
    const canonical = safeUrl(url);
    if (!canonical) return null;
    const group = node("section", "hu-ad-share-options");
    group.setAttribute("aria-label", "A hirdetés megosztása");
    group.append(node("h3", "", "Hirdetés megosztása"));
    const links = node("div", "hu-ad-share-options__links");
    const payload = sharePayload({...record,name:record.name || title},canonical);
    const message = `${payload.text}\n${canonical}`;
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

  function makeSocialPreview(items, preferred = "", imageValue = "") {
    const selected = items.find(([, value, key]) => key === preferred && safeUrl(value));
    const imageUrl = safeImage(imageValue);
    if (!selected || !imageUrl) return null;
    const [label, value] = selected;
    const section = node("section", "hu-ad-profile-v2-extra hu-ad-profile-v2-social-preview");
    section.setAttribute("aria-label", `${label} – a hirdető által választott állókép`);
    const anchor = link("", safeUrl(value), "hu-ad-profile-v2-social-still-link");
    anchor.setAttribute("aria-label", `${label} megnyitása külön lapon`);
    const image = node("img", "hu-ad-profile-v2-social-still");
    image.src = imageUrl;
    image.alt = `${label} – a hirdető közösségi oldalának állóképe`;
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => section.remove(), {once:true});
    anchor.append(image);
    section.append(anchor);
    return section;
  }

  // Local SVG marks: no social-network embed or third-party image request.
  const socialMarks = {
    Facebook: "M24 12a12 12 0 1 0-13.9 11.9v-8.4H7v-3.5h3.1V9.3c0-3.1 1.8-4.8 4.6-4.8 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z",
    Instagram: "M7 0h10a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7V7a7 7 0 0 1 7-7Zm0 2a5 5 0 0 0-5 5v10a5 5 0 0 0 5 5h10a5 5 0 0 0 5-5V7a5 5 0 0 0-5-5Zm5 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm6.5-4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z",
    LinkedIn: "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46ZM5.32 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.1 20.45H3.54V9H7.1ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
    TikTok: "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z",
    X: "M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.59l5.25 6.94ZM17.61 20.64h2.04L6.49 3.24H4.3Z",
    YouTube: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.5 15.6V8.4L15.8 12Z",
    Messenger: "M12 0C5.24 0 0 4.95 0 11.64c0 3.5 1.43 6.52 3.77 8.61l.39 2.82a.96.96 0 0 0 1.35.85l2.38-1.05A13 13 0 0 0 12 23.28c6.76 0 12-4.95 12-11.64S18.76 0 12 0Zm6.81 7.44c.52-.03.97.57.63 1.09l-4.18 6.46a.71.71 0 0 1-.98.21l-3.87-2.5a.44.44 0 0 0-.49.01l-4.36 3.01c-.64.44-1.42-.32-1-.97l4.18-6.46a.71.71 0 0 1 .98-.21l3.87 2.51c.15.1.34.09.49-.01l4.36-3.01Z",
  };
  function socialProfileName(href, platform) {
    const url = new URL(href), parts = url.pathname.split("/").filter(Boolean);
    let name = parts.at(-1) || "";
    if (platform === "Facebook" && /^(people|pages)$/.test(parts[0] || "") && parts[1]) name = parts[1];
    if (name === "profile.php") name = url.searchParams.get("id") || "";
    if (platform === "YouTube" && /^(watch|shorts|embed)$/.test(parts[0] || "")) return "YouTube-videó";
    try { name = decodeURIComponent(name); } catch (_) {}
    return name || url.hostname.replace(/^www\./, "");
  }
  function socialProfileRow(platform, value, caption = "") {
    const href = safeUrl(value);
    const row = href ? link("", href, "hu-ad-social-profile") : node("span", "hu-ad-social-profile hu-ad-social-profile--inactive");
    row.dataset.socialPlatform = platform;
    const name = href ? caption || socialProfileName(href, platform) : platform;
    row.title = href ? `${platform}: ${name}` : `${platform}: nincs megadva aktív nyilvános profil`;
    row.setAttribute("aria-label", row.title);
    if (!href) row.setAttribute("aria-disabled", "true");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "currentColor");
    if (platform === "Instagram") svg.setAttribute("fill-rule", "evenodd");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", socialMarks[platform]);
    svg.append(path);
    row.append(svg, node("span", "hu-ad-social-profile__name", name));
    return row;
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
    if (google && record.kind === "platform" && record.google?.isSample === true && text(record.sampleLocation?.address)) {
      google.querySelector(".hu-ad-sample-location")?.remove();
      google.querySelector("h3").textContent = "Google Maps · mintahelyszín";
      const place = node("div", "hu-ad-sample-location");
      place.append(node("strong", "", text(record.sampleLocation.address)),
        node("p", "", text(record.sampleLocation.note)));
      const mapsUrl = new URL("https://www.google.com/maps/search/");
      mapsUrl.searchParams.set("api", "1");
      mapsUrl.searchParams.set("query", text(record.sampleLocation.address));
      place.append(link("Megnyitás a Google Mapsben", mapsUrl.href));
      google.querySelector("h3").after(place);
    }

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
      const selectedContact = node("p", "hu-ad-profile-v2-contact-recipient");
      selectedContact.setAttribute("role", "status");
      selectedContact.setAttribute("aria-live", "polite");
      selectedContact.hidden = true;
      const contactPeople = Array.isArray(record.phoneContacts) ? record.phoneContacts : [];
      const contactPerson = value => contactPeople.find(person =>
        phoneHref(person.number) && phoneHref(person.number) === phoneHref(value));
      const phones = unique([...(Array.isArray(record.phones) ? record.phones : []), record.phone]);
      const messenger = safeUrl(record.messenger || social.messenger);
      const rows = [
        ["Telefonszámok", phones.map((value) => {
           const person = contactPerson(value);
           const name = text(person?.name);
           return [name ? `${name}: ${value}` : value, phoneHref(value), name];
        })],
        ["Viber", [[record.viber, phoneHref(record.viber) ? `viber://chat?number=${encodeURIComponent(text(record.viber).replace(/[^\d+]/g, ""))}` : ""]]],
        ["WhatsApp", [[record.whatsapp, phoneHref(record.whatsapp) ? `https://wa.me/${text(record.whatsapp).replace(/\D/g, "")}` : ""]]],
        ["Messenger", [[messenger, messenger]]],
        ["E-mail", [[record.publicEmailName ? `${record.publicEmailName}: ${record.email}` : record.email, emailHref(record.email)]]],
        ["Weboldal", [[record.website, safeUrl(record.website)]]],
      ];
      const contactKinds = {Telefonszámok:"phone", Viber:"viber", WhatsApp:"whatsapp", Messenger:"messenger", "E-mail":"email", Weboldal:"website"};
      const fullContact = (kind, label, href, value, recipientName = "") => {
        const anchor = compactContact(kind, label, href, value, true);
        const recipient = ["phone", "viber", "whatsapp"].includes(kind)
          ? text(recipientName) || text(contactPerson(value)?.name)
          : "";
        if (recipient) {
          anchor.title = `${label} · Kit keres? ${recipient}`;
          anchor.setAttribute("aria-label", `${label}: ${value}. Kit keres? ${recipient}`);
          anchor.dataset.contactRecipient = recipient;
        }
        anchor.querySelector(".hu-ad-profile-v2-app-name")?.remove();
        anchor.classList.add("hu-ad-profile-v2-full-contact-link");
        anchor.addEventListener("click", () => {
          contactList.querySelectorAll(".hu-contact-selected").forEach(other => other.classList.remove("hu-contact-selected"));
          anchor.classList.add("hu-contact-selected");
          selectedContact.hidden = true;
          selectedContact.textContent = "";
          if (recipient) {
            selectedContact.textContent = `Kit keres? ${recipient}`;
            selectedContact.hidden = false;
            anchor.after(selectedContact);
          }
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
        const valueGroup = node("div", "hu-ad-profile-v2-contact-values");
        const links = values.filter(([, href]) => href);
        if (!links.length) valueGroup.append(node("span", "hu-ad-profile-v2-missing", "Nincs megadva nyilvánosan."));
        links.forEach(([value, href, recipient]) => valueGroup.append(fullContact(contactKinds[label], label, href, value, recipient)));
        row.append(valueGroup);
        contactList.append(row);
      });
      for (const person of Array.isArray(record.phoneContacts) ? record.phoneContacts : []) {
        if (!phoneHref(person.number)) continue;
        for (const [kind, label, href] of [
          ["whatsapp", "WhatsApp", `https://wa.me/${person.number.replace(/\D/g, "")}`],
          ["viber", "Viber", `viber://chat?number=${encodeURIComponent(person.number.replace(/[^\d+]/g, ""))}`],
        ]) {
          if (!person[kind] || phoneHref(record[kind]) === phoneHref(person.number)) continue;
          const row = node("div", "hu-ad-profile-v2-full-contact");
          const values = node("div", "hu-ad-profile-v2-contact-values");
          values.append(fullContact(kind, label, href, `${text(person.name) || person.number} · ${label}`, person.name));
          row.append(node("strong", "", `${label}: `), values);
          contactList.append(row);
        }
      }
      contactList.append(selectedContact);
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
      // Replace the old platform-name / full-URL rows, not other public content.
      socials.querySelectorAll('a[href]').forEach(anchor => {
        const href = safeUrl(anchor.getAttribute("href"));
        let host = "";
        try { host = new URL(href).hostname.replace(/^www\./, ""); } catch (_) {}
        if (!/(^|\.)(facebook\.com|fb\.com|instagram\.com|linkedin\.com|tiktok\.com|x\.com|twitter\.com|youtube\.com|youtu\.be|m\.me|messenger\.com)$/.test(host)) return;
        const paragraph = anchor.closest(".hu-ad-detail__contact-row,p");
        if (paragraph && socials.contains(paragraph)) paragraph.remove();
        else anchor.remove();
      });
      socials.querySelector(".hu-ad-profile-v2-social-status")?.remove();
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
        ["YouTube", videosEnabled ? social.youtube || videoUrls[0] : ""],
      ];
      items.forEach(([platform, value]) => socialLinks.append(socialProfileRow(platform, value)));
      if (videosEnabled) {
        unique(videoUrls).forEach((url, index) => {
          if (!safeUrl(url) || safeUrl(url) === safeUrl(social.youtube || videoUrls[0])) return;
          socialLinks.append(socialProfileRow("YouTube", url, `YouTube-videó ${index + 1}`));
        });
      }
    }

    const socialPreview = makeSocialPreview([
      ["Facebook", social.facebook, "facebook"], ["Instagram", social.instagram, "instagram"],
      ["TikTok", social.tiktok, "tiktok"], ["X", social.x || social.twitter, "twitter"],
    ], record.socialPreviewPlatform, record.socialPreviewImageUrl);
    if (socialPreview) allSections.push(socialPreview);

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
    screenshot.append(node("h3", "sm-box-title", "A hirdető weboldala"));
    const websiteUrl = safeUrl(record.website);
    if (websiteUrl) screenshot.append(link(websiteUrl, websiteUrl, "hu-ad-profile-v2-website-link"));
    if (screenshotUrl) {
      const image = node("img", "", "");
      image.src = screenshotUrl;
      image.alt = `A(z) ${text(record.name) || "hirdető"} által feltöltött weboldal-képernyőkép`;
      image.loading = "lazy";
      image.decoding = "async";
      image.addEventListener("error", () => {
        const preview = image.closest(".hu-ad-profile-v2-website-still-link");
        (preview || image).remove();
      }, {once:true});
      if (websiteUrl) {
        const anchor = link("", websiteUrl, "hu-ad-profile-v2-website-still-link");
        anchor.setAttribute("aria-label", "A hirdető weboldalának megnyitása külön lapon");
        anchor.append(image);
        screenshot.append(anchor);
      } else screenshot.append(image);
    }
    if (!screenshotUrl && !websiteUrl) missing(screenshot, "Saját weboldal nincs megadva nyilvánosan.");
    allSections.push(screenshot);

    const approvalOkay = record.verification?.approved === true &&
      record.isTest !== true && record.isFictional !== true && record.isDemo !== true && record.demo !== true;
    const ratingValue = Number(record.google?.rating);
    const hasRating = record.google?.consent === true && Number.isFinite(ratingValue) && ratingValue >= 1 && ratingValue <= 5;
    const hasFavoriteCount = Number.isInteger(record.favoriteCount) && record.favoriteCount >= 0;
    {
      const trust = node("aside", "hu-ad-profile-v2-trust");
      trust.setAttribute("aria-label", "Nyilvános bizalmi adatok");
      if (approvalOkay) {
        const seal = node("div", "hu-ad-profile-v2-seal");
        seal.setAttribute("role", "img");
        seal.setAttribute("aria-label", "Ellenőrzött hirdetés – a Szakmester.hu által elfogadva");
        seal.title = "A hirdetést a Szakmester.hu elfogadta. Nem szakmai garancia vagy Google-minősítés.";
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
        const caption = node("span");
        caption.append(node("strong", "", "ELLENŐRZÖTT HIRDETÉS"), node("small", "", "Szakmester.hu · jóváhagyva"));
        seal.append(svg, caption);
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
        if (!previousTrust) (hero || navigation).after(trust);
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
    if (hours && table && record.kind === "platform" && record.customerService?.note) {
      hours.classList.add("hu-ad-office-hours");
      hours.querySelector("h3").textContent = "Munkaidő és ügyfélfogadás";
      hours.querySelector(".hu-ad-office-contact")?.remove();
      hours.querySelectorAll(".hu-ad-detail__hours-note").forEach(note => note.remove());
      const contact = node("div", "hu-ad-office-contact");
      contact.append(node("strong", "", text(record.customerService.note)));
      const channels = node("div", "hu-ad-office-contact__channels");
      for (const [kind, label, value, href] of [
        ["phone", "Telefon", record.phone, phoneHref(record.phone)],
        ["email", "E-mail", record.email, emailHref(record.email)],
      ]) {
        const anchor = compactContact(kind, label, href, value);
        if (anchor) { anchor.append(node("span", "", label)); channels.append(anchor); }
      }
      contact.append(channels, node("small", "", "Magyarországi helyi idő · Europe/Budapest"));
      hours.querySelector("h3").after(contact);
      const today = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].indexOf(
        new Intl.DateTimeFormat("en-GB", {weekday:"short",timeZone:"Europe/Budapest"}).format(new Date()));
      table.querySelectorAll("tbody tr").forEach((row, index) => {
        const entry = record.openingHours?.find(day => day.day === index), cell = row.querySelector("td");
        if (!entry || !cell) return;
        row.classList.toggle("hu-ad-office-hours__today", index === today);
        cell.replaceChildren();
        if (entry.closed === true) cell.append(node("span", "hu-ad-office-hours__closed", "Zárva"));
        else (entry.sessions || [entry]).forEach(slot => {
          const time = node("span", "hu-ad-office-hours__slot", `${slot.from}–${slot.to}`);
          cell.append(time);
        });
      });
    }
    status?.classList.add("hu-ad-profile-v2-live-status");
    if (!dialog.querySelector(".hu-ad-share-options")) {
      const canonical = safeUrl(record.publicUrl) || (record.id
        ? `https://www.szakmester.hu/hirdetes.php?type=${record.kind === "worker" ? "worker" : "master"}&id=${encodeURIComponent(record.id)}`
        : "");
      const sharing = shareLinks(canonical, text(record.name), record);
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
  window.HuAdvertiserProfile.sharePayload = sharePayload;
  const listing = document.querySelector("[data-hu-listing-share]");
  if (listing && !listing.querySelector(".hu-ad-share-options")) {
    let record = {};
    try { record = JSON.parse(document.getElementById("hu-shared-master-record")?.textContent || "{}"); } catch (_) {}
    const sharing = shareLinks(document.querySelector('link[rel="canonical"]')?.href || location.href,
      text(listing.querySelector("h1")?.textContent), record);
    if (sharing) listing.append(sharing);
  }
})();
