/* Editable, Pages-friendly professional CV templates for Szakmester.hu.
 * The only raster content is the optional portrait. All copy remains ordinary
 * Word paragraphs and table text so it can be edited in Word or Apple Pages.
 */
const path = require("node:path");
const { createRequire } = require("node:module");
const requireSite = createRequire(path.resolve("artifacts/szakmester/package.json"));
const {
  Document, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
  Header, Footer, AlignmentType, BorderStyle, WidthType, ShadingType,
  VerticalAlign, PageNumber,
} = requireSite("docx");

const styles = [
  { accent: "16345B", tint: "EAF0F5", name: "Európai klasszikus" },
  { accent: "9B542E", tint: "F7EEE8", name: "Meleg editorial" },
  { accent: "67467D", tint: "F1ECF4", name: "Kortárs fókusz" },
];
const ink = "203044";
const muted = "637184";
const line = "DCE2E7";
const pt = (n) => Math.round(n * 2);
const twip = (n) => Math.round(n * 20);
const clean = (value, fallback = "") =>
  typeof value === "string" && value.trim() ? value.trim() : fallback;
const noBorders = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
};

function paragraph(text, options = {}) {
  const { size = 10, color = ink, bold = false, font = "Arial", ...rest } = options;
  return new Paragraph({
    ...rest,
    children: [new TextRun({ text: String(text || ""), font, size: pt(size), color, bold })],
    spacing: { after: twip(3), line: twip(12), lineRule: "auto", ...(rest.spacing || {}) },
  });
}
function sectionTitle(text, accent) {
  return new Paragraph({
    children: [new TextRun({ text: text.toLocaleUpperCase("hu-HU"), font: "Arial", size: pt(9), bold: true, color: accent, characterSpacing: 18 })],
    spacing: { before: twip(8), after: twip(5), keepNext: true },
    border: { bottom: { style: BorderStyle.SINGLE, size: 5, color: line, space: 4 } },
  });
}
function bullet(text, accent) {
  return new Paragraph({
    children: [new TextRun({ text: "• " + text, font: "Arial", size: pt(9.5), color: ink })],
    spacing: { after: twip(2), line: twip(11), lineRule: "auto" },
    indent: { left: twip(13), hanging: twip(8) },
    border: { left: { style: BorderStyle.SINGLE, size: 8, color: accent, space: 5 } },
  });
}
function cell(children, options = {}) {
  return new TableCell({
    children: Array.isArray(children) ? children : [children],
    borders: noBorders,
    margins: { top: twip(0), bottom: twip(0), left: twip(0), right: twip(0) },
    verticalAlign: VerticalAlign.TOP,
    ...options,
  });
}
function labelValue(label, value, accent) {
  return [
    paragraph(label, { size: 7.1, color: accent, bold: true, spacing: { after: twip(1) } }),
    paragraph(value || "Saját adat megadása", { size: 9, spacing: { after: twip(5) } }),
  ];
}
function parseLines(value) {
  return clean(value).split(/\n+/).map((line) => line.trim()).filter(Boolean);
}
function parseFallbackJobs(experience) {
  const blocks = clean(experience).split(/\n\s*\n/).filter(Boolean);
  return blocks.slice(0, 2).map((block) => {
    const lines = block.split("\n").map((v) => v.trim()).filter(Boolean);
    const head = lines.shift() || "";
    const match = head.match(/^(.+?)\s*\|\s*(.+)$/);
    return {
      start: match ? match[1].split(/[–-]/)[0].trim() : "Saját dátum",
      end: match ? (match[1].split(/[–-]/)[1] || "Saját dátum").trim() : "Saját dátum",
      employer: match ? match[2] : head,
      location: "",
      role: lines.shift() || "Munkakör megadása",
      tasks: lines,
      achievement: "",
    };
  });
}

async function createCvDocument(sample, photoBytes) {
  if (!sample || typeof sample !== "object") throw new TypeError("A CV-minta objektum megadása kötelező.");
  const theme = styles[((Number(sample.style) || 0) % styles.length + styles.length) % styles.length];
  const accent = clean(sample.color, `#${theme.accent}`).replace("#", "").slice(0, 6).toUpperCase();
  const tint = theme.tint;
  const name = clean(sample.name, "Név megadása");
  const role = clean(sample.role, "Megpályázott munkakör");
  const city = clean(sample.city, "Város megadása");
  const inverseHeader = sample.style === 2;
  const jobs = Array.isArray(sample.jobs) && sample.jobs.length
    ? sample.jobs.slice(0, 2)
    : parseFallbackJobs(sample.experience);

  const contact = [
    city,
    "[Telefonszám]",
    `${name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "")}@example.invalid`,
  ].join("   ·   ");

  const portrait = photoBytes && Buffer.isBuffer(photoBytes) && photoBytes.length
    ? new ImageRun({ data: photoBytes, transformation: { width: 92, height: 112 }, type: "jpg" })
    : null;
  const sampleFlag = paragraph("KITALÁLT MINTA  ·  AI-PORTRÉ — SZEMÉLYRE SZABÁS ELŐTT CSERÉLD", {
    size: 7, color: accent, bold: true, alignment: AlignmentType.RIGHT,
    spacing: { after: twip(5) },
  });
  const identity = [
    paragraph(name, { size: 25, color: inverseHeader ? "FFFFFF" : ink, bold: true, font: "Arial", spacing: { after: twip(1), line: twip(29) } }),
    paragraph(role, { size: 12, color: inverseHeader ? "F5EAF9" : accent, bold: true, spacing: { after: twip(7) } }),
    paragraph(contact, { size: 9, color: inverseHeader ? "F5EFF7" : muted, spacing: { after: twip(0) } }),
  ];
  const headerCells = portrait
    ? [cell(identity, { width: { size: 78, type: WidthType.PERCENTAGE }, ...(inverseHeader ? { shading: { type: ShadingType.CLEAR, fill: accent }, margins: { top: twip(13), bottom: twip(13), left: twip(14), right: twip(14) } } : {}) }), cell([
      new Paragraph({ children: [portrait], alignment: AlignmentType.RIGHT, spacing: { after: 0 } }),
      paragraph("AI-PORTRÉ", { size: 6.5, color: inverseHeader ? "F5EFF7" : muted, alignment: AlignmentType.RIGHT, spacing: { before: twip(2), after: 0 } }),
    ], { width: { size: 22, type: WidthType.PERCENTAGE }, ...(inverseHeader ? { shading: { type: ShadingType.CLEAR, fill: accent }, margins: { top: twip(13), bottom: twip(13), left: twip(7), right: twip(7) } } : {}) })]
    : [cell(identity, { width: { size: 100, type: WidthType.PERCENTAGE }, ...(inverseHeader ? { shading: { type: ShadingType.CLEAR, fill: accent }, margins: { top: twip(13), bottom: twip(13), left: twip(14), right: twip(14) } } : {}) })];
  const headerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: portrait ? [twip(390), twip(110)] : [twip(500)],
    borders: noBorders, rows: [new TableRow({ children: headerCells })],
  });

  const content = [sampleFlag, headerTable];
  content.push(new Paragraph({ text: "", border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: accent, space: 1 } }, spacing: { before: twip(8), after: twip(4) } }));

  if (sample.style === 1) {
    const main = [
      sectionTitle("Szakmai profil", accent),
      paragraph(clean(sample.summary, "Rövid szakmai bemutatkozás megadása."), { size: 9.1, spacing: { after: twip(4), line: twip(13) } }),
      sectionTitle("Szakmai tapasztalat · legfrissebb elöl", accent),
    ];
    jobs.forEach((job) => main.push(...jobBlock(job, accent)));
    const side = [
      sectionTitle("Készségek", accent),
      ...parseLines(sample.skills).map((v) => paragraph(v, { size: 8.2, spacing: { after: twip(3) } })),
      sectionTitle("Tanulmányok", accent),
      ...parseLines(sample.education).map((v) => paragraph(v, { size: 8.2, spacing: { after: twip(3) } })),
      sectionTitle("Nyelvtudás", accent),
      ...parseLines(sample.languages).map((v) => paragraph(v, { size: 8.2, spacing: { after: twip(3) } })),
      sectionTitle("További információ", accent),
      ...parseLines(sample.extras).map((v) => paragraph(v, { size: 8.2, spacing: { after: twip(3) } })),
    ];
    content.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: [twip(340), twip(160)], borders: noBorders,
      rows: [new TableRow({ children: [
        cell(main, { width: { size: 68, type: WidthType.PERCENTAGE }, margins: { right: twip(15) } }),
        cell(side, { width: { size: 32, type: WidthType.PERCENTAGE }, shading: { type: ShadingType.CLEAR, fill: tint }, margins: { top: twip(10), bottom: twip(10), left: twip(12), right: twip(10) } }),
      ] })],
    }));
  } else {
    content.push(sectionTitle("Szakmai profil", accent));
    content.push(paragraph(clean(sample.summary, "Rövid szakmai bemutatkozás megadása."), { size: 9.2, spacing: { after: twip(3), line: twip(13) } }));
    content.push(sectionTitle("Szakmai tapasztalat · legfrissebb elöl", accent));
    jobs.forEach((job) => content.push(...jobBlock(job, accent)));
    const lowerCells = [
      cell([sectionTitle("Tanulmányok", accent), ...parseLines(sample.education).map((v) => paragraph(v, { size: 8.2 }))], { width: { size: 50, type: WidthType.PERCENTAGE }, margins: { right: twip(15) } }),
      cell([sectionTitle("Készségek", accent), ...parseLines(sample.skills).map((v) => paragraph(v, { size: 8.2 }))], { width: { size: 50, type: WidthType.PERCENTAGE } }),
    ];
    content.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: [twip(250), twip(250)], borders: noBorders, rows: [new TableRow({ children: lowerCells })] }));
    const endCells = [
      cell([sectionTitle("Nyelvtudás", accent), ...parseLines(sample.languages).map((v) => paragraph(v, { size: 8.2 }))], { width: { size: 50, type: WidthType.PERCENTAGE }, margins: { right: twip(15) } }),
      cell([sectionTitle("További információ", accent), ...parseLines(sample.extras).map((v) => paragraph(v, { size: 8.2 }))], { width: { size: 50, type: WidthType.PERCENTAGE } }),
    ];
    content.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: [twip(250), twip(250)], borders: noBorders, rows: [new TableRow({ children: endCells })] }));
  }
  content.push(paragraph("Személyre szabható minta · a munkatörténeti blokk másolásával további állások adhatók hozzá.", {
    size: 7.2, color: muted, italics: true, spacing: { before: twip(7), after: 0 },
  }));

  const footer = new Footer({
    children: [new Paragraph({
      children: [
        new TextRun({ text: "Dolgozzunk együtt! www.szakmester.hu", font: "Arial", size: pt(8), bold: true, color: accent }),
        new TextRun({ text: "     ·     Kitalált minta — személyre szabás előtt cseréld le az adatokat", font: "Arial", size: pt(7), color: muted }),
        new TextRun({ text: "     ·     ", font: "Arial", size: pt(7), color: muted }),
        new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: pt(7), color: muted }),
      ],
      border: { top: { style: BorderStyle.SINGLE, size: 5, color: line, space: 5 } },
      spacing: { before: twip(5), after: 0 },
    })],
  });
  return new Document({
    creator: "Szakmester.hu",
    title: `${clean(sample.title, role)} — kitalált, szerkeszthető önéletrajzminta`,
    subject: `Szerkeszthető CV-minta · ${theme.name}`,
    description: "Kitalált mintaadatok; a szöveg Wordben és Apple Pagesben szerkeszthető. Nem EU-tanúsítvány.",
    styles: { default: { document: { run: { font: "Arial", size: pt(10), color: ink }, paragraph: { spacing: { after: twip(3) } } } } },
    sections: [{
      properties: {
        page: { size: { width: twip(595.28), height: twip(841.89) }, margin: { top: twip(35), bottom: twip(43), left: twip(42), right: twip(42) } },
        titlePage: false,
      },
      headers: { default: new Header({ children: [] }) },
      footers: { default: footer },
      children: content,
    }],
  });
}

function jobBlock(job, accent) {
  const start = clean(job.start, "Saját dátum");
  const end = clean(job.end, "Saját dátum");
  const tasks = Array.isArray(job.tasks) ? job.tasks.filter((v) => typeof v === "string" && v.trim()) : [];
  const result = clean(job.achievement);
  const details = [
    paragraph("Munkahely", { size: 7.2, bold: true, color: accent, spacing: { after: twip(1) } }),
    paragraph(clean(job.employer, "Saját munkahely megadása"), { size: 10, bold: true, color: ink, spacing: { after: twip(2) } }),
    paragraph("Munkakör", { size: 7.2, bold: true, color: accent, spacing: { after: twip(1) } }),
    paragraph(clean(job.role, "Saját munkakör megadása"), { size: 8.7, bold: true, color: ink, spacing: { after: twip(3) } }),
    ...labelValue("Helyszín", clean(job.location, "Saját helyszín"), accent),
    paragraph("Feladatok és eredmények", { size: 7.2, bold: true, color: accent, spacing: { before: twip(1), after: twip(2) }, keepNext: true }),
    ...(tasks.length ? tasks.slice(0, 4).map((v) => bullet(v, accent)) : [bullet("A konkrét feladatok és eredmények saját adatokkal egészítendők ki.", accent)]),
  ];
  if (result) details.push(paragraph(`Eredmény: ${result}`, { size: 8.3, bold: true, color: ink, spacing: { before: twip(2), after: twip(5) } }));
  return [
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: [twip(112), twip(388)], borders: noBorders,
      rows: [new TableRow({ children: [
        cell([
          ...labelValue("Kezdés", start, accent),
          ...labelValue("Befejezés", end, accent),
        ], { width: { size: 23, type: WidthType.PERCENTAGE }, shading: { type: ShadingType.CLEAR, fill: "F4F5F5" }, margins: { top: twip(7), bottom: twip(5), left: twip(7), right: twip(5) } }),
        cell(details, { width: { size: 77, type: WidthType.PERCENTAGE }, margins: { top: twip(5), bottom: twip(5), left: twip(11), right: twip(2) } }),
      ] })],
    }),
    new Paragraph({ text: "", spacing: { after: twip(4) } }),
  ];
}

module.exports = { createCvDocument };
