// Offline editorial generation ONLY. Does not write production or start the article scheduler.
import OpenAI from '../node_modules/openai/index.mjs';
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
export const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const approved = JSON.parse(await readFile(path.join(dir, 'approved.json'), 'utf8'));
const nodes = [
  ...Object.entries(approved.groups).flatMap(([group, names]) => names.map(name => ({ key: `category:${slugify(name)}`, name, slug: slugify(name), group, kind: 'category' }))),
  ...Object.entries(approved.children).flatMap(([parentSlug, names]) => names.map(name => ({ key: `child:${parentSlug}:${slugify(name)}`, name, slug: slugify(name), parentSlug, kind: 'child' })))
];
if (nodes.length !== 121 || new Set(nodes.map(n => n.key)).size !== nodes.length) throw Error('Approved list changed or duplicates');
const locales = {
  hu: 'Hungarian, Hungary', de: 'German, Germany', at: 'German, Austria', nl: 'Dutch, Netherlands',
  pl: 'Polish, Poland', ro: 'Romanian, Romania', it: 'Italian, Italy',
  si: 'Slovenian, Slovenia', hr: 'Croatian, Croatia', ba: 'Bosnian, Bosnia and Herzegovina',
  rsLat: 'Serbian Latin, Serbia', rsCyr: 'Serbian Cyrillic, Serbia',
  me: 'Montenegrin Latin, Montenegro', mk: 'Macedonian Cyrillic, North Macedonia'
};
const fingerprint = createHash('sha256').update(JSON.stringify(nodes)).digest('hex');
const cache = path.join(dir, 'generated');
await mkdir(cache, { recursive: true });
const client = new OpenAI({ apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL, timeout: 180000, maxRetries: 2 });
const fields = ['name', 'shortDescription', 'description', 'metaTitle', 'metaDescription', 'keywords', 'slug'];
let queue = Object.entries(locales);
async function localeWorker() {
  while (queue.length) {
    const [locale, language] = queue.shift();
    const outputFile = path.join(cache, `${locale}.json`);
    let saved = {};
    try { const p = JSON.parse(await readFile(outputFile, 'utf8')); if (p.fingerprint === fingerprint) saved = p.nodes; } catch {}
    for (let offset = 0; offset < nodes.length; offset += 10) {
      const batch = nodes.slice(offset, offset + 10).filter(n => !saved[n.key]);
      if (!batch.length) continue;
      let completed = false;
      for (let attempt = 0; attempt < 3 && !completed; attempt++) {
        const response = await client.chat.completions.create({
          model: 'gpt-5.4-mini', reasoning_effort: 'none', max_completion_tokens: 12000,
          response_format: { type: 'json_object' },
          messages: [{ role: 'system', content: `Write native ${language} trade catalogue SEO. Return JSON object keyed EXACTLY by each supplied key; each value has fields ${fields.join(', ')} (all strings). Name: professional native label matching the source scope. Preserve the literal source name for hu, including unusual wording; do not silently reinterpret 'sanyaszoba'. Else translate uncertain 'sanyaszoba' literally rather than guessing a bedroom. Pralnia means laundry; jastrych wylewka means floor screed; laweta vehicle recovery. Short description 15-30 words. Description 70-110 words in two paragraphs, category-specific practical scope and what to agree before work. Meta title max 65 characters, meta description 120-160 characters. Keywords 4-7 natural local long-tail terms comma-separated, no stuffing. Slug lowercase ASCII hyphenated, transliterate Cyrillic. Do not invent prices, availability, registered professionals, qualifications, permit rules, ratings or guarantees. No HTML. No Hungarian or Polish fragments except hu literal names. No change to source keys or category scope.` },
            { role: 'user', content: JSON.stringify(batch) }]
        });
        if (response.choices[0]?.finish_reason !== 'stop') throw Error(`${locale} incomplete output`);
        const parsed = JSON.parse(response.choices[0].message.content);
        const good = Object.keys(parsed).length === batch.length && batch.every(n =>
          parsed[n.key] && fields.every(f => typeof parsed[n.key][f] === 'string' && parsed[n.key][f].trim())
          && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(parsed[n.key].slug)
          && parsed[n.key].description.length >= 240 && parsed[n.key].metaTitle.length <= 75);
        if (!good) { console.log(`${locale} batch ${offset} validation retry`); continue; }
        for (const n of batch) saved[n.key] = parsed[n.key];
        await writeFile(`${outputFile}.tmp`, JSON.stringify({ fingerprint, nodes: saved }, null, 2));
        await rename(`${outputFile}.tmp`, outputFile);
        completed = true;
        console.log(`${locale}: ${Object.keys(saved).length}/${nodes.length}`);
      }
      if (!completed) throw Error(`${locale}: incomplete validated batch ${offset}`);
    }
  }
}
await Promise.all(Array.from({ length: 4 }, localeWorker));
const translations = {};
for (const locale of Object.keys(locales)) {
  const content = JSON.parse(await readFile(path.join(cache, `${locale}.json`), 'utf8'));
  if (content.fingerprint !== fingerprint || nodes.some(n => !content.nodes[n.key])) throw Error(`Missing ${locale}`);
  translations[locale] = content.nodes;
}
await writeFile(path.join(dir, 'payload.json'), JSON.stringify({
  version: 1, fingerprint, nodes, aliases: approved.existingAliases, translations
}, null, 2));
console.log(`COMPLETE: ${nodes.length} exact approved entries, ${Object.keys(translations).length} locales`);
