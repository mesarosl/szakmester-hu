/* Capture current production; prepare additive entry patches and the explicitly requested HU article update. */
const fs = require("node:fs/promises");
const path = require("node:path");
const ftp = require("../node_modules/basic-ftp");
const {Writable} = require("node:stream");
const assert = require("node:assert/strict");
const {SITES, ROOT} = require("./build-country-tips-theme.cjs");
const {sha} = require("./build-tyre-guide.cjs");
const out = process.argv[2] || "/tmp/tyre-guide-release";
async function get(client, remote) {
  try {await client.size(remote);} catch(e) {if(e.code===550)return null;throw e;}
  const chunks=[];
  await client.downloadTo(new Writable({write(c,_,done){chunks.push(Buffer.from(c));done();}}),remote);
  return Buffer.concat(chunks);
}
const escape = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
function patchArticle(article, refs, copy) {
  assert.equal(String(article.id), "23");
  assert.ok(article.published && /Gumiszerelés/.test(article.title));
  assert.ok(!article.content.includes("tyre-guide-season-"), "Article already changed: review current production.");
  const original = article.content;
  const swaps = [
    ["Téli gumi: november 1. előtt tessék felszerelni (jogszabályi ajánlás)", "Téli gumi: a várható időjáráshoz igazodva, még a havas-jeges időszak előtt tervezze a cserét. Magyarországon nincs általános november 1-jei kötelezettség."],
    ["Nyári gumi vissza: amint az éjszakák tartósan +7°C felett vannak (általában április)", "Nyári gumi: tartós felmelegedéskor mérlegelje a cserét. A körülbelül 7 °C irányadó szezonális ajánlás, nem jogi vagy pontos teljesítményhatár."],
    ["Az időjárástól függetlenül: ha a futófelület mélysége 4 mm alá csökkent", "Kopás: nyári guminál 3 mm, télinél 4 mm körül gyakori biztonsági ajánlás a csere mérlegelése. Ez nem jogi minimum; személyautónál Magyarországon a minimum 1,6 mm."],
    ["Ha a gumi több mint 6 éves: repedezik, akkor is, ha profilja jónak tűnik", "A kor nem önmagában állapotvizsgálat: a Michelin öt év használat után évente szakellenőrzést, a gyártástól számított tíz év után elővigyázatossági cserét javasol. Repedés vagy sérülés fiatalabb abroncsnál is veszélyes."],
    ["nedves tapadás (A legjobb, G legrosszabb)", "nedves tapadás (az aktuális EU-címkén A–E, A a legjobb), külső gördülési zaj dB-ben és zajosztály"],
    ["Márka: Michelin, Continental, Bridgestone, Nokian — ezek tartják az értéket", "Márka: Michelin, Continental, Bridgestone, Nokian — a márkanév mellett a megfelelő méretet, terhelési és sebességindexet, valamint a teszteredményeket is nézze meg"],
    ["⚙️ Kerékkiegyensúlyozás és tengelybeállítás: gumicsere után MINDIG csináltassa meg — ezek hiányában a gumi egyenletlenül kopik és az autó nem megy egyenesen.", "Kerékkiegyensúlyozás és futómű: abroncsszereléskor a kiegyensúlyozás fontos. Futómű-ellenőrzés különösen elhúzás, ferde kormányállás vagy egyenetlen kopás esetén indokolt; nem minden szezonális kerékcsere jelent automatikusan futóműállítást."]
  ];
  for(const [old,next] of swaps) {
    assert.ok(article.content.includes(old), "Current article wording changed; do not overwrite.");
    article.content=article.content.replace(old,next);
  }
  const imageUrl = i => "https://www.szakmester.hu/" + refs.images[i];
  const figure = i => `<figure><img src="${imageUrl(i)}" alt="${escape(copy.sections[i][1])}"><figcaption>${escape(copy.sections[i][1])} Saját szemléltető rajz, nem konkrét abroncs vizsgálata.</figcaption></figure>`;
  const oldFigure=/<figure><img src="https:\/\/images\.unsplash\.com\/photo-1558618047-3c8c76ca7d13[\s\S]*?<\/figure>/;
  assert.ok(oldFigure.test(article.content));
  article.content=article.content.replace(oldFigure,figure(0));
  article.content += copy.sections.map((item,i)=>`<h2>${escape(item[0])}</h2>${i?figure(i):""}<ul>${item.slice(2).map(t=>`<li>${escape(t)}</li>`).join("")}</ul>`).join("");
  article.content += `<h2>Adatok röviden</h2><ul>${["≈ 7 °C","3 / 4 mm","DOT 2423","A–E"].map((v,i)=>`<li><strong>${v}</strong> – ${escape(copy.stats[i])}</li>`).join("")}</ul><p>${escape(copy.warning)}</p><h2>Források</h2><p><a href="https://www.continental-tires.com/tire-knowledge/summer-or-winter-tires">Continental: téli és nyári gumi</a> · <a href="https://www.continental-tires.com/au/en/tyre-knowledge/tire-repair">Continental: abroncsjavítás</a> · <a href="https://www.michelin.co.uk/auto/advice/change-tyres/how-long-do-tyres-last">Michelin: abroncskor</a> · <a href="https://energy-efficient-products.ec.europa.eu/product-list/tyres_en">EU: abroncscímke</a></p>`;
  article.image=imageUrl(0);
  assert.notEqual(article.content,original);
}
async function prepare() {
  await fs.mkdir(out,{recursive:true,mode:0o700});
  const manifest=[], domains={};
  const client=new ftp.Client(90000);
  try {
    await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
    for(const [site,domain] of Object.entries(SITES).filter(([s])=>s!=="mastrolavoro")) {
      const root=`/${domain}/public_html`, dir=path.join(ROOT,"artifacts",site,"public");
      const refs=JSON.parse(await fs.readFile(path.join(dir,"tyre-guide-manifest.json"),"utf8"));
      domains[site]={domain};
      await fs.mkdir(path.join(out,site),{recursive:true,mode:0o700});
      async function candidate(remote,next,reviewedOld) {
        const old=await get(client,root+"/"+remote);
        if(reviewedOld)assert.equal(old?sha(old):null,sha(reviewedOld),"Live content changed during preparation: "+remote);
        const file=path.join(out,site,remote.replaceAll("/","__"));
        if(old)await fs.writeFile(file+".original",old,{mode:0o600});
        await fs.writeFile(file,next,{mode:0o600});
        manifest.push({site,remote,local:file,expected:old?sha(old):null,sha:sha(next)});
      }
      const assets=process.argv.includes("--style-only")?[refs.css,refs.js]:[...refs.images,refs.css,refs.js];
      for(const file of assets) {
        await candidate(file,await fs.readFile(path.join(dir,file)));
      }
      const entries=["index.html","index.static.html"];
      const tips={szakmester:"tippek-trukkok",fachmeister:"tipps-tricks",mojmajstor:"savjeti",werkbijons:"tips",masterbun:"sfaturi",dobrymistrz:"porady"}[site];
      entries.push(tips+"/index.html");
      for(const remote of entries) {
        const old=await get(client,root+"/"+remote);
        if(!old)continue;
        const html=old.toString();
        assert.ok(html.includes("</head>"));
        const strip = s => s
          .replace(/<link rel="stylesheet" href="\/css\/tyre-guide-[a-f0-9]{12}\.css" data-tyre-guide-style="true">\n/g,"")
          .replace(/<script defer src="\/js\/tyre-guide-[a-f0-9]{12}\.js" data-tyre-guide-script="true"><\/script>\n/g,"");
        const baseline=strip(html);
        const tag=`<link rel="stylesheet" href="/${refs.css}" data-tyre-guide-style="true">\n<script defer src="/${refs.js}" data-tyre-guide-script="true"></script>\n`;
        const next=baseline.replace("</head>",tag+"</head>");
        assert.equal(strip(next),baseline);
        await candidate(remote,Buffer.from(next),old);
      }
      if(site==="szakmester") {
        const remote="admin-data/articles.json", old=await get(client,root+"/"+remote);
        assert.ok(old);
        const articles=JSON.parse(old), before=structuredClone(articles);
        const article=articles.find(a=>String(a.id)==="23");
        assert.ok(article);
        if(article.image==="https://www.szakmester.hu/"+refs.images[0]
            && refs.images.every(image=>article.content.includes(image))) {
          console.log("Reviewed HU figures already published; no article data written.");
          continue;
        }
        patchArticle(article,refs,JSON.parse(await fs.readFile(path.join(ROOT,"scripts/templates/tyre-guide/copy.json"))).hu);
        for(let i=0;i<articles.length;i++) {
          if(String(articles[i].id)!=="23")assert.deepEqual(articles[i],before[i]);
          else for(const key of Object.keys(before[i]).filter(k=>!["content","image"].includes(k)))assert.deepEqual(articles[i][key],before[i][key]);
        }
        await candidate(remote,Buffer.from(JSON.stringify(articles,null,2)),old);
        // candidate() captures again: a concurrent admin save must never become an accepted baseline.
        assert.equal(manifest.at(-1).expected,sha(old),"Article changed during preparation.");
      }
      console.log("Captured and prepared",site);
    }
    await fs.writeFile(out+"/manifest.json",JSON.stringify(manifest,null,2),{mode:0o600});
    await fs.writeFile(out+"/domains.json",JSON.stringify(domains),{mode:0o600});
    console.log("Prepared",manifest.length,"guarded targets.");
  } finally {client.close();}
}
if(require.main===module)prepare().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={patchArticle};
