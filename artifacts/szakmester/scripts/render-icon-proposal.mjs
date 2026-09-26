import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as lucide from "lucide-react";

const root = resolve(import.meta.dirname, "../../..");
const mapping = readFileSync(resolve(root, "docs/szakmester-vonalas-ikonterv.tsv"), "utf8")
  .split("\n")
  .filter((line) => line && !line.startsWith("#"))
  .map((line) => line.split("\t"));
const oldDocument = readFileSync(resolve(root, "docs/szakmester-ikon-javaslat.md"), "utf8");
const groups = [
  { key: "haz", title: "Ház & Lakás", rows: [] },
  { key: "auto", title: "Autó & Jármű", rows: [] },
  { key: "egyeb", title: "Egyéb szolgáltatások", rows: [] },
];
let currentGroup = null;
for (const line of oldDocument.split("\n")) {
  if (line.startsWith("## Ház &")) currentGroup = groups[0];
  else if (line.startsWith("## Autó &")) currentGroup = groups[1];
  else if (line.startsWith("## Egyéb szolgáltatások")) currentGroup = groups[2];
  const match = line.match(/^\| (\d+) \| ([^|]+) \|/);
  if (match && currentGroup) currentGroup.rows.push({ id: Number(match[1]), name: match[2].trim() });
}
const names = new Map(mapping.map(([id, icon]) => [Number(id), icon]));
const ids = groups.flatMap((group) => group.rows.map((row) => row.id));
if (ids.length !== 149 || mapping.length !== 149 || new Set(ids).size !== 149 ||
    new Set(mapping.map(([id]) => id)).size !== 149 || new Set(mapping.map(([, icon]) => icon)).size !== 149 ||
    ids.some((id) => !names.has(id)) || mapping.some(([, icon]) => typeof lucide[icon] !== "object")) {
  throw new Error("A terv nem fedi le pontosan a 149 különböző, létező Lucide-ikont.");
}

const iconsDir = resolve(root, "artifacts/szakmester/public/icons/categories");
mkdirSync(iconsDir, { recursive: true });
const drawings = new Set();
for (const [id, name] of mapping) {
  const svg = renderToStaticMarkup(React.createElement(lucide[name], {
    xmlns: "http://www.w3.org/2000/svg",
    size: 24,
    color: "#1a3156",
    strokeWidth: 1.7,
  }));
  const drawing = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
  if (drawings.has(drawing)) throw new Error(`Két kategória azonos rajzot kapott: ${id}`);
  drawings.add(drawing);
  writeFileSync(resolve(iconsDir, `${id}.svg`), svg + "\n");
}

const escapeXml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const markdown = [
  "# Szakmester.hu – jóváhagyott egyszínű szakmaikonok",
  "",
  "**Állapot: jóváhagyva és élesítve a Loopia oldalon.** A színes emoji-kiosztás helyére bevezetett,",
  "egységes Lucide vonalas ikonok: sötétkék, egyszínű vonal, fehér vékonyan keretezett lapka.",
  "Minden aktív szakmának másik ikon jut. A kategória neve, azonosítója, URL-je, csoportja és sorrendje változatlan.",
  "",
  "Az SVG ikonok eredeti készlete: https://lucide.dev/icons/ . A három mellékelt képen",
  "a teljes jóváhagyott kiosztás együtt látható.",
  "",
];
for (const group of groups) {
  markdown.push(`## ${group.title} (${group.rows.length})`, "", "| ID | Szakma | Vonalas ikon |", "| --- | --- | --- |");
  for (const row of group.rows) {
    const icon = names.get(row.id);
    const slug = icon.replace(/[A-Z]/g, (letter, i) => `${i ? "-" : ""}${letter.toLowerCase()}`);
    markdown.push(`| ${row.id} | ${row.name} | [${icon}](https://lucide.dev/icons/${slug}) |`);
  }
  markdown.push("");

  const columns = 3, cardWidth = 390, cardHeight = 80, gap = 12, margin = 28, header = 115;
  const width = margin * 2 + columns * cardWidth + (columns - 1) * gap;
  const height = header + margin + Math.ceil(group.rows.length / columns) * (cardHeight + gap);
  const cards = group.rows.map((row, index) => {
    const x = margin + (index % columns) * (cardWidth + gap);
    const y = header + Math.floor(index / columns) * (cardHeight + gap);
    const icon = names.get(row.id);
    const picture = renderToStaticMarkup(React.createElement(lucide[icon], {
      x: x + 26, y: y + 25, size: 28, color: "#1a3156", strokeWidth: 1.7,
      "aria-hidden": true,
    }));
    const words = row.name.split(" ");
    const lines = [""];
    for (const word of words) {
      const last = lines.length - 1;
      if ((lines[last] + " " + word).length > 37 && lines[last]) lines.push(word);
      else lines[last] += `${lines[last] ? " " : ""}${word}`;
    }
    return `<rect x="${x}" y="${y}" width="${cardWidth}" height="${cardHeight}" rx="12" fill="#fff" stroke="#dce3eb"/>
      <rect x="${x + 14}" y="${y + 13}" width="52" height="52" rx="9" fill="#fff" stroke="#bdcbdc" stroke-width="1.5"/>
      ${picture}
      <text x="${x + 82}" y="${y + (lines.length > 1 ? 32 : 38)}" font-size="15" font-weight="600" fill="#132744">${lines.map((line, i) =>
        `<tspan x="${x + 82}" dy="${i ? 19 : 0}">${escapeXml(line)}</tspan>`).join("")}</text>
      <text x="${x + 82}" y="${y + 67}" font-size="10" fill="#8290a4">#${row.id} · ${icon}</text>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="100%" height="100%" fill="#f4f6f9"/>
    <text x="${margin}" y="51" font-size="30" font-weight="700" fill="#132744">${escapeXml(group.title)}</text>
    <text x="${margin}" y="79" font-size="15" fill="#6c7d96">${group.rows.length} szakma · egyszínű vonalas ikonok · jóváhagyva és élesítve</text>
    ${cards.join("\n")}
  </svg>`;
  writeFileSync(resolve(root, `docs/szakmester-ikonterv-${group.key}.svg`), svg);
}
writeFileSync(resolve(root, "docs/szakmester-vonalas-ikonterv.md"), markdown.join("\n") + "\n");
console.log("149 egyedi ikon dokumentálva; három csoportos SVG áttekintő készült.");