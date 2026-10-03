/* Offline translation of the current HU catalogue; never writes to a live website. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const OpenAI = require("../node_modules/openai").default;
const ROOT = path.resolve(__dirname, "../..");
const OUTPUT = path.join(ROOT, "artifacts/masterbun/src/data/category-catalog.ro.json");
const REVIEW = path.join(ROOT, "artifacts/masterbun/review");
const CHECKPOINT = "/tmp/masterbun-ro-translation-checkpoint.json";
const SOURCE = "https://www.szakmester.hu";
const groups = [{ id: "haz", name: "Casă și locuință" }, { id: "auto", name: "Auto și transport" }, { id: "egyeb", name: "Alte servicii" }];

async function json(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(35000), cache: "no-store" });
  if (!response.ok) throw Error(`Source request failed: ${response.status} ${url}`);
  return response.json();
}

async function concurrent(items, count, fn) {
  let cursor = 0;
  const outcomes = await Promise.allSettled(Array.from({ length: count }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      await fn(items[index], index);
    }
  }));
  const failure = outcomes.find(result => result.status === "rejected");
  if (failure) throw failure.reason;
}

async function run() {
  await fs.mkdir(REVIEW, { recursive: true });
  await fs.mkdir(path.dirname(OUTPUT), { recursive: true });
  const [rawParents, pages] = await Promise.all([json(`${SOURCE}/data/categories.json`), json(`${SOURCE}/php/category-pages.php`)]);
  if (!Array.isArray(rawParents) || !Array.isArray(pages)) throw Error("Invalid live catalogue shape");
  const parents = rawParents.filter(p => p.isActive !== false).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id);
  if (new Set(parents.map(p => String(p.id))).size !== parents.length || parents.some(p => !groups.some(g => g.id === p.group))) throw Error("Invalid category identities/groups");
  const pageMap = new Map(pages.map(p => [p.slug, p]));
  const sourceRecords = parents.map(p => {
    const page = pageMap.get(p.slug);
    if (!page?.description || !page.shortDescription) throw Error(`Missing live description: ${p.slug}`);
    return { kind: "parent", id: String(p.id), groupId: p.group, sortOrder: p.sortOrder ?? 0, sourceSlug: p.slug, sourceName: p.name, shortDescription: page.shortDescription, description: page.description };
  });
  const byParent = new Map();
  await concurrent(parents, 8, async p => {
    const children = await json(`${SOURCE}/php/subcategories.php?parent=${encodeURIComponent(p.slug)}`);
    if (!Array.isArray(children)) throw Error(`Invalid child response: ${p.slug}`);
    byParent.set(String(p.id), children.filter(c => c.isActive !== false).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id).map(c => {
      if (!c.name || !c.slug || !c.description || !c.shortDescription || c.parentSlug !== p.slug) throw Error(`Incomplete or foreign subcategory: ${p.slug}/${c.slug}`);
      return { kind: "child", id: String(c.id), parentId: String(p.id), groupId: p.group, sortOrder: c.sortOrder ?? 0, sourceSlug: c.slug, sourceName: c.name, parentName: p.name, shortDescription: c.shortDescription, description: c.description };
    }));
  });
  for (const p of parents) sourceRecords.push(...byParent.get(String(p.id)));
  const keys = sourceRecords.map(r => `${r.kind}:${r.id}`);
  if (new Set(keys).size !== keys.length) throw Error("Duplicate source identity within a namespace");
  const fingerprint = crypto.createHash("sha256").update(JSON.stringify(sourceRecords)).digest("hex");
  const capturedAt = new Date().toISOString();
  await fs.writeFile(path.join(REVIEW, "source.hu.json"), JSON.stringify({ sourceUrl: SOURCE, capturedAt, fingerprint, records: sourceRecords }, null, 2));
  console.log(`Live source: ${parents.length} categories, ${sourceRecords.length - parents.length} subcategories`);
  const translated = new Map();
  try {
    const saved = JSON.parse(await fs.readFile(CHECKPOINT, "utf8"));
    if (saved.fingerprint === fingerprint) for (const [key, value] of saved.entries) translated.set(key, value);
  } catch (error) { if (error.code !== "ENOENT") throw error; }
  const client = new OpenAI({ apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY, baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL });
  const pending = sourceRecords.filter(r => !translated.has(`${r.kind}:${r.id}`));
  const batches = [];
  for (let index = 0; index < pending.length; index += 6) batches.push(pending.slice(index, index + 6));
  let checkpointQueue = Promise.resolve();
  await concurrent(batches, 3, async batch => {
    let validated;
    let guidance = "";
    for (let attempt = 0; attempt < 3; attempt++) {
    try {
    const result = await client.chat.completions.create({
      model: "gpt-5.4-mini", reasoning_effort: "none", max_completion_tokens: 12000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "You are an expert Romanian editorial translator of trades and services. Translate EVERY supplied Hungarian parent/child record into natural Romanian with Romanian diacritics. Preserve its precise professional meaning, activities, materials, distinctions and scope; NEVER merge, split, omit, regroup or add professions. Return JSON {records:[{kind,id,romanianLabel,shortDescription,description}]}, exactly one record per supplied (kind,id); IDs in parent and child namespaces may overlap. All public text must be Romanian, not Hungarian or English (ordinary international abbreviations and trademarks are fine). Write a faithful substantive plain-text description retaining ALL source-specific service information, with a concise separate summary. This is ONLY a Romanian COMING-SOON catalogue, NOT an active marketplace. Remove source marketing claims about Szakmester.hu, active profiles/listings, checked or best providers, guarantees, guaranteed fixed prices, public contact channels, ratings, booking or already-operating services. Replace such claims with neutral explanation of the profession, not invented facts about MasterBun. Do not invent prices, qualification rules, company/operator data or launch dates. Do not introduce extra services. No HTML, no emojis. Do not include the Hungarian label or marketing text in the output. Translate ambiguous labels using parent context, not a different trade." },
        { role: "user", content: "romanianLabel is a PROFESSION, NOT a personal name, and must contain ONLY the Romanian translation. For example Kéményseprő means Coșar. Never retain Hungarian labels, even in parentheses. Use standard Romanian letters ș, ț, ă, â, î, not Hungarian ő or ű. Omit source-country references, Hungarian currency and claims that providers or guarantees already exist. " + guidance + "\n" + JSON.stringify(batch.map(r => ({ kind: r.kind, id: r.id, hungarianLabel: r.sourceName, parentContext: r.parentName, hungarianSummary: r.shortDescription, hungarianDescription: r.description }))) }
      ]
    });
    if (result.choices[0]?.finish_reason !== "stop") throw Error("Incomplete translation output");
    const records = JSON.parse(result.choices[0].message.content).records;
    const expected = new Set(batch.map(r => `${r.kind}:${r.id}`));
    if (!Array.isArray(records) || records.length !== batch.length) throw Error("Translation count mismatch");
    const seen = new Set();
    const batchTranslations = new Map();
    for (const r of records) {
      r.name = r.romanianLabel;
      const key = `${r.kind}:${r.id}`;
      if (!expected.has(key) || seen.has(key)) throw Error("Missing, duplicate or foreign translated identity");
      for (const field of ["name", "shortDescription", "description"]) if (typeof r[field] !== "string" || !r[field].trim() || /[<>őűŐŰ]/.test(r[field])) throw Error(`Invalid Romanian field ${key}/${field}: ${JSON.stringify(r[field])?.slice(0,100)}`);
      if (r.description.length < 120) throw Error(`Insufficient description: ${key}`);
      seen.add(key);
      batchTranslations.set(key, { name: r.name.trim(), shortDescription: r.shortDescription.trim(), description: r.description.trim() });
    }
    validated = batchTranslations;
    break;
    } catch (error) {
      if (attempt === 2) throw error;
      guidance = `Correct the complete batch. Previous validation failed: ${error.message}.`;
      console.log("Retrying a complete Romanian batch after validation.");
    }
    }
    for (const [key, value] of validated) translated.set(key, value);
    checkpointQueue = checkpointQueue.then(async () => {
      await fs.writeFile(`${CHECKPOINT}.tmp`, JSON.stringify({ fingerprint, entries: [...translated] }));
      await fs.rename(`${CHECKPOINT}.tmp`, CHECKPOINT);
    });
    await checkpointQueue;
    console.log(`Translated ${translated.size}/${sourceRecords.length}`);
  });
  const output = { meta: { sourceUrl: SOURCE, capturedAt, fingerprint, status: "Romanian wording prepared for owner review; prelaunch only" }, groups, parents: [], children: [] };
  for (const r of sourceRecords) {
    const copy = translated.get(`${r.kind}:${r.id}`);
    if (!copy) throw Error(`Missing translation ${r.kind}:${r.id}`);
    const record = { id: r.id, ...(r.kind === "parent" ? { groupId: r.groupId } : { parentId: r.parentId }), sortOrder: r.sortOrder, sourceSlug: r.sourceSlug, sourceName: r.sourceName, ...copy };
    output[r.kind === "parent" ? "parents" : "children"].push(record);
  }
  await fs.writeFile(OUTPUT, JSON.stringify(output, null, 2));
  await fs.writeFile(path.join(REVIEW, "category-mapping.hu-ro.json"), JSON.stringify(sourceRecords.map(r => ({ ...r, romanian: translated.get(`${r.kind}:${r.id}`) })), null, 2));
  console.log(`Complete Romanian catalogue written: ${output.parents.length} + ${output.children.length}`);
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });