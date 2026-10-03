/* Editorial pass over generated public copy, never taxonomy or hosting. */
const fs = require('node:fs/promises');
const path = require('node:path');
const OpenAI = require('../node_modules/openai').default;
const root = path.resolve(__dirname, '../..');
const file = path.join(root, 'artifacts/masterbun/src/data/category-catalog.ro.json');
const labels = {
  'Asztalos': 'Tâmplar',
  'Ács': 'Dulgher',
  'Állatsétáltató és állatszitter': 'Plimbare și îngrijire animale',
  'Babysitter és gyermekfelügyelet': 'Bonă și supravegherea copiilor',
  'Cukrász': 'Cofetar',
  'Diagnosztika': 'Diagnoză auto',
  'Belsőépítész': 'Arhitect de interior',
  'Lakberendező': 'Decorator de interior',
  'Fodrász': 'Coafor și frizer',
  'Autószalon': 'Salon de vânzări auto',
  'Festő-mázoló-tapétázó': 'Zugrav, vopsitor și tapetar',
  'Idegenvezető': 'Ghid turistic',
  'Földmérés és Geodézia': 'Topografie și geodezie',
  'Idősgondozó-ápoló': 'Îngrijire și asistență pentru vârstnici',
  'Földmunka, Gépi Tereprendezés és Alapásás': 'Terasamente, nivelare mecanizată și săpături pentru fundații',
  'Informatikus és webfejlesztő': 'Informatician și dezvoltator web',
  'Közösségi média kezelő': 'Administrare rețele sociale',
  'Nyílászáró és Árnyékolástechnika': 'Ferestre, uși și sisteme de umbrire',
  'Üveges és Üvegtechnika': 'Geamgerie și prelucrarea sticlei',
  'Műgyantapadló-készítő és ipari padló specialista': 'Pardoseli din rășină și pardoseli industriale',
  'Konyhabútor és étkező bútorork': 'Mobilier de bucătărie și sufragerie',
  'Beépített szekrények és gardróbok': 'Dulapuri încastrate și garderobe',
  'Nappali és hálószoba bútor': 'Mobilier pentru camera de zi și dormitor',
  'Terasz, autóbeálló és előtető': 'Terasă, adăpost auto și copertină',
  'Anyagkiválasztás és konszignáció': 'Selecția materialelor și centralizatorul de produse',
  'Előregyártott betonelemek és transzporterek': 'Elemente prefabricate din beton și transportul acestora',
  'Veszélyes fakivágás, gallyazás és alpintechnikai favágás': 'Tăierea arborilor periculoși, curățarea crengilor și lucrări arboricole la înălțime',
  'Garázs és műhely műgyantázás': 'Pardoseli din rășină pentru garaje și ateliere',
  'Kútgépészet, szivattyúk és esővízgyűjtő rendszerek rákötése': 'Instalații pentru puțuri, pompe și racordarea sistemelor de colectare a apei pluviale',
  'SOS ablaküvegezés és hőszigetelő (Thermo) üvegcsere': 'Montaj de urgență al geamurilor și înlocuire de geam termoizolant',
  'Kirakatüvegezés és nagyméretű portálüvegek cseréje (B2B)': 'Montaj de geamuri pentru vitrine și înlocuire de panouri mari din sticlă (B2B)',
  'Egyedi üvegmegmunkálás (Konyhai üveghátfalak, bútorüvegek)': 'Prelucrare de sticlă la comandă pentru panouri de bucătărie și mobilier',
  'Elektroszmog mérés és árnyékolás': 'Măsurarea câmpurilor electromagnetice și ecranare electromagnetică',
};
async function run() {
  const catalog = JSON.parse(await fs.readFile(file, 'utf8'));
  const source = JSON.parse(await fs.readFile(path.join(root, 'artifacts/masterbun/review/source.hu.json'), 'utf8')).records;
  const byKey = new Map(source.map(r => [`${r.kind}:${r.id}`, r]));
  const records = [...catalog.parents.map(r => ({ ...r, kind: 'parent' })), ...catalog.children.map(r => ({ ...r, kind: 'child' }))];
  for (const r of records) if (labels[r.sourceName]) r.name = labels[r.sourceName];
  const selected = records.filter(r => r.kind === 'child' || ['918', '998', '902'].includes(r.id) || /bebeluș|diagostic/i.test(r.shortDescription + r.description));
  const batches = [];
  for (let i = 0; i < selected.length; i += 10) batches.push(selected.slice(i, i + 10));
  const client = new OpenAI({ apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY, baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL });
  let cursor = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (cursor < batches.length) {
      const batch = batches[cursor++];
      const expected = new Set(batch.map(r => `${r.kind}:${r.id}`));
      let accepted;
      for (let attempt = 0; attempt < 3; attempt++) {
        const response = await client.chat.completions.create({
          model: 'gpt-5.4-mini', reasoning_effort: 'none', max_completion_tokens: 12000, response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: 'Write NEUTRAL, factual Romanian catalogue descriptions of these professions for an UNLAUNCHED Romanian site. Return ONLY JSON {records:[{kind,id,shortDescription,description}]}. Preserve every kind/id exactly. Names are already selected; DO NOT return or change labels. Use the Hungarian original only to preserve the technical scope, concrete examples, tasks and materials. Correct mistranslations in the existing Romanian. Each full description should be 4–6 substantive sentences, 300–1200 characters; a distinct concise summary. NO rhetorical questions, no direct address, no our/we/site/available-providers claims, no contact or purchase invitations, no quality or safety superlatives, no performance promises. NEVER state Romanian legal obligations or legal validity by translating Hungarian regulations: describe inspections/documentation as possible scope and say applicable local requirements must be checked separately. No certified providers, obligatory pressure tests, legally accepted reports, guarantees, exact prices, premium/superior/maximum/without-error claims. Avoid source Hungarian acronyms. No Hungary/source-platform mentions. IMPORTANT: "Am reunit aici", "sunt reunite", "aici se poate găsi", "sunt disponibile servicii" are FORBIDDEN. Write encyclopedic scope: "Categoria cuprinde...", not marketplace advertising. Romanian diacritics, plain text, no HTML or emojis.\n' + JSON.stringify(batch.map(r => ({ kind: r.kind, id: r.id, romanianProfessionLabel: r.name, originalHungarian: byKey.get(`${r.kind}:${r.id}`).description, existingRomanian: r.description }))) }]
        });
        const output = JSON.parse(response.choices[0].message.content).records;
        if (response.choices[0].finish_reason !== 'stop' || !Array.isArray(output) || output.length !== batch.length) continue;
        const seen = new Set();
        if (output.some(r => {
          const key = `${r.kind}:${r.id}`;
          const bad = !expected.has(key) || seen.has(key) || typeof r.description !== 'string' || r.description.length < 200 || typeof r.shortDescription !== 'string' || !r.shortDescription.trim() || /[<>őűŐŰ]|am reunit aici|sunt reunite|aici se poate găsi|sunt disponibile servicii|siguranță maximă|calitate superioară|obligator|acceptat.{0,20}juridic/i.test(r.description + r.shortDescription);
          seen.add(key); return bad;
        })) continue;
        accepted = new Map(output.map(r => [`${r.kind}:${r.id}`, r]));
        break;
      }
      if (!accepted) throw Error('Editorial validation failed; catalogue was not overwritten');
      for (const r of batch) Object.assign(r, { shortDescription: accepted.get(`${r.kind}:${r.id}`).shortDescription, description: accepted.get(`${r.kind}:${r.id}`).description });
      console.log(`Neutral Romanian editorial batch complete (${batch.length} entries)`);
    }
  }));
  catalog.parents = records.filter(r => r.kind === 'parent').map(({ kind, ...r }) => r);
  catalog.children = records.filter(r => r.kind === 'child').map(({ kind, ...r }) => r);
  await fs.writeFile(file, JSON.stringify(catalog, null, 2));
  const mappingFile = path.join(root, 'artifacts/masterbun/review/category-mapping.hu-ro.json');
  const mapping = JSON.parse(await fs.readFile(mappingFile, 'utf8'));
  const updated = new Map(records.map(r => [`${r.kind}:${r.id}`, r]));
  for (const r of mapping) {
    const copy = updated.get(`${r.kind}:${r.id}`);
    r.romanian = { name: copy.name, shortDescription: copy.shortDescription, description: copy.description };
  }
  await fs.writeFile(mappingFile, JSON.stringify(mapping, null, 2));
  console.log('Editorial copy complete; all source identities and relationships unchanged');
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });