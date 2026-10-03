/* Offline Polish adaptation of the same prelaunch catalogue. No live writes. */
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const OpenAI = require('../node_modules/openai').default;
const root = path.resolve(__dirname, '../..');
const destination = path.join(root, 'artifacts/dobrymistrz');
const checkpoint = '/tmp/dobrymistrz-pl-translation-checkpoint.json';
const labels = {
  'Kutyanapközi': 'Dzienna opieka nad psami',
  'Melegburkolás (Laminált padló, Vinyl és LVT)': 'Układanie paneli laminowanych oraz podłóg winylowych i LVT',
  'Pincér és felszolgáló': 'Kelner i obsługa kelnerska',
  'Gondozó és ápoló': 'Opiekun i pielęgniarz',
  'Parkettázás és melegburkolás': 'Układanie parkietu, paneli i podłóg winylowych',
  'Betonszerkezet javítás, injektálás és torkret': 'Naprawa konstrukcji betonowych, iniekcja i torkretowanie',
  'Ablakpárkány és falfedés készítése': 'Wykonywanie i montaż parapetów oraz nakryw murów',
  'Fa és prémium alumínium nyílászárók gyártása, szerelése': 'Produkcja i montaż drewnianej oraz aluminiowej stolarki otworowej',
  'Üvegkorlátok, üveg előtetők és járható üvegek kivitelezése': 'Montaż balustrad, zadaszeń i podłóg ze szkła',
  'Háztartási gép bekötés és garanciális pecsételés (Mosógép, mosogatógép)': 'Podłączanie urządzeń AGD i potwierdzenie montażu w karcie gwarancyjnej',
  'Szigetelő (hő-, hang- és vízszigetelés)': 'Wykonawca izolacji termicznych, akustycznych i przeciwwodnych',
  'Asztalos': 'Stolarz', 'Ács': 'Cieśla', 'Cukrász': 'Cukiernik',
  'Diagnosztika': 'Diagnostyka samochodowa',
  'Belsőépítész': 'Architekt wnętrz', 'Lakberendező': 'Dekorator wnętrz',
  'Babysitter és gyermekfelügyelet': 'Niania i opieka nad dziećmi',
  'Állatsétáltató és állatszitter': 'Wyprowadzanie i opieka nad zwierzętami',
  'Fodrász': 'Fryzjer', 'Idegenvezető': 'Przewodnik turystyczny',
  'Bejárónő és házvezetőnő': 'Pomoc domowa i prowadzenie domu',
  'Közösségi média kezelő': 'Obsługa mediów społecznościowych',
  'Földmérés és Geodézia': 'Geodezja i pomiary terenowe',
  'Üveges és Üvegtechnika': 'Szklarstwo i obróbka szkła',
  'Anyagkiválasztás és konszignáció': 'Dobór materiałów i zestawienie produktów',
  'Gázhálózat tervezés, engedélyeztetés és MEO (MEOH)': 'Projektowanie sieci gazowych, uzgodnienia i odbiór techniczny',
  'Elektroszmog mérés és árnyékolás': 'Pomiary pól elektromagnetycznych i ekranowanie',
  'SOS ablaküvegezés és hőszigetelő (Thermo) üvegcsere': 'Awaryjne szklenie okien i wymiana szyb zespolonych',
  'Kirakatüvegezés és nagyméretű portálüvegek cseréje (B2B)': 'Szklenie witryn i wymiana wielkoformatowych szyb (B2B)',
  'Veszélyes fakivágás, gallyazás és alpintechnikai favágás': 'Wycinka niebezpiecznych drzew, przycinanie gałęzi i prace arborystyczne na wysokości',
};
async function run() {
  const catalog = JSON.parse(await fs.readFile(path.join(root, 'artifacts/masterbun/src/data/category-catalog.ro.json'), 'utf8'));
  const original = await fs.readFile(path.join(root, 'artifacts/masterbun/review/source.hu.json'), 'utf8');
  const source = JSON.parse(original);
  const originals = new Map(source.records.map(r => [`${r.kind}:${r.id}`, r]));
  const records = [...catalog.parents.map(r => ({ ...r, kind: 'parent' })), ...catalog.children.map(r => ({ ...r, kind: 'child' }))];
  if (records.length !== source.records.length || records.some(r => !originals.has(`${r.kind}:${r.id}`))) throw Error('Catalogue source identities differ');
  const fingerprint = crypto.createHash('sha256').update(original + JSON.stringify(records) + JSON.stringify(labels)).digest('hex');
  const translated = new Map();
  try {
    const saved = JSON.parse(await fs.readFile(checkpoint, 'utf8'));
    if (saved.fingerprint === fingerprint) for (const [key, value] of saved.entries) translated.set(key, value);
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
  await fs.mkdir(path.join(destination, 'review'), { recursive: true });
  await fs.mkdir(path.join(destination, 'src/data'), { recursive: true });
  await fs.writeFile(path.join(destination, 'review/source.hu.json'), original);
  const pending = records.filter(r => !translated.has(`${r.kind}:${r.id}`));
  const batches = [];
  for (let i = 0; i < pending.length; i += 10) batches.push(pending.slice(i, i + 10));
  let cursor = 0, queue = Promise.resolve();
  const client = new OpenAI({ apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY, baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL });
  const outcomes = await Promise.allSettled(Array.from({ length: 4 }, async () => {
    while (cursor < batches.length) {
      const batch = batches[cursor++];
      let accepted, guidance = '';
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const response = await client.chat.completions.create({
            model: 'gpt-5.4-mini', reasoning_effort: 'none', max_completion_tokens: 14000,
            response_format: { type: 'json_object' },
            messages: [{ role: 'system', content: 'You are a professional Polish technical editorial translator. Create a Polish version of an existing Romanian COMING-SOON trades catalogue. Return only JSON {records:[{kind,id,polishLabel,shortDescription,description}]}, exactly one record per input kind/id. polishLabel means the PROFESSION/SERVICE, never a personal name. IDs overlap across kind namespaces. Preserve every technical activity, material, distinction and example in the neutral Romanian text, using original Hungarian labels and parent context for disambiguation. Do not merge/split/add/reclassify professions. All public text must be idiomatic POLISH with Polish diacritics, not Romanian, Hungarian or English. Standard trade acronyms are fine. Labels must be normal professional display wording, not hyphenated URL slugs. Use supplied requiredPolishLabel verbatim when present. Profession names in descriptions must agree with labels. Do not invent law, licenses, legally valid reports, mandatory Polish requirements, provider qualifications, price guarantees, active listings or already-available site services. No our/we/marketplace claims, invitations, rhetorical questions, maximal/premium safety/quality claims. No Romania, Hungary, source-site, foreign currency or source-country administrative acronyms. Informational, factual scope only; this Polish site is NOT launched. For procedural/regulatory content explain applicable local requirements must be checked separately, never convert Hungarian rules into Polish facts. Plain text only, no HTML or emojis. Preserve substantive detail; do not reduce full paragraphs to summaries. Distinguish stolarz/cieśla, architekt/dekorator wnętrz, szyby/ceramika, elementy betonowe/transport. ' },
              { role: 'user', content: guidance + '\n' + JSON.stringify(batch.map(r => ({ kind: r.kind, id: r.id, hungarianProfessionLabel: r.sourceName, hungarianParentContext: originals.get(`${r.kind}:${r.id}`).parentName, requiredPolishLabel: labels[r.sourceName], romanianProfessionLabel: r.name, neutralRomanianSummary: r.shortDescription, neutralRomanianDescription: r.description }))) }],
          });
          if (response.choices[0]?.finish_reason !== 'stop') throw Error('Incomplete output');
          const output = JSON.parse(response.choices[0].message.content).records;
          if (!Array.isArray(output) || output.length !== batch.length) throw Error('Count mismatch');
          const expected = new Map(batch.map(r => [`${r.kind}:${r.id}`, r])), seen = new Set();
          accepted = new Map();
          for (const r of output) {
            const key = `${r.kind}:${r.id}`, sourceRecord = expected.get(key);
            if (!sourceRecord || seen.has(key)) throw Error('Foreign or duplicate identity');
            for (const field of ['polishLabel','shortDescription','description']) {
              if (typeof r[field] !== 'string' || !r[field].trim() || /[<>őűŐŰăâîșțĂÂÎȘȚ]|România|Români|Szakmester|Masterbun/i.test(r[field])) throw Error(`Invalid Polish ${key}/${field}`);
            }
            if (r.description.length < 160) throw Error('Missing substantive description');
            if (labels[sourceRecord.sourceName] && r.polishLabel !== labels[sourceRecord.sourceName]) throw Error('Required Polish label changed');
            seen.add(key);
            accepted.set(key, { name: r.polishLabel.trim(), shortDescription: r.shortDescription.trim(), description: r.description.trim() });
          }
          break;
        } catch (error) {
          if (attempt === 2) throw error;
          accepted = null; guidance = `Correct previous full-batch validation failure: ${error.message}.`;
          console.log('Retrying Polish batch after validation');
        }
      }
      for (const [key, copy] of accepted) translated.set(key, copy);
      queue = queue.then(async () => {
        await fs.writeFile(checkpoint + '.tmp', JSON.stringify({ fingerprint, entries: [...translated] }));
        await fs.rename(checkpoint + '.tmp', checkpoint);
      });
      await queue;
      console.log(`Polish translation: ${translated.size}/${records.length}`);
    }
  }));
  const failure = outcomes.find(r => r.status === 'rejected');
  if (failure) throw failure.reason;
  const output = {
    meta: { ...catalog.meta, translationBaseFingerprint: fingerprint, status: 'Polish wording prepared for owner review; prelaunch only' },
    groups: [{ id: 'haz', name: 'Dom i mieszkanie' }, { id: 'auto', name: 'Motoryzacja i transport' }, { id: 'egyeb', name: 'Pozostałe usługi' }],
    parents: [], children: [],
  };
  for (const { kind, ...r } of records) {
    const copy = translated.get(`${kind}:${r.id}`);
    if (!copy) throw Error('Missing translation');
    output[kind === 'parent' ? 'parents' : 'children'].push({ ...r, ...copy });
  }
  await fs.writeFile(path.join(destination, 'src/data/category-catalog.pl.json'), JSON.stringify(output, null, 2));
  console.log(`Complete Polish catalogue: ${output.parents.length} + ${output.children.length}; structure unchanged`);
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });