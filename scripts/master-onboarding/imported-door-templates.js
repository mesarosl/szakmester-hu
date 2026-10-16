(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const GOLD = "#d4af37";
  const BLACK = "#1e1e1e";
  const WHITE = "#ffffff";
  const PULL_GREEN = "#27ae60";
  const PUSH_BLUE = "#2980b9";
  const FONT = "Arial, Helvetica, sans-serif";
  const FORMATS = Object.freeze([
    Object.freeze({ id: "portrait", label: "Álló · 90 × 160 mm", widthMm: 90, heightMm: 160 }),
    Object.freeze({ id: "landscape", label: "Fekvő · 180 × 100 mm", widthMm: 180, heightMm: 100 }),
    Object.freeze({ id: "circle", label: "Kör · Ø 150 mm", widthMm: 150, heightMm: 150 }),
  ]);
  const FORMAT_BY_ID = new Map(FORMATS.map((format) => [format.id, format]));
  const WEEKDAYS = Object.freeze({
    en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    de: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
  });
  const COPY = Object.freeze({
    "hu-en": {
      push: "TOLNI / PUSH",
      pull: "HÚZNI / PULL",
      hours: "MUNKAIDŐ / OPENING HOURS",
      open: "NYITVA / OPEN",
      closed: "ZÁRVA / CLOSED",
      closedRow: "ZÁRVA / CLOSED",
      missing: "NINCS ADAT / NOT SET",
      thanks: "Köszönjük a látogatást! / Thank you for visiting!",
      farewell: "Viszontlátásra! / See you again!",
      sample: "MINTA · FIKTÍV ADATOK",
      logoMissing: ["SAJÁT LOGÓ", "NINCS MEGADVA"],
      qrMissing: "QR-ELŐNÉZET NEM ELÉRHETŐ",
      qrLabel: "QR-kód a vállalkozás adatlapjához",
      hoursLocale: "en",
    },
    "hu-de": {
      push: "TOLNI / DRÜCKEN",
      pull: "HÚZNI / ZIEHEN",
      hours: "MUNKAIDŐ / ÖFFNUNGSZEITEN",
      open: "NYITVA / GEÖFFNET",
      closed: "ZÁRVA / GESCHLOSSEN",
      closedRow: "ZÁRVA / GESCHLOSSEN",
      missing: "NINCS ADAT / FEHLT",
      thanks: "Köszönjük a látogatást! / Vielen Dank für Ihren Besuch!",
      farewell: "Viszontlátásra! / Auf Wiedersehen!",
      sample: "MINTA · FIKTÍV ADATOK",
      logoMissing: ["SAJÁT LOGÓ", "NINCS MEGADVA"],
      qrMissing: "QR-ELŐNÉZET NEM ÉRHETŐ EL",
      qrLabel: "QR-Code zur Unternehmensseite",
      hoursLocale: "de",
    },
  });

  let serial = 0;

  function svgNode(tag, attributes, parent) {
    const node = document.createElementNS(NS, tag);
    Object.entries(attributes || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null) node.setAttribute(key, String(value));
    });
    if (parent) parent.appendChild(node);
    return node;
  }

  function svgText(parent, x, y, value, size, fill, weight = 700, anchor = "start", extra = {}) {
    const text = svgNode("text", {
      x,
      y,
      fill,
      "font-size": size,
      "font-family": FONT,
      "font-weight": weight,
      "text-anchor": anchor,
      ...extra,
    }, parent);
    text.textContent = String(value ?? "");
    return text;
  }

  function splitLongWord(word, maxLength) {
    const characters = Array.from(word);
    const chunks = [];
    for (let index = 0; index < characters.length; index += maxLength) {
      chunks.push(characters.slice(index, index + maxLength).join(""));
    }
    return chunks;
  }

  function wrapText(value, maxCharacters) {
    const words = String(value || "").trim().split(/\s+/u).filter(Boolean)
      .flatMap((word) => word.length > maxCharacters ? splitLongWord(word, maxCharacters) : [word]);
    const lines = [];
    let current = "";
    words.forEach((word) => {
      if (current && current.length + word.length + 1 > maxCharacters) {
        lines.push(current);
        current = word;
      } else {
        current += `${current ? " " : ""}${word}`;
      }
    });
    if (current) lines.push(current);
    return lines.length ? lines : ["Vállalkozás neve"];
  }

  function addName(svg, value, x, firstBaseline, width, baseSize, maxLines, lineHeight, anchor = "middle") {
    const upperName = String(value || "Vállalkozás neve").trim().toLocaleUpperCase("hu-HU");
    let fontSize = baseSize;
    let lines = wrapText(upperName, Math.max(8, Math.floor(width / (fontSize * 0.62))));
    while (lines.length > maxLines && fontSize > 22) {
      fontSize -= 2;
      lines = wrapText(upperName, Math.max(8, Math.floor(width / (fontSize * 0.62))));
    }
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      const maxLength = Math.max(5, Math.floor(width / (fontSize * 0.62)));
      const finalLine = Array.from(lines[maxLines - 1]);
      lines[maxLines - 1] = `${finalLine.slice(0, Math.max(1, maxLength - 1)).join("")}…`;
    }
    const text = svgNode("text", {
      x,
      y: firstBaseline,
      fill: GOLD,
      "font-size": fontSize,
      "font-family": FONT,
      "font-weight": 800,
      "letter-spacing": Math.min(5, Math.max(1, fontSize * 0.055)),
      "text-anchor": anchor,
      class: "imported-business-name",
    }, svg);
    lines.forEach((line, index) => {
      const span = svgNode("tspan", { x, dy: index === 0 ? 0 : lineHeight }, text);
      span.textContent = line;
    });
    return { fontSize, lines };
  }

  function addCenteredMessage(svg, value, x, firstBaseline, width, baseSize, maxLines, lineHeight) {
    let fontSize = baseSize;
    let lines = wrapText(value, Math.max(10, Math.floor(width / (fontSize * 0.56))));
    while (lines.length > maxLines && fontSize > 22) {
      fontSize -= 2;
      lines = wrapText(value, Math.max(10, Math.floor(width / (fontSize * 0.56))));
    }
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      const maxLength = Math.max(5, Math.floor(width / (fontSize * 0.56)));
      const lastLine = Array.from(lines[maxLines - 1]);
      lines[maxLines - 1] = `${lastLine.slice(0, Math.max(1, maxLength - 1)).join("")}…`;
    }
    const text = svgNode("text", {
      x, y: firstBaseline, fill: WHITE, "font-size": fontSize,
      "font-family": FONT, "font-weight": 400, "text-anchor": "middle",
      class: "imported-door-message",
    }, svg);
    lines.forEach((line, index) => {
      const span = svgNode("tspan", { x, dy: index === 0 ? 0 : lineHeight }, text);
      span.textContent = line;
    });
  }

  function addImage(svg, x, y, width, height, url, className, label) {
    const image = svgNode("image", {
      x,
      y,
      width,
      height,
      preserveAspectRatio: "xMidYMid meet",
      href: url,
      role: "img",
      "aria-label": label,
      class: className,
    }, svg);
    image.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", url);
    return image;
  }

  function addOwnLogo(svg, x, y, width, height, logoUrl, copy) {
    const group = svgNode("g", { class: "imported-own-logo", role: "group", "aria-label": "A vállalkozás logója" }, svg);
    svgNode("rect", {
      x, y, width, height, rx: Math.min(22, height * 0.11),
      fill: BLACK, stroke: GOLD, "stroke-width": 3,
    }, group);
    if (logoUrl) {
      const image = addImage(group, x + 14, y + 12, width - 28, height - 24, logoUrl, "imported-own-logo-image", "A vállalkozás saját emblémája");
      image.addEventListener("error", () => {
        image.remove();
        addMissingLogoText(group, x, y, width, height, copy);
      }, { once: true });
    } else {
      addMissingLogoText(group, x, y, width, height, copy);
    }
    return group;
  }

  function addMissingLogoText(parent, x, y, width, height, copy) {
    svgNode("rect", {
      x: x + 12, y: y + 12, width: width - 24, height: height - 24,
      rx: 9, fill: "none", stroke: GOLD, "stroke-width": 2, "stroke-dasharray": "9 7",
    }, parent);
    const lines = copy.logoMissing;
    svgText(parent, x + width / 2, y + height * 0.47, lines[0], Math.min(34, height * 0.24), GOLD, 800, "middle", { "letter-spacing": 2 });
    svgText(parent, x + width / 2, y + height * 0.68, lines[1], Math.min(25, height * 0.17), "#b6a36c", 700, "middle", { "letter-spacing": 2 });
  }

  function addPlatformLockup(svg, x, y, width, height, brandLogoUrl) {
    const logoWidth = Math.min(width * 0.52, height * 4.2);
    const inset = Math.max(5, height * 0.12);
    svgNode("rect", {
      x, y, width: logoWidth, height, rx: Math.min(12, height * 0.2),
      fill: WHITE, stroke: GOLD, "stroke-width": 2,
    }, svg);
    if (brandLogoUrl) {
      const image = addImage(svg, x + inset, y + inset, logoWidth - inset * 2, height - inset * 2, brandLogoUrl, "imported-brand-logo", "Szakmester");
      image.addEventListener("error", () => {
        image.remove();
        svgText(svg, x + logoWidth / 2, y + height * 0.64, "SZAKMESTER", Math.min(23, height * 0.4), BLACK, 800, "middle");
      }, { once: true });
    } else {
      svgText(svg, x + logoWidth / 2, y + height * 0.64, "SZAKMESTER", Math.min(23, height * 0.4), BLACK, 800, "middle");
    }
    const phraseX = x + logoWidth + Math.max(12, height * 0.2);
    const phraseWidth = width - logoWidth - Math.max(12, height * 0.2);
    const phraseSize = Math.min(height * 0.47, phraseWidth / 9.6);
    svgText(svg, phraseX + phraseWidth / 2, y + height * 0.64, "Dolgozzunk együtt", phraseSize, GOLD, 700, "middle", { "font-style": "italic" });
  }

  function addQr(svg, qrSvg, x, y, size, label, idPrefix) {
    const group = svgNode("g", { class: "imported-qr", role: "group", "aria-label": label }, svg);
    svgNode("rect", { x, y, width: size, height: size, rx: size * 0.045, fill: WHITE, stroke: GOLD, "stroke-width": 3 }, group);
    if (typeof qrSvg === "string" && qrSvg.trim()) {
      const parsed = new DOMParser().parseFromString(qrSvg, "image/svg+xml");
      const source = parsed.documentElement;
      if (source && source.localName === "svg" && !parsed.querySelector("parsererror")) {
        const imported = document.importNode(source, true);
        namespaceSvgIds(imported, idPrefix);
        imported.setAttribute("x", String(x + 5));
        imported.setAttribute("y", String(y + 5));
        imported.setAttribute("width", String(size - 10));
        imported.setAttribute("height", String(size - 10));
        if (!imported.hasAttribute("viewBox")) imported.setAttribute("viewBox", `0 0 ${size} ${size}`);
        if (!imported.hasAttribute("preserveAspectRatio")) imported.setAttribute("preserveAspectRatio", "xMidYMid meet");
        imported.setAttribute("class", `${imported.getAttribute("class") || ""} imported-qr-svg`.trim());
        imported.setAttribute("role", "img");
        imported.setAttribute("aria-label", label);
        group.appendChild(imported);
        return group;
      }
    }
    svgText(group, x + size / 2, y + size * 0.47, "QR", Math.min(42, size * 0.22), BLACK, 800, "middle");
    svgText(group, x + size / 2, y + size * 0.62, "ELŐNÉZET", Math.min(18, size * 0.095), BLACK, 700, "middle");
    return group;
  }

  function namespaceSvgIds(root, prefix) {
    const elements = [root, ...root.querySelectorAll("*")];
    const ids = new Map();
    elements.forEach((element) => {
      const id = element.getAttribute("id");
      if (id) {
        const replacement = `${prefix}-${id}`;
        ids.set(id, replacement);
        element.setAttribute("id", replacement);
      }
    });
    elements.forEach((element) => {
      Array.from(element.attributes || []).forEach((attribute) => {
        let value = attribute.value;
        ids.forEach((replacement, oldId) => {
          value = value.split(`url(#${oldId})`).join(`url(#${replacement})`);
          if (value === `#${oldId}`) value = `#${replacement}`;
        });
        if (value !== attribute.value) element.setAttribute(attribute.name, value);
      });
    });
  }

  function addActionBar(svg, kind, copy, bounds, options = {}) {
    const fill = kind === "pull" ? PULL_GREEN : PUSH_BLUE;
    const radius = options.radius ?? 24;
    svgNode("rect", {
      x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height,
      rx: radius, fill, class: `imported-action-bar imported-action-${kind}`,
    }, svg);
    const text = kind === "pull" ? copy.pull : copy.push;
    const fontSize = options.fontSize ?? 48;
    const centerY = bounds.y + bounds.height / 2;
    svgText(svg, bounds.x + bounds.width / 2, centerY + fontSize * 0.34, text, fontSize, WHITE, 800, "middle", {
      "letter-spacing": Math.min(4, fontSize * 0.05),
      class: "imported-action-label",
    });
  }

  function statusIsOpen(days) {
    const date = new Date();
    const index = (date.getDay() + 6) % 7;
    const today = days[index];
    if (!today || today.closed || !today.start || !today.end) return false;
    const minute = date.getHours() * 60 + date.getMinutes();
    const start = parseTime(today.start);
    const end = parseTime(today.end);
    return start !== null && end !== null && minute >= start && minute < end;
  }

  function parseTime(value) {
    const match = /^(\d{1,2}):(\d{2})$/u.exec(String(value || ""));
    if (!match) return null;
    return Number(match[1]) * 60 + Number(match[2]);
  }

  function addStatus(svg, days, copy, x, y, width, fontSize) {
    // Printed artwork is not a live status display. Preserve the supplied label,
    // rather than permanently printing "closed" when downloaded after hours.
    const label = copy.open;
    svgNode("path", { d: `M${x} ${y + 14} H${x + width}`, stroke: "#5b5b5b", "stroke-width": 2 }, svg);
    svgText(svg, x + width / 2, y, label, fontSize, WHITE, 900, "middle", { "letter-spacing": 3 });
    svgNode("path", { d: `M${x} ${y + 25} H${x + width}`, stroke: "#5b5b5b", "stroke-width": 2 }, svg);
  }

  function addHours(svg, days, language, copy, bounds) {
    const weekdayNames = WEEKDAYS[language];
    const rowHeight = bounds.rowHeight;
    days.forEach((day, index) => {
      const y = bounds.y + index * rowHeight;
      const englishOrGerman = weekdayNames[index];
      const label = `${String(day.name || "").trim()} / ${englishOrGerman}`;
      const value = day.closed
        ? copy.closedRow
        : day.start && day.end
          ? `${day.start}–${day.end}`
          : copy.missing;
      const row = svgNode("g", { class: "imported-hours-row", "data-day-index": index }, svg);
      svgNode("path", {
        d: `M${bounds.x} ${y + rowHeight * 0.26} H${bounds.x + bounds.width}`,
        stroke: "#464646",
        "stroke-width": 1.4,
        class: "imported-hours-rule",
      }, row);
      svgText(row, bounds.x + 5, y, label, bounds.fontSize, WHITE, 600, "start", { class: "imported-hours-day" });
      svgText(row, bounds.x + bounds.width - 5, y, value, bounds.fontSize, day.closed ? GOLD : WHITE, 700, "end", { class: "imported-hours-time" });
    });
    const finalY = bounds.y + (days.length - 1) * rowHeight + rowHeight * 0.27;
    svgNode("path", {
      d: `M${bounds.x} ${finalY} H${bounds.x + bounds.width}`,
      stroke: "#464646",
      "stroke-width": 1.4,
      class: "imported-hours-rule",
    }, svg);
  }

  function addHoursTitle(svg, copy, x, y, width, fontSize) {
    svgText(svg, x + width / 2, y, copy.hours, fontSize, "#b3b3b3", 700, "middle", { "letter-spacing": 3 });
  }

  function addSampleStamp(svg, mode, x, y, anchor = "middle") {
    if (mode !== "demo") return;
    svgText(svg, x, y, "MINTA · FIKTÍV ADATOK", 16, "#a7986b", 700, anchor, { "letter-spacing": 2 });
  }

  function drawBackground(svg, shape, width, height) {
    if (shape === "circle") {
      svgNode("circle", {
        cx: width / 2, cy: height / 2, r: width / 2 - 10,
        fill: BLACK, stroke: GOLD, "stroke-width": 18,
        class: "imported-sticker-surface",
      }, svg);
      return;
    }
    svgNode("rect", {
      x: 10, y: 10, width: width - 20, height: height - 20,
      rx: 54, fill: BLACK, stroke: GOLD, "stroke-width": shape === "portrait" ? 13 : 15,
      class: "imported-sticker-surface",
    }, svg);
  }

  function drawPortrait(svg, values, copy, kind, format) {
    const { name, days, logoUrl, brandLogoUrl, qrSvg, mode } = values;
    const { width, height } = format;
    drawBackground(svg, "portrait", width, height);
    addOwnLogo(svg, 240, 125, 420, 165, logoUrl, copy);
    addName(svg, name, width / 2, 355, 740, 52, 3, 54);
    if (kind === "pull") {
      addStatus(svg, days, copy, 95, 495, 710, 68);
      addHoursTitle(svg, copy, 95, 592, 710, 33);
      addHours(svg, days, copy.hoursLocale, copy, { x: 92, y: 645, width: 716, rowHeight: 43, fontSize: 29 });
      addQr(svg, qrSvg, 290, 962, 320, copy.qrLabel, `door-qr-${serial}-portrait`);
    } else {
      addCenteredMessage(svg, copy.thanks, width / 2, 790, 760, 38, 2, 44);
    }
    addActionBar(svg, kind, copy, { x: 100, y: 1304, width: 700, height: 120 }, { fontSize: 43, radius: 16 });
    addPlatformLockup(svg, 200, 1475, 500, 70, brandLogoUrl);
    addSampleStamp(svg, mode, 450, 1455);
  }

  function drawLandscape(svg, values, copy, kind, format) {
    const { name, days, logoUrl, brandLogoUrl, qrSvg, mode } = values;
    const { width, height } = format;
    drawBackground(svg, "landscape", width, height);
    addPlatformLockup(svg, 650, 48, 500, 66, brandLogoUrl);
    addOwnLogo(svg, 180, 145, 540, 130, logoUrl, copy);
    addName(svg, name, 450, 360, 690, 42, 3, 45);
    if (kind === "pull") {
      addQr(svg, qrSvg, 300, 490, 300, copy.qrLabel, `door-qr-${serial}-landscape`);
      addStatus(svg, days, copy, 930, 205, 780, 58);
      addHoursTitle(svg, copy, 930, 285, 780, 32);
      addHours(svg, days, copy.hoursLocale, copy, { x: 930, y: 347, width: 780, rowHeight: 54, fontSize: 30 });
    }
    addActionBar(svg, kind, copy, { x: 55, y: 820, width: 1690, height: 130 }, { fontSize: 48, radius: 18 });
    addSampleStamp(svg, mode, 1700, 785, "end");
  }

  function drawCircle(svg, values, copy, kind, format) {
    const { name, days, logoUrl, brandLogoUrl, qrSvg, mode } = values;
    const { width } = format;
    drawBackground(svg, "circle", width, width);
    addPlatformLockup(svg, 535, 91, 430, 58, brandLogoUrl);
    addOwnLogo(svg, 405, 190, 690, 145, logoUrl, copy);
    addName(svg, name, width / 2, 396, 1030, 50, 2, 52);
    if (kind === "pull") {
      addStatus(svg, days, copy, 280, 495, 940, 74);
      addHoursTitle(svg, copy, 215, 563, 1070, 30);
      addHours(svg, days, copy.hoursLocale, copy, { x: 215, y: 614, width: 1070, rowHeight: 35, fontSize: 26 });
      addQr(svg, qrSvg, 600, 872, 300, copy.qrLabel, `door-qr-${serial}-circle`);
    } else {
      addCenteredMessage(svg, copy.farewell, width / 2, 835, 980, 42, 2, 48);
    }
    addActionBar(svg, kind, copy, { x: 415, y: 1245, width: 670, height: 96 }, { fontSize: 38, radius: 48 });
    addSampleStamp(svg, mode, 750, 1387);
  }

  function normalizeDays(days) {
    if (!Array.isArray(days) || days.length !== 7) {
      throw new TypeError("SzakmesterDoorTemplates.createFace requires exactly seven days.");
    }
    return days.map((day, index) => {
      if (!day || typeof day !== "object") throw new TypeError(`Invalid day row at index ${index}.`);
      return {
        name: typeof day.name === "string" ? day.name : "",
        start: typeof day.start === "string" ? day.start : "",
        end: typeof day.end === "string" ? day.end : "",
        closed: day.closed === true,
      };
    });
  }

  function createFace(options) {
    if (!options || typeof options !== "object") throw new TypeError("Face data is required.");
    const shape = options.shape;
    const kind = options.kind;
    const language = options.language;
    const format = FORMAT_BY_ID.get(shape);
    if (!format) throw new RangeError("shape must be portrait, landscape, or circle.");
    if (kind !== "pull" && kind !== "push") throw new RangeError("kind must be pull or push.");
    if (!COPY[language]) throw new RangeError("language must be hu-en or hu-de.");
    if (typeof options.name !== "string") throw new TypeError("name must be a string.");
    const days = normalizeDays(options.days);
    if (!(options.logoUrl === null || typeof options.logoUrl === "string")) {
      throw new TypeError("logoUrl must be a string or null.");
    }
    if (options.brandLogoUrl !== undefined && typeof options.brandLogoUrl !== "string") {
      throw new TypeError("brandLogoUrl must be a string.");
    }
    if (options.qrSvg !== undefined && typeof options.qrSvg !== "string") {
      throw new TypeError("qrSvg must be a string.");
    }
    const mode = options.mode === "account" ? "account" : "demo";
    const values = {
      name: options.name.trim() || "Vállalkozás neve",
      days,
      logoUrl: options.logoUrl,
      brandLogoUrl: options.brandLogoUrl || "",
      qrSvg: options.qrSvg || "",
      mode,
    };
    const copy = COPY[language];
    const viewWidth = format.widthMm * 10;
    const viewHeight = format.heightMm * 10;
    serial += 1;
    const titleId = `imported-door-title-${serial}`;
    const descId = `imported-door-desc-${serial}`;
    const svg = svgNode("svg", {
      xmlns: NS,
      width: `${format.widthMm}mm`,
      height: `${format.heightMm}mm`,
      viewBox: `0 0 ${viewWidth} ${viewHeight}`,
      version: "1.1",
      class: `imported-door-art imported-door-${shape} imported-door-${kind}`,
      "data-shape": shape,
      "data-kind": kind,
      "data-language": language,
      "data-mode": mode,
      role: "img",
      "aria-labelledby": `${titleId} ${descId}`,
    });
    svgNode("title", { id: titleId }, svg).textContent = `${values.name} · ${copy[kind]} · ${format.label}`;
    svgNode("desc", { id: descId }, svg).textContent = kind === "pull"
      ? `${values.name}, ${copy.hours.toLocaleLowerCase("hu-HU")}, hét napi nyitvatartás, QR-kód és HÚZNI / PULL jelzés.`
      : `${values.name}, ${shape === "portrait" ? copy.thanks : shape === "circle" ? copy.farewell : ""} ${copy.push} jelzés.`;

    if (shape === "portrait") drawPortrait(svg, values, copy, kind, { width: viewWidth, height: viewHeight });
    if (shape === "landscape") drawLandscape(svg, values, copy, kind, { width: viewWidth, height: viewHeight });
    if (shape === "circle") drawCircle(svg, values, copy, kind, { width: viewWidth, height: viewHeight });
    if (options.colors) {
      const theme = window.SzakmesterDoorColors;
      if (!theme) throw Error("A mesterszínek kezelője nem töltődött be.");
      const colors = theme.validate(options.colors);
      theme.apply(svg, colors);
      for (const element of svg.querySelectorAll("[fill], [stroke]")) {
        // QR modules and the platform's embedded image keep their own colors.
        if (element.closest(".imported-qr-svg")) continue;
        for (const attribute of ["fill", "stroke"]) {
          const value = element.getAttribute(attribute);
          if (value === GOLD) element.setAttribute(attribute, colors.primary);
          if (value === BLACK && element.tagName.toLowerCase() !== "text" && !element.closest(".imported-qr")) element.setAttribute(attribute, colors.secondary);
        }
        if (element.tagName.toLowerCase() === "text" && element.getAttribute("fill") === WHITE) {
          element.setAttribute("fill", theme.foreground(colors.secondary));
        }
      }
      svg.querySelector(".imported-action-bar").setAttribute("fill", colors.primary);
      svg.querySelector(".imported-action-label").setAttribute("fill", theme.foreground(colors.primary));
    }
    return svg;
  }

  window.SzakmesterDoorTemplates = Object.freeze({
    formats: FORMATS,
    createFace,
  });
})();
