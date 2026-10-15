"use strict";
// Isolated, explicitly labelled sample pages; never publishes a real member.
const fs = require("node:fs/promises");
const { Readable } = require("node:stream");
const { connect, read, sha } = require("../daily-tips/remote.cjs");

const output = "generated-artifacts/master-public-previews";
const folder = "mester-megjelenes-20261015";
const remoteRoot = "/szakmester.hu/public_html/latvanytervek/" + folder;
const base = "https://www.szakmester.hu/latvanytervek/" + folder + "/";

(async () => {
  const sourceDir = "artifacts/mockup-sandbox/src/components/mockups/szakmester-master-public/_shared/";
  const [source, renderer, css, cardSource] = await Promise.all([
    fs.readFile(sourceDir + "preview.ts", "utf8"),
    fs.readFile(sourceDir + "ad-detail.js", "utf8"),
    fs.readFile(sourceDir + "original.css", "utf8"),
    fs.readFile(sourceDir + "public.js", "utf8"),
  ]);
  const literal = source.split("export const sample = ")[1].split("\n\ntype Runtime")[0].replace(/;\s*$/, "");
  const record = new Function("return (" + literal + ");")();
  record.gallery[0].url = base + "munka-minta.webp";
  const card = cardSource.slice(cardSource.indexOf("  function makeCard(record)"), cardSource.indexOf("  function renderCards"));
  const additions = `
    *{box-sizing:border-box}html{scroll-behavior:smooth}
    body{margin:0;background:#fbf8ef;color:#203638;font:15px/1.55 system-ui,sans-serif}
    .preview-head{padding:20px;background:#eaf1e9;border-bottom:1px solid #a7b6a0}
    .preview-head p{margin:5px 0}.preview-nav{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
    .preview-nav a{padding:8px 12px;border:1px solid #9baa95;background:white;color:#203638}
    main{padding:20px;max-width:1060px;margin:auto}
    #card{max-width:480px;margin:40px auto}
    dialog.hu-master-dialog{display:block;position:relative!important;inset:auto!important;transform:none!important;
      margin:0 auto!important;width:100%;max-width:1000px;max-height:none;height:auto;overflow:visible}
    .hu-master-dialog__close{display:none}section{scroll-margin-top:20px}
    .back{display:block;text-align:center;padding:20px;color:#246b63}
    @media(max-width:560px){main{padding:10px}}
  `;
  const common = `
    const record=${JSON.stringify(record)};
    const text=(tag,value,className)=>{const n=document.createElement(tag);if(value!=null)n.textContent=String(value);if(className)n.className=className;return n;};
    const safeUrl=value=>{if(!value)return "";try{const u=new URL(value,location.href);return ["http:","https:"].includes(u.protocol)?u.href:"";}catch{return "";}};
    window.fetch=()=>Promise.reject(new Error("Ez csak mintaelőnézet, nem küld adatot."));
    document.addEventListener("submit",e=>{e.preventDefault();e.stopImmediatePropagation();const s=e.target.querySelector('[role="status"]');if(s)s.textContent="Mintaelőnézet – az üzenetet nem küldtük el.";},true);
    document.addEventListener("click",e=>{const a=e.target.closest("a");if(a&&/^(tel:|mailto:|viber:)|example\\.invalid/.test(a.href)){e.preventDefault();alert("Mintaadat – nem valódi elérhetőség.");}},true);
  `;
  function page(title, isCard) {
    const render = isCard
      ? `${card}\nwindow.HuPublicRepair={openMaster:()=>location.href="adatlap.html"};document.getElementById("card").append(makeCard(record));`
      : `${renderer}
        const dialog=document.querySelector("dialog");
        HuAdDetail.mount(dialog,record,{preview:true,share:()=>alert("Nem valódi hirdetés."),close:()=>{}});
        const ids=["orszag","kapcsolat","munkaido","kozossegi-oldalak","sos","adatok","terkep"];
        const byTitle={"Szakmák és kategóriák":"szakmak","Bemutató munkaképek":"kepek","Bemutatkozás":"bemutatkozas","Üzenet a mesternek":"uzenet"};
        for(const section of dialog.querySelectorAll("section")){
          const heading=section.querySelector("h3")?.textContent||"";
          const known={"Kapcsolat":"kapcsolat","Munkaidő":"munkaido","Közösségi oldalak és videók":"kozossegi-oldalak","SOS-elérhetőség":"sos","A hirdetés nyilvános adatai":"adatok","Google-helyadat és értékelések":"terkep"};
          section.id=known[heading]||byTitle[heading]||(heading.toLowerCase().includes("google")?"terkep":!heading?"orszag":"resz-"+ids.length);
          if(heading){const link=document.createElement("a");link.href="#"+section.id;link.textContent=heading;document.getElementById("parts").append(link);}
        }`;
    return `<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>${title} – MINTA</title><style>${css}\n${additions}</style></head>
      <body id="teteje"><header class="preview-head"><strong>MINTAELŐNÉZET – ${title}</strong><p>Kitalált vállalkozás és elérhetőségek. Nem valódi regisztráció. Az üzenetküldés nem aktív. Az éles oldal működése változatlan.</p>
      <nav class="preview-nav"><a href="kartya.html">Hirdetéskártya</a><a href="adatlap.html">Teljes adatlap</a></nav>
      ${isCard ? "" : '<nav class="preview-nav" id="parts" aria-label="Az adatlap részei"></nav>'}</header>
      <main>${isCard ? '<div id="card"></div>' : '<dialog class="hu-master-dialog"></dialog>'}</main><a class="back" href="#teteje">Vissza a tetejére</a>
      <script>${common}\n${render}</script></body></html>`;
  }
  await fs.mkdir(output, { recursive: true });
  const files = new Map([
    ["kartya.html", Buffer.from(page("Hirdetéskártya", true))],
    ["adatlap.html", Buffer.from(page("Teljes mesteradatlap", false))],
    ["munka-minta.webp", await fs.readFile("artifacts/mockup-sandbox/public/images/hu-master-preview-work.webp")],
  ]);
  for (const [name, bytes] of files) await fs.writeFile(output + "/" + name, bytes);
  if (!process.argv.includes("--upload")) { console.log("Sample preview files prepared."); return; }
  const client = await connect();
  try {
    await client.ensureDir(remoteRoot);
    for (const [name, bytes] of files) {
      const existing = await read(client, remoteRoot + "/" + name);
      if (existing && !existing.equals(bytes)) throw Error("Existing preview differs; not overwritten: " + name);
      await client.uploadFrom(Readable.from(bytes), remoteRoot + "/" + name);
      if (sha(await read(client, remoteRoot + "/" + name)) !== sha(bytes)) throw Error("Checksum mismatch: " + name);
    }
  } finally { client.close(); }
  console.log("Isolated sample previews uploaded and checksummed: " + base);
})().catch(error => { console.error(error.message); process.exitCode = 1; });
