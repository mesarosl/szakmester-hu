(() => {
  "use strict";
  const core = window.MasterKitCore;
  const $ = id => document.getElementById(id);
  const dayNames = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
  const monthNames = ["Január", "Február", "Március", "Április", "Május", "Június", "Július", "Augusztus", "Szeptember", "Október", "November", "December"];
  const assets = "./images/";
  const hours = Array.from({ length: 7 }, (_, day) => ({
    day, closed: day === 6, from: "08:00", to: day === 5 ? "12:00" : "17:00"
  }));
  // Synthetic owner-response envelope: never request private account data.
  const response = { draft: { listings: [
    { displayName: "Kovács Bence", company: "Fényvonal Szerelés", profession: "Villanyszerelő", city: "Budapest", primaryColor: "#F1C40F", secondaryColor: "#1A1A1A",
      description: "Villanyszerelési bemutató adatlap. A személy, a vállalkozás és minden szakmai adat kizárólag MINTAADAT.",
      images: ["work-2.webp", "work-3.webp"], openingHours: hours },
    { displayName: "Tóth Nóra", company: "Tiszta Vonal Műhely", profession: "Festő-mázoló", city: "Szeged", primaryColor: "#3C8DAD", secondaryColor: "#173149",
      description: "Festési munkák bemutató adatlapja. Nem valós vállalkozás, elvégzett munka vagy regisztrált tag adatai.",
      images: [], openingHours: hours.map(h => ({ ...h, from: "09:00", to: h.day === 5 ? "13:00" : "18:00" })) },
    { displayName: "Szabó Ferenc", company: "Dél-Dunántúli Szerelőműhely", profession: "Víz-gáz-fűtésszerelő", city: "Pécs", primaryColor: "#55A66E", secondaryColor: "#173C2A",
      description: "Víz-, gáz- és fűtésszerelési mintaadatlap. Minden itt megjelenő információ kizárólag a felület bemutatását szolgálja.",
      images: ["work-1.webp"], openingHours: hours }
  ] } };
  let active = 0, profile, slideIndex = 0, timer = null, previousFocus = null, exporting = false;
  const favorites = new Set();
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const status = text => { $("previewStatus").textContent = text; };
  function text(id, value) { if ($(id)) $(id).textContent = value; }
  function hoursInto(id) {
    const target = $(id);
    target.replaceChildren();
    profile.openingHours.forEach(row => {
      const line = document.createElement("div");
      line.className = "sm-hours-row";
      const day = document.createElement("span"), time = document.createElement("span");
      day.textContent = dayNames[row.day];
      time.textContent = row.closed ? "ZÁRVA" : `${row.from} – ${row.to}`;
      line.append(day, time);
      target.append(line);
    });
  }
  function colors() {
    profile.primaryColor = core.color($("primaryColor").value, profile.primaryColor);
    profile.secondaryColor = core.color($("secondaryColor").value, profile.secondaryColor);
    for (const id of ["smMasterModal", "smAnnualCalendar", "smStickerGenerator"]) {
      $(id).style.setProperty("--master-primary", profile.primaryColor);
      $(id).style.setProperty("--master-secondary", profile.secondaryColor);
    }
  }
  function renderCalendar() {
    const year = Number($("yearSelect").value);
    try {
      core.month(year, 0);
      text("smCalendarYearTitle", `SZAKMESTER TERVEZŐ – ${year}`);
      const grid = $("smAnnualGrid");
      grid.replaceChildren();
      for (let m = 0; m < 12; m++) {
        const info = core.month(year, m), box = document.createElement("div");
        box.className = "sm-month-box";
        const title = document.createElement("div");
        title.className = "sm-month-title";
        title.textContent = monthNames[m];
        const days = document.createElement("div");
        days.className = "sm-days-grid";
        ["H", "K", "Sze", "Cs", "P", "Szo", "V"].forEach(name => {
          const cell = document.createElement("b"); cell.textContent = name; days.append(cell);
        });
        for (let i = 0; i < info.offset; i++) days.append(document.createElement("span"));
        for (let day = 1; day <= info.days; day++) {
          const cell = document.createElement("span"); cell.className = "sm-day-cell";
          cell.textContent = day; days.append(cell);
        }
        box.append(title, days); grid.append(box);
      }
      return true;
    } catch (error) { status(error.message); return false; }
  }
  function gallery() {
    if (profile.images.length) {
      $("smModalMainSlide").hidden = false;
      $("smModalMainSlide").src = assets + profile.images[slideIndex];
      $("smModalMainSlide").alt = `${profile.profession} – szemléltető munkakép, nem igazolt referencia`;
    } else {
      $("smModalMainSlide").hidden = true;
    }
    [...$("smModalThumbs").children].forEach((thumb, index) => thumb.classList.toggle("active", index === slideIndex));
  }
  function updateTimer() {
    if (timer) window.clearInterval(timer);
    timer = null;
    if (!$("smMasterModal").hidden && !document.hidden && !motion.matches && profile.images.length > 1) {
      timer = window.setInterval(() => { slideIndex = (slideIndex + 1) % profile.images.length; gallery(); }, 5000);
    }
  }
  function open() {
    previousFocus = document.activeElement;
    $("smMasterModal").hidden = false;
    $("smMasterModal").setAttribute("aria-hidden", "false");
    $("smModalBackdropNode").hidden = false;
    document.body.style.overflow = "hidden";
    updateTimer();
    $("smModalCloseBtn").focus();
  }
  function close() {
    $("smMasterModal").hidden = true;
    $("smMasterModal").setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    updateTimer();
    previousFocus?.focus?.();
  }
  function render(index) {
    active = Math.max(0, Math.min(2, Number(index) || 0));
    profile = core.normalize(response, active);
    $("profileSelect").value = String(active);
    $("primaryColor").value = profile.primaryColor;
    $("secondaryColor").value = profile.secondaryColor;
    colors();
    $("smModalMsgForm").reset();
    text("messageStatus", "");
    text("favoriteStatus", "A kedvenc csak az előnézet megnyitásáig marad meg; szerverre nem mentjük.");
    $("smModalFavBtn").classList.toggle("active", favorites.has(active));
    $("smModalFavBtn").setAttribute("aria-pressed", String(favorites.has(active)));
    text("smModalDisplayName", profile.displayName);
    text("smModalCategory", `${profile.profession} · MINTAADAT`);
    text("smModalCountryText", "Magyarországi hirdetés – szakmester.hu · MINTAADAT");
    text("smModalFlag", "");
    text("smModalDesc", profile.description);
    $("smModalLogo").src = assets + "szakmester-logo.png";
    const contact = $("smModalContactGrid"); contact.replaceChildren();
    for (const label of [profile.company, `${profile.city} · minta működési terület`, "Telefon: mintaelérhetőség, hívás nem indítható", "E-mail: mintaadat, levél nem küldhető"]) {
      const line = document.createElement("div"); line.className = "sm-info-item"; line.textContent = label; contact.append(line);
    }
    hoursInto("smModalHoursList"); hoursInto("smStHours");
    for (const id of ["smCardLogo", "smStLogo"]) $(id).src = assets + "szakmester-logo.png";
    text("smCardName", profile.displayName);
    text("smCardSub", profile.profession);
    text("smCardContact", `${profile.company} · ${profile.city} · MINTAADAT`);
    text("calendarMasterName", `${profile.company} · ${profile.profession} · ${profile.city} · MINTAADAT`);
    text("smStName", profile.company);
    for (const id of ["smCardQrSlot", "smStQr"]) {
      const image = document.createElement("img");
      image.src = `./images/preview-qr-${active + 1}.png`;
      image.alt = "QR-kód: kizárólag ezt a mintaelőnézetet nyitja meg";
      $(id).replaceChildren(image);
    }
    const url = core.previewUrl(window.location.href, active);
    $("profilePreviewLink").href = url;
    $("profilePreviewLink").textContent = "Mintaadatlap közvetlen linkje";
    slideIndex = 0;
    $("smModalThumbs").replaceChildren();
    profile.images.forEach((path, i) => {
      const button = document.createElement("button");
      button.type = "button"; button.className = "sm-thumb-button";
      button.setAttribute("aria-label", `${i + 1}. szemléltető munkakép`);
      const image = document.createElement("img"); image.src = assets + path; image.alt = "";
      button.append(image);
      button.addEventListener("click", () => { slideIndex = i; gallery(); });
      $("smModalThumbs").append(button);
    });
    if (!profile.images.length) {
      const note = document.createElement("p");
      note.textContent = "Ehhez a mintaszakmához nem adtunk referenciafotót.";
      $("smModalThumbs").append(note);
    }
    gallery(); renderCalendar(); updateTimer();
  }
  function setShape(shape) {
    if (!["portrait", "landscape", "circle"].includes(shape)) return;
    const node = $("smStickerNode");
    node.classList.remove("portrait", "landscape", "circle");
    node.classList.add(shape);
    document.querySelectorAll("[data-shape]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.shape === shape)));
  }
  function setSide(side) {
    if (!["pull", "push"].includes(side)) return;
    const node = $("smStickerNode");
    node.classList.toggle("side-pull", side === "pull");
    node.classList.toggle("side-push", side === "push");
    text("smStActionText", side === "pull" ? "HÚZNI / PULL" : "TOLNI / PUSH");
    document.querySelectorAll("[data-side]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.side === side)));
  }
  async function snapshot(node) {
    if (document.fonts?.ready) await document.fonts.ready;
    await Promise.all([...node.querySelectorAll("img")].map(async image => {
      if (typeof image.decode === "function") await image.decode();
      if (!image.naturalWidth) throw Error("Nem töltődött be egy nyomtatási kép. Kérlek, próbáld újra.");
    }));
    const size = node.id === "smBcardRenderNode"
      ? { width: 85 } : core.fit(node.offsetWidth, node.offsetHeight, 190, 277);
    const scale = Math.min(8, Math.max(3, (300 / 25.4) * size.width / node.offsetWidth));
    return window.html2canvas(node, { scale, backgroundColor: null, useCORS: true, logging: false, windowWidth: 1280 });
  }
  async function exportPdf(kind) {
    if (exporting) return;
    if (kind === "calendar" && !renderCalendar()) return;
    const buttonIds = ["smBuildCardPdfBtn", "smBuildCalPdfBtn", "smStickerPrintBtn"];
    exporting = true; buttonIds.forEach(id => { $(id).disabled = true; });
    status("PDF készítése…");
    try {
      if (!window.jspdf?.jsPDF || typeof window.html2canvas !== "function") throw Error("A helyi PDF-könyvtár nem töltődött be. Töltsd újra az oldalt.");
      const { jsPDF } = window.jspdf;
      const node = $(kind === "card" ? "smBcardRenderNode" : kind === "calendar" ? "smCalPageNode" : "smStickerNode");
      const canvas = await snapshot(node);
      const image = canvas.toDataURL("image/png");
      let pdf;
      if (kind === "card") {
        pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [85, 55] });
        pdf.addImage(image, "PNG", 0, 0, 85, 55);
      } else {
        pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const size = core.fit(canvas.width, canvas.height, 190, 277);
        pdf.addImage(image, "PNG", (210 - size.width) / 2, (297 - size.height) / 2, size.width, size.height);
      }
      const suffix = kind === "sticker"
        ? `${$("smStickerNode").classList.contains("side-pull") ? "huzni" : "tolni"}-${["portrait", "landscape", "circle"].find(s => node.classList.contains(s))}`
        : kind === "calendar" ? $("yearSelect").value : "85x55mm";
      pdf.save(`szakmester-minta-${active + 1}-${kind}-${suffix}.pdf`);
      status("A minta-PDF elkészült. A fájl kizárólag szemléltető adatokat tartalmaz.");
    } catch (error) { status(`A PDF nem készült el: ${error.message}`); }
    finally { exporting = false; buttonIds.forEach(id => { $(id).disabled = false; }); }
  }
  $("profileSelect").addEventListener("change", () => render($("profileSelect").value));
  ["primaryColor", "secondaryColor"].forEach(id => $(id).addEventListener("input", colors));
  $("yearSelect").value = String(new Date().getFullYear());
  $("yearSelect").addEventListener("change", renderCalendar);
  $("openModal").addEventListener("click", open);
  $("smModalCloseBtn").addEventListener("click", close);
  $("smMasterModal").addEventListener("click", event => {
    if (event.target === $("smMasterModal") || event.target === $("smModalBackdropNode")) close();
  });
  $("smModalFavBtn").addEventListener("click", () => {
    favorites.has(active) ? favorites.delete(active) : favorites.add(active);
    $("smModalFavBtn").classList.toggle("active", favorites.has(active));
    $("smModalFavBtn").setAttribute("aria-pressed", String(favorites.has(active)));
    text("favoriteStatus", favorites.has(active) ? "Helyi mintakedvenc bekapcsolva. Szerverre nem mentettünk." : "Helyi mintakedvenc kikapcsolva.");
  });
  $("smModalMsgForm").addEventListener("submit", event => {
    event.preventDefault();
    if (event.currentTarget.reportValidity()) text("messageStatus", "Az űrlap ellenőrzése sikeres. Ez bemutató: üzenetet nem küldtünk és adatot nem továbbítottunk.");
  });
  document.querySelectorAll("[data-shape]").forEach(button => button.addEventListener("click", () => setShape(button.dataset.shape)));
  document.querySelectorAll("[data-side]").forEach(button => button.addEventListener("click", () => setSide(button.dataset.side)));
  $("smBuildCardPdfBtn").addEventListener("click", () => exportPdf("card"));
  $("smBuildCalPdfBtn").addEventListener("click", () => exportPdf("calendar"));
  $("smStickerPrintBtn").addEventListener("click", () => exportPdf("sticker"));
  document.addEventListener("visibilitychange", updateTimer);
  motion.addEventListener?.("change", updateTimer);
  document.addEventListener("keydown", event => {
    if ($("smMasterModal").hidden) return;
    if (event.key === "Escape") close();
    if (event.key !== "Tab") return;
    const items = [...$("smMasterModal").querySelectorAll("button,input,textarea,a[href]")].filter(el => !el.hidden && !el.disabled);
    const first = items[0], last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  const params = new URLSearchParams(window.location.search);
  render(Number(params.get("master") || "1") - 1);
  setShape(params.get("shape") || "portrait"); setSide(params.get("side") || "pull");
  if (params.get("view") !== "print") open(); else close();
  window.MasterPremiumPreview = { render, open, close, setShape, setSide, renderCalendar, exportPdf };
})();
