/* Owner-supplied, editable door artwork. No account data is stored or sent. */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const dayNames = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    return item;
  }
  function button(text, action) {
    const item = node("button", "imported-door-button", text);
    item.type = "button";
    item.addEventListener("click", action);
    return item;
  }
  function safeImage(value) {
    if (!value) return null;
    if (/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=\s]+$/i.test(value) && value.length <= 1500000) return value;
    const url = new URL(value, location.href);
    if (url.origin !== location.origin || !["https:", "http:", "blob:"].includes(url.protocol)) {
      throw Error("A logó csak az oldal saját, biztonságos képe lehet.");
    }
    return url.href;
  }
  function normalize(data) {
    if (window.SzakmesterMasterData && (data?.hours || data?.profession || data?.qrCodeText || Object.hasOwn(data || {}, "logo"))) {
      data = window.SzakmesterMasterData.fromMasterData(data);
    }
    if (!data || typeof data.name !== "string" || !data.name.trim()) throw Error("A vállalkozás neve hiányzik.");
    if (!Array.isArray(data.days) || data.days.length !== 7) throw Error("Mind a hét nap adata szükséges.");
    return {
      ...data,
      name: data.name.trim().slice(0, 160),
      logoUrl: safeImage(data.logoUrl),
      colors: window.SzakmesterDoorColors?.validate(data.colors) || null,
      days: data.days.map((day, index) => ({
        name: dayNames[index],
        closed: day.closed === true,
        start: /^\d{2}:\d{2}$/.test(day.start || "") ? day.start : "",
        end: /^\d{2}:\d{2}$/.test(day.end || "") ? day.end : "",
      })),
    };
  }
  let cachedQrText = "", cachedQr = null;
  function qrFromData(brandLogoUrl, qrCodeText) {
    let data = window.doorQrData;
    if (qrCodeText) {
      if (!window.SzakmesterDoorQR?.create) throw Error("A QR-kód készítője nem töltődött be.");
      if (qrCodeText !== cachedQrText) {
        const qr = window.SzakmesterDoorQR.create(qrCodeText, { errorCorrectionLevel: "H", ...(new TextEncoder().encode(qrCodeText).length < 80 ? { version: 8 } : {}) });
        const cells = [];
        for (let y = 0; y < qr.modules.size; y++) for (let x = 0; x < qr.modules.size; x++) if (qr.modules.get(y, x)) cells.push([x, y]);
        cachedQrText = qrCodeText;
        cachedQr = { size: qr.modules.size, cells };
      }
      data = cachedQr;
    }
    if (!data || !Number.isInteger(data.size) || !Array.isArray(data.cells)) throw Error("A QR-kód nem érhető el.");
    const size = data.size + 8, logoWidth = size * 15 / 57, logoHeight = size * 2.5 / 57;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("xmlns", NS);
    svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
    const background = document.createElementNS(NS, "rect");
    for (const [key, value] of Object.entries({ width: size, height: size, fill: "#fff" })) background.setAttribute(key, value);
    const path = document.createElementNS(NS, "path");
    path.setAttribute("fill", "#111");
    path.setAttribute("transform", "translate(4 4)");
    path.setAttribute("d", data.cells.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join(""));
    const backing = document.createElementNS(NS, "rect");
    for (const [key, value] of Object.entries({ x: (size - logoWidth) / 2 - 1, y: size * 21.25 / 57 - 1.25, width: logoWidth + 2, height: logoHeight + 2.5, fill: "#fff" })) backing.setAttribute(key, value);
    const logo = document.createElementNS(NS, "image");
    for (const [key, value] of Object.entries({ x: (size - logoWidth) / 2, y: size * 21.25 / 57, width: logoWidth, height: logoHeight, href: brandLogoUrl, preserveAspectRatio: "xMidYMid meet" })) logo.setAttribute(key, value);
    svg.append(background, path, backing, logo);
    return svg.outerHTML;
  }
  async function imageDataUrl(src) {
    if (src.startsWith("data:image/")) return src;
    const response = await fetch(safeImage(src), { credentials: "same-origin", cache: "no-store" });
    if (!response.ok) throw Error("A saját logó nem tölthető be. Próbálja újra, vagy adjon meg másik képet.");
    const blob = await response.blob();
    if (!blob.type.startsWith("image/") || blob.size > 10000000) throw Error("A logó nem megfelelő kép.");
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(Error("A logó nem olvasható."));
      reader.readAsDataURL(blob);
    });
  }
  async function rasterize(svg, widthMm, heightMm) {
    const copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", NS);
    copy.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    copy.setAttribute("width", String(Math.ceil(widthMm / 25.4 * 300)));
    copy.setAttribute("height", String(Math.ceil(heightMm / 25.4 * 300)));
    // Inline real images before SVG-to-canvas: no missing logos or tainted canvas.
    for (const image of copy.querySelectorAll("image")) {
      const src = image.getAttribute("href") || image.getAttribute("xlink:href");
      if (!src) continue;
      image.setAttribute("href", await imageDataUrl(src));
      image.removeAttribute("xlink:href");
    }
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const image = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(Error("A matrica képe nem készíthető el."));
        image.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = Number(copy.getAttribute("width"));
      canvas.height = Number(copy.getAttribute("height"));
      const context = canvas.getContext("2d");
      if (!context) throw Error("A böngésző nem támogatja a PDF-készítéshez szükséges képfeldolgozást.");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return new Promise((resolve, reject) => canvas.toBlob(async blob => {
        if (blob) resolve(new Uint8Array(await blob.arrayBuffer()));
        else reject(Error("A nyomtatási kép nem készíthető el."));
      }, "image/png"));
    } finally { URL.revokeObjectURL(url); }
  }
  async function createPdf(faces, format) {
    if (!window.PDFLib?.PDFDocument) throw Error("A PDF-készítő nem töltődött be. Frissítse az oldalt.");
    await document.fonts?.ready;
    const pdf = await window.PDFLib.PDFDocument.create();
    pdf.setTitle("Szakmester - ajtomatrica");
    pdf.setCreator("Szakmester");
    for (const face of faces) {
      const png = await rasterize(face, format.widthMm, format.heightMm);
      const image = await pdf.embedPng(png);
      const width = format.widthMm / 25.4 * 72;
      const height = format.heightMm / 25.4 * 72;
      const page = pdf.addPage([width, height]);
      page.drawImage(image, { x: 0, y: 0, width, height });
    }
    return pdf.save();
  }
  function saveFile(bytes, filename, type) {
    const url = URL.createObjectURL(new Blob([bytes], { type }));
    const link = node("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function mount({ root, readData, brandLogoUrl, qrSvg, compact = false, mode = "demo" }) {
    if (!root || root.dataset.importedDoorsMounted) return null;
    const renderer = window.SzakmesterDoorTemplates;
    if (!renderer) throw Error("A matrica sablonja nem töltődött be.");
    root.dataset.importedDoorsMounted = "true";
    root.classList.add("imported-door-gallery");
    let language = "hu-en", activeShape = "portrait", activeKind = "pull", currentDialog = null;
    const colorTools = window.SzakmesterDoorColors;
    const inheritedStyle = typeof getComputedStyle === "function" ? getComputedStyle(root) : null;
    const defaultColors = colorTools?.validate({
      primary: inheritedStyle?.getPropertyValue("--master-primary").trim() || colorTools.defaults.primary,
      secondary: inheritedStyle?.getPropertyValue("--master-secondary").trim() || colorTools.defaults.secondary,
    });
    let manualColors = null, logoPalette = null, currentColors = defaultColors;
    const colorInputs = {};
    function colorsFor(data) {
      let colors = manualColors || data.colors;
      if (!colors && data.logoUrl && colorTools) {
        if (logoPalette?.url !== data.logoUrl) {
          const record = { url: data.logoUrl, colors: null };
          logoPalette = record;
          record.promise = colorTools.fromLogo(data.logoUrl).then(colors => {
            record.colors = colors;
            if (logoPalette === record && normalize(readData()).logoUrl === record.url) refresh();
          }).catch(error => {
            record.colors = defaultColors;
            if (logoPalette === record) status.textContent = `${error.message} Az alapértelmezett színek maradtak; kézzel módosíthatók.`;
          });
        }
        colors = logoPalette.colors;
      }
      colors ||= defaultColors;
      if (colors) {
        currentColors = colors;
        colorTools.apply(root, colors);
        if (currentDialog) colorTools.apply(currentDialog, colors);
        for (const key of ["primary", "secondary"]) if (colorInputs[key]) colorInputs[key].value = colors[key];
      }
      return colors;
    }
    const heading = node("div", "imported-door-heading");
    heading.append(node("h3", "", "Saját ajtómatricák"), node("p", "", "Álló, fekvő és kör alakú pár a feltöltött terv alapján. A kis képre kattintva a nagy előnézet nyílik meg."));
    const controls = node("div", "imported-door-controls");
    const languageLabel = node("label", "", "Feliratok nyelve ");
    const languageSelect = node("select");
    languageSelect.setAttribute("aria-label", "Az új ajtómatricák nyelve");
    for (const [value, label] of [["hu-en", "Magyar–angol"], ["hu-de", "Magyar–német"]]) {
      const option = node("option", "", label);
      option.value = value;
      languageSelect.append(option);
    }
    languageSelect.value = language;
    languageLabel.append(languageSelect);
    controls.append(languageLabel);
    if (colorTools) {
      for (const [key, title] of [["primary", "Elsődleges mesterszín"], ["secondary", "Másodlagos mesterszín"]]) {
        const label = node("label", "", title);
        const input = node("input");
        input.type = "color";
        input.value = defaultColors[key];
        input.setAttribute("aria-label", title);
        input.addEventListener("input", () => {
          manualColors = { ...currentColors, [key]: input.value };
          refresh();
          status.textContent = "A színek az előnézeten és a PDF-en érvényesek; a fiók mentett adatait nem módosítottuk.";
        });
        colorInputs[key] = input;
        label.append(input);
        controls.append(label);
      }
    }
    if (!compact) {
      const logoLabel = node("label", "", "Saját logó az előnézethez ");
      const upload = node("input");
      upload.type = "file";
      upload.accept = "image/png,image/jpeg,image/webp";
      upload.setAttribute("aria-label", "Saját üzleti logó kiválasztása");
      upload.addEventListener("change", async () => {
        const file = upload.files?.[0];
        if (!file) return;
        try {
          if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 10000000) throw Error("PNG, JPG vagy WebP logót válasszon, legfeljebb 10 MB méretben.");
          const bitmap = await createImageBitmap(file);
          const canvas = document.createElement("canvas"), scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
          canvas.width = Math.max(1, Math.round(bitmap.width * scale));
          canvas.height = Math.max(1, Math.round(bitmap.height * scale));
          canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          bitmap.close();
          window.importedDoorLocalLogo = canvas.toDataURL("image/png");
          manualColors = null;
          refresh();
          status.textContent = "A logó csak ebben az előnézetben szerepel; nem töltöttük fel és nem mentettük.";
        } catch (error) { status.textContent = error.message; }
      });
      logoLabel.append(upload);
      controls.append(logoLabel);
    }
    const grid = node("div", "imported-door-grid");
    const status = node("p", "imported-door-status", mode === "demo"
      ? "MINTA: az adatok az űrlapból származnak, a QR bemutatóadatlapra vezet. A PDF nem aktivál hirdetést."
      : "A matrica az aktív, jóváhagyott hirdetés adatait használja.");
    status.setAttribute("role", "status");
    root.append(heading, controls, grid, status);
    const makeFace = (shape, kind) => {
      const data = normalize(readData());
      if (mode === "account" && data.approved !== true) throw Error("A matrica csak aktív, jóváhagyott hirdetéshez tölthető le.");
      return renderer.createFace({
        ...data, name: [data.name, data.profession].filter(Boolean).join(" · "), shape, kind, language, mode,
        colors: colorsFor(data),
        brandLogoUrl, qrSvg: data.printable === false ? "" : data.qrCodeText ? qrFromData(brandLogoUrl, data.qrCodeText) : typeof qrSvg === "function" ? qrSvg() : qrSvg,
      });
    };
    const formatFor = shape => renderer.formats.find(format => format.id === shape);
    const download = async (shape, kinds, control) => {
      const originalText = control.textContent;
      control.disabled = true;
      control.textContent = "PDF készül…";
      try {
        if (normalize(readData()).printable === false) throw Error("A mentett adatok láthatók, de PDF és QR-kód csak aktív, jóváhagyott nyilvános adatlaphoz készülhet.");
        colorsFor(normalize(readData()));
        if (!manualColors && !normalize(readData()).colors) await logoPalette?.promise;
        const faces = kinds.map(kind => makeFace(shape, kind));
        const bytes = await createPdf(faces, formatFor(shape));
        // Re-check the current account after asynchronous image/PDF rendering.
        if (mode === "account" && normalize(readData()).approved !== true) throw Error("A hirdetés már nem aktív. Nyissa meg újra a fiókot.");
        const suffix = kinds.length === 2 ? "par" : kinds[0] === "push" ? "tolni" : "huzni";
        saveFile(bytes, `szakmester-ajtomatrica-${shape}-${suffix}-${language}.pdf`, "application/pdf");
        status.textContent = "A PDF elkészült. Nyomtatáskor 100% / tényleges méretet válasszon, ne oldalhoz igazítást.";
      } catch (error) {
        status.textContent = error.message;
        if (currentDialog) currentDialog.querySelector("[role=status]").textContent = error.message;
      } finally { control.disabled = false; control.textContent = originalText; }
    };
    function closeDialog() {
      if (!currentDialog) return;
      currentDialog.close();
      currentDialog.remove();
      currentDialog = null;
    }
    function openDialog(shape, kind) {
      closeDialog();
      activeShape = shape; activeKind = kind;
      const dialog = node("dialog", "imported-door-dialog");
      dialog.setAttribute("aria-label", "Ajtómatrica nagy előnézet");
      const toolbar = node("div", "imported-door-dialog-toolbar");
      const title = node("strong", "", `${formatFor(shape).label} · ${kind === "push" ? "TOLNI" : "HÚZNI"}`);
      toolbar.append(title, button("Bezárás", closeDialog));
      const art = node("div", "imported-door-large");
      art.append(makeFace(shape, kind));
      if (colorTools && currentColors) colorTools.apply(dialog, currentColors);
      const actions = node("div", "imported-door-controls");
      const facePdf = button("Ez az oldal PDF-ben", () => download(shape, [kind], facePdf));
      const pairPdf = button("Mindkét oldal PDF-ben", () => download(shape, ["pull", "push"], pairPdf));
      actions.append(button("Másik oldal", () => openDialog(shape, kind === "push" ? "pull" : "push")), facePdf, pairPdf);
      const note = node("p", "imported-door-status", "A PDF külön oldalra teszi a két matricát, nem tükrözi őket. Kétoldalas üvegmatricánál kérje a nyomda megfelelő rétegrendjét.");
      note.setAttribute("role", "status");
      dialog.append(toolbar, art, actions, note);
      dialog.addEventListener("click", event => { if (event.target === dialog) closeDialog(); });
      dialog.addEventListener("cancel", event => { event.preventDefault(); closeDialog(); });
      document.body.append(dialog);
      currentDialog = dialog;
      dialog.showModal();
    }
    function refresh() {
      grid.replaceChildren();
      try {
        for (const format of renderer.formats) {
          const pair = node("article", "imported-door-pair");
          const meta = node("div", "imported-door-pair-heading");
          meta.append(node("strong", "", format.label), node("span", "", `${format.widthMm} × ${format.heightMm} mm`));
          const faces = node("div", "imported-door-pair-faces");
          for (const [kind, label] of [["pull", "KÜLSŐ · HÚZNI"], ["push", "BELSŐ · TOLNI"]]) {
            const face = node("button", "imported-door-thumbnail");
            face.type = "button";
            face.dataset.shape = format.id;
            face.dataset.kind = kind;
            face.setAttribute("aria-label", `${format.label} — ${label.toLocaleLowerCase("hu-HU")}, nagy előnézet`);
            face.append(makeFace(format.id, kind), node("span", "", `${label} · nagyítás`));
            face.addEventListener("click", () => openDialog(format.id, kind));
            faces.append(face);
          }
          const pdf = button("Matricapár letöltése PDF-ben", () => download(format.id, ["pull", "push"], pdf));
          pair.append(meta, faces, pdf);
          grid.append(pair);
        }
        if (currentDialog) openDialog(activeShape, activeKind);
      } catch (error) { status.textContent = error.message; closeDialog(); }
    }
    languageSelect.addEventListener("change", () => { language = languageSelect.value; refresh(); });
    refresh();
    return {
      refresh, close: closeDialog, element: root,
      resetColors() { manualColors = null; logoPalette = null; },
      downloadSelected: control => download(activeShape, ["pull", "push"], control),
    };
  }
  window.SzakmesterDoorTools = { mount, createPdf, qrFromData, normalize };

  // The existing page is still an isolated review, not a real profile publication.
  const pane = document.getElementById("doors");
  if (!pane || !window.SzakmesterDoorTemplates) return;
  const root = node("section");
  root.id = "importedDoorGallery";
  const oldShowcase = pane.querySelector(".door-showcase");
  if (oldShowcase) {
    const details = node("details", "imported-door-previous");
    details.append(node("summary", "", "Korábbi ideiglenes matricák"));
    oldShowcase.replaceWith(details);
    details.append(oldShowcase);
    const oldNote = pane.querySelector(".demo-sample-alert");
    if (oldNote) details.insertBefore(oldNote, oldShowcase);
    pane.insertBefore(root, details);
  } else pane.prepend(root);
  pane.dataset.printFamily = "imported";
  root.addEventListener("click", () => { pane.dataset.printFamily = "imported"; });
  const description = pane.querySelector(".section-head p");
  if (description) description.textContent = "A feltöltött terv szerinti külső–belső matricapárok, saját adatokkal és közvetlen PDF-letöltéssel.";
  const brandLogoUrl = document.querySelector(".topbar .sm-logo").src;
  let importedPayload = null;
  const readData = () => ({
    ...(importedPayload || {}),
    name: document.getElementById("nameInput").value,
    days: [...document.getElementById("hoursEditor").children].map((row, index) => ({
      name: dayNames[index],
      start: row.querySelectorAll('input[type="time"]')[0].value,
      end: row.querySelectorAll('input[type="time"]')[1].value,
      closed: row.querySelector('input[type="checkbox"]').checked,
    })),
    logoUrl: window.importedDoorLocalLogo || importedPayload?.logoUrl || null,
  });
  const gallery = mount({ root, readData, brandLogoUrl, qrSvg: () => qrFromData(brandLogoUrl) });
  if (window.SzakmesterMasterData) {
    const accountLoad = button("Saját mentett adataim betöltése", async () => {
      accountLoad.disabled = true;
      const note = root.querySelector("[role=status]");
      try {
        const data = await window.SzakmesterMasterData.load({
          endpoint: "../../../php/master-onboarding.php?action=status",
          categoriesUrl: "../../../data/categories.json",
        });
        if (!window.applyMasterData(data)) throw Error("Az adatok nem alkalmazhatók.");
        note.textContent = "A saját fiókban mentett adatok betöltve. Nincs még igazolt aktív adatlapcím, ezért QR és PDF nem készül ezekből az adatokból.";
      } catch (error) { note.textContent = error.message; }
      finally { accountLoad.disabled = false; }
    });
    root.querySelector(".imported-door-controls").append(accountLoad);
    window.applyMasterData = data => {
      const adapted = normalize(window.SzakmesterMasterData.fromMasterData(data));
      return window.applyDoorListingPreview({ ...adapted, displayName: adapted.name });
    };
  }
  const previousApply = window.applyDoorListingPreview;
  window.applyDoorListingPreview = payload => {
    if (!previousApply?.(payload)) return false;
    importedPayload = payload;
    window.importedDoorLocalLogo = null;
    gallery.resetColors();
    gallery.refresh();
    return true;
  };
  document.getElementById("nameInput").addEventListener("input", () => gallery.refresh());
  document.getElementById("hoursEditor").addEventListener("input", () => gallery.refresh());
  document.getElementById("hoursEditor").addEventListener("change", () => gallery.refresh());
  document.getElementById("printButton").addEventListener("click", event => {
    if (!pane.classList.contains("active") || pane.dataset.printFamily !== "imported") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    gallery.downloadSelected(event.currentTarget);
  }, true);
})();
