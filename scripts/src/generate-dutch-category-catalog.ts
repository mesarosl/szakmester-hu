import OpenAI from "openai";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SITE = "https://www.szakmester.hu";
const OUT = path.join(ROOT, "artifacts/werkbijons/src/data/category-catalog.nl.json");
const REVIEW = path.join(ROOT, "docs/nederlandse-categorieen-volledig.md");
const CHECKPOINT = "/tmp/werkbijons-category-nl-translation-checkpoint.json";
const BATCH_SIZE = 6;
const GROUP_NAMES: Record<string, string> = {
  haz: "Huis en wonen",
  auto: "Auto en vervoer",
  egyeb: "Overige vakgebieden",
};
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

type Category = {
  id: number;
  name: string;
  slug: string;
  group: string;
  isActive: boolean;
  sortOrder: number;
  aliases?: string[];
};

type Subcategory = {
  id: number;
  parentSlug: string;
  name: string;
  slug: string;
  sortOrder?: number;
  shortDescription: string;
  description: string;
};

type SourceCopy = {
  id: string;
  sourceSlug: string;
  sourceName: string;
  kind: "parent" | "child";
  parentId?: string;
  groupId: string;
  sortOrder?: number;
  sourceAliases: string[];
  parentLabelContext?: string;
  short: string;
  long: string;
  localName?: string;
  reviewName?: boolean;
  routeAliases?: string[];
  reviewFeedback?: string;
};

type DutchCopy = {
  name?: string;
  shortDescription: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
};

type CategoryCheckpoint = {
  version: "nl-category-v2";
  fingerprint: string;
  completed: Record<string, DutchCopy>;
  revised: string[];
};

function sourceKey(row: Pick<SourceCopy, "kind" | "id">): string {
  return `${row.kind}:${row.id}`;
}

type DraftName = {
  sourceSlug: string;
  parentSlug?: string;
  nlName: string;
  needsReview: boolean;
};

type DutchParent = {
  id: string;
  sourceSlug: string;
  sourceName: string;
  name: string;
  urlSlug: string;
  groupId: string;
  sortOrder: number;
  sourceAliases: string[];
  routeAliases: string[];
  shortDescription: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
};

type DutchChild = {
  id: string;
  parentId: string;
  sortOrder: number;
  sourceSlug: string;
  sourceName: string;
  name: string;
  urlSlug: string;
  routeAliases: string[];
  shortDescription: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`The configured AI integration is missing ${name}.`);
  return value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`GET ${url} failed: HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

async function saveAtomic(file: string, value: unknown) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(tmp, file);
}

function validateSourceParents(value: unknown): Category[] {
  if (!Array.isArray(value)) throw new Error("Live category endpoint is not an array.");
  const rows = value as Category[];
  const active = rows.filter((row) => row.isActive);
  if (active.length !== 139 || active.some((row) =>
    !Number.isInteger(row.id) || !row.name?.trim() || !row.slug?.trim() ||
    !["haz", "auto", "egyeb"].includes(row.group)
  )) {
    throw new Error(`Expected 139 valid live active parents; got ${active.length}.`);
  }
  if (new Set(active.map((row) => row.id)).size !== active.length ||
      new Set(active.map((row) => row.slug)).size !== active.length) {
    throw new Error("Live parents contain duplicate IDs or slugs.");
  }
  return active.sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
}

async function fetchSource() {
  const rawParents = await getJson<unknown>(`${SITE}/data/categories.json`);
  const parents = validateSourceParents(rawParents);
  const pages = await getJson<Array<Record<string, unknown>>>(`${SITE}/php/category-pages.php`);
  const pagesBySlug = new Map(pages.map((page) => [String(page.slug ?? ""), page]));
  const parentAliases = new Map<string, Category>();
  for (const row of parents) {
    parentAliases.set(row.slug, row);
    for (const alias of row.aliases ?? []) {
      if (parentAliases.has(alias) && parentAliases.get(alias)?.id !== row.id) {
        throw new Error(`Ambiguous live parent alias: ${alias}`);
      }
      parentAliases.set(alias, row);
    }
  }

  const copies: SourceCopy[] = [];
  for (const row of parents) {
    const page = pagesBySlug.get(row.slug);
    if (!page || typeof page.shortDescription !== "string" ||
        typeof page.description !== "string" || !page.shortDescription.trim() ||
        !page.description.trim()) {
      throw new Error(`Live parent description is missing for ${row.id}/${row.slug}.`);
    }
    copies.push({
      id: String(row.id),
      sourceSlug: row.slug,
      sourceName: row.name,
      kind: "parent",
      groupId: row.group,
      sortOrder: row.sortOrder,
      sourceAliases: row.aliases ?? [],
      short: page.shortDescription,
      long: page.description,
    });
  }
  if (pages.length !== parents.length) {
    throw new Error(`Parent page count ${pages.length} does not match the live catalogue.`);
  }

  const childrenByParent = new Map<number, Subcategory[]>();
  for (const parent of parents) {
    const endpoint = `${SITE}/php/subcategories.php?parent=${encodeURIComponent(parent.slug)}`;
    const response = await fetch(endpoint, { cache: "no-store" });
    if (!response.ok) throw new Error(`GET ${endpoint} failed: HTTP ${response.status}`);
    const children = await response.json() as Subcategory[];
    if (!Array.isArray(children)) throw new Error(`Invalid children for ${parent.slug}.`);
    childrenByParent.set(parent.id, children);
    for (const child of children) {
      if (child.parentSlug !== parent.slug || !Number.isInteger(child.id) ||
          !child.slug || !child.name || !child.shortDescription?.trim() ||
          !child.description?.trim()) {
        throw new Error(`Incomplete live child under parent ${parent.id}: ${child.id ?? "?"}.`);
      }
      copies.push({
        id: String(child.id),
        sourceSlug: child.slug,
        sourceName: child.name,
        kind: "child",
        parentId: String(parent.id),
        groupId: parent.group,
        sortOrder: child.sortOrder ?? children.indexOf(child),
        sourceAliases: [],
        short: child.shortDescription,
        long: child.description,
      });
    }
  }
  const childCount = [...childrenByParent.values()].reduce((n, rows) => n + rows.length, 0);
  if (childCount !== 121 ||
      new Set(copies.filter((r) => r.kind === "child").map((r) => r.id)).size !== childCount) {
    throw new Error(`Expected 121 unique live child descriptions; received ${childCount}.`);
  }
  const legacyFingerprint = createHash("sha256")
    .update(JSON.stringify({
      parents: parents.map((r) => [r.id, r.slug, r.name]),
      copies: copies.map((r) => [r.kind, r.id, r.parentId, r.short, r.long]),
    }))
    .digest("hex");
  const fingerprint = createHash("sha256")
    .update(JSON.stringify({
      parents: parents.map((r) => [r.id, r.slug, r.name, r.group, r.sortOrder, r.aliases ?? []]),
      copies: copies.map((r) => [r.kind, r.id, r.parentId, r.short, r.long]),
    }))
    .digest("hex");
  return {
    parents,
    childrenByParent,
    parentAliases,
    copies,
    fingerprint,
    legacyFingerprint,
  };
}

async function loadExistingNames(parentAliases: Map<string, Category>) {
  const mainPath = path.join(ROOT, "artifacts/werkbijons/review/nl-main-categories.draft.json");
  const childPath = path.join(ROOT, "artifacts/werkbijons/review/nl-subcategories.draft.json");
  const mainDraft = await readFile(mainPath, "utf8");
  const childDraft = await readFile(childPath, "utf8");
  const main = JSON.parse(mainDraft) as DraftName[];
  const children = JSON.parse(childDraft) as DraftName[];
  const parentNames = new Map<string, DraftName>();
  for (const row of main) {
    if (parentNames.has(row.sourceSlug)) throw new Error(`Duplicate parent draft name ${row.sourceSlug}.`);
    parentNames.set(row.sourceSlug, row);
  }
  const childNames = new Map<string, DraftName>();
  for (const row of children) {
    const parent = parentAliases.get(row.parentSlug ?? "");
    if (!parent) continue;
    const key = `${parent.id}:${row.sourceSlug}`;
    if (childNames.has(key)) throw new Error(`Duplicate child draft name ${key}.`);
    childNames.set(key, row);
  }
  return { parentNames, childNames, mainDraft, childDraft };
}

function slugify(value: string): string {
  const slug = value.normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/&/g, " en ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!slug) throw new Error(`Cannot create a URL slug for ${JSON.stringify(value)}.`);
  return slug;
}

function createPrompt(rows: SourceCopy[], validationGuidance = "") {
  const input = rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    parentId: row.parentId ?? null,
    hungarianCategoryName: row.sourceName,
    localCategoryLabel: row.localName ?? null,
    fixUnreviewedLabel: Boolean(row.reviewName),
    parentLabelContext: row.kind === "child" ? row.parentLabelContext ?? null : null,
    sourceShortDescription: row.short,
    sourceFullDescription: row.long,
    targetedContentReview: row.reviewFeedback ?? null,
  }));
  return [
    "You are an expert Dutch-language editor preparing readable informational category descriptions for a home-services taxonomy in the Netherlands.",
    "Translate into natural, contemporary Netherlands Dutch. Output JSON only as {\"translations\":[{\"id\":\"...\",\"kind\":\"parent or child\",\"name\":\"...\",\"shortDescription\":\"...\",\"description\":\"...\",\"seoTitle\":\"...\",\"seoDescription\":\"...\",\"keywords\":[\"...\",\"...\",\"...\"]}]}. Exactly one item per (kind,id) pair, preserving both. Parent and child IDs are separate namespaces and may overlap; return each kind exactly. If fixUnreviewedLabel is false, copy the provided localCategoryLabel verbatim. If true or localCategoryLabel is null, choose a precise idiomatic Dutch label from the Hungarian category name and parent context; do not guess a different profession.",
    "Accurately translate the complete supplied category scope into a substantive full description of at least 250 characters, ideally 2 to 3 concise paragraphs, and a distinct concise Dutch summary. Preserve specific tasks and material types stated by the source. Do not add services absent from the source. SEO fields in natural Dutch, seoTitle 20-75 characters and seoDescription 65-200 characters, without unsupported claims.",
    "The pages are informational; provider search, registration, listings and job submissions are paused. Never suggest providers are available or verified. Do not claim guarantees, exact market prices, credentials, certification, licensing, legal requirements, discounts, provider counts, or customer outcomes. No numerical currency claims. No DIY step-by-step repair instructions. Do not mention Hungary, Budapest or the Hungarian platform. Use plain text without markdown, HTML, citations, notes or editorial explanation.",
    "No filler or fixed boilerplate repeated across entries. Do not copy an identical generic introduction/paragraph; make each entry distinctly relevant to its Hungarian category while avoiding an ungrounded technical promise.",
    "If targetedContentReview is supplied, it is a specific content correction. Recreate the complete full description from scratch at no less than 420 characters, directly carrying over the distinct source meaning, examples, and scope. Do not repeat the flagged issue, use persuasive rhetorical questions, or make unsupported quality/comparison claims.",
    "All labels and category descriptions must remain in Dutch. Use standard Netherlands Dutch (for a building site, use bouwplaats, not the Flemish werf). Keep technical claims bounded to what the source states; avoid making superlatives or guarantees sound factual.",
    validationGuidance
      ? `Correction required from the failed complete-batch validation: ${validationGuidance}. Correct all items while preserving valid IDs and existing protected labels.`
      : "",
    "Required source entries:",
    JSON.stringify(input),
  ].join("\n\n");
}

function validateTranslation(value: unknown, rows: SourceCopy[]) {
  if (!isRecord(value) || !Array.isArray(value.translations) ||
      value.translations.length !== rows.length) {
    throw new Error(`Batch expected ${rows.length} translation records.`);
  }
  const expected = new Map(rows.map((row) => [sourceKey(row), row]));
  const result = new Map<string, DutchCopy>();
  for (const candidate of value.translations) {
    if (!isRecord(candidate) || typeof candidate.id !== "string" ||
        !["parent", "child"].includes(String(candidate.kind))) {
      throw new Error("Translation response has a missing, foreign or duplicate category id.");
    }
    const key = `${String(candidate.kind)}:${candidate.id}`;
    if (!expected.has(key) || result.has(key)) {
      throw new Error("Translation response has a missing, foreign or duplicate category id.");
    }
    const source = expected.get(key)!;
    const name = candidate.name;
    if (typeof name !== "string" || !name.trim() ||
        typeof candidate.shortDescription !== "string" ||
        typeof candidate.description !== "string" ||
        typeof candidate.seoTitle !== "string" ||
        typeof candidate.seoDescription !== "string" ||
        !Array.isArray(candidate.keywords) ||
        candidate.keywords.some((item) => typeof item !== "string")) {
      throw new Error(`Incomplete Dutch fields for ${source.kind}/${source.id}.`);
    }
    const record: DutchCopy = {
      name: name.trim(),
      shortDescription: candidate.shortDescription.trim(),
      description: candidate.description.trim(),
      seoTitle: candidate.seoTitle.trim(),
      seoDescription: candidate.seoDescription.trim(),
      keywords: candidate.keywords.map((item: string) => item.trim()).filter(Boolean),
    };
    if (source.localName && !source.reviewName) record.name = source.localName;
    const allText = [
      record.name, record.shortDescription, record.description,
      record.seoTitle, record.seoDescription, ...record.keywords,
    ].join("\n");
    const forbiddenClaim = /(?:(?:gecertificeerd|gecontroleerd|geverifieerd|erkend|betrouwbaar|aangesloten)\w*\s+(?:aanbieders?|bedrijven|vakbedrijven|monteurs?|installateurs?|specialisten?|professionals?|vakmensen|vaklieden|vakman|vakmannen|experts?)|(?:aanbieders?|bedrijven|vakbedrijven|monteurs?|installateurs?|specialisten?|professionals?|vakmensen|vaklieden|vakman|vakmannen|experts?)\b.{0,32}\b(?:gecertificeerd|geverifieerd|erkend|goedgekeurd|betrouwbaar)\w*|\bgegarandeerd\b|\bgaranties?\b)/iu;
    const forbiddenMatch = allText.match(
      /(?:magyarorsz|budapest|hungar|forint|(?:^|\s)(?:huf|ft)(?:\s|$)|szakmester\.hu|as an ai|translation note)/iu,
    );
    const claimMatch = allText.match(forbiddenClaim);
    const hasMarkup = /<[^>]*>/.test(allText);
    if (forbiddenMatch || claimMatch || hasMarkup) {
      const reason = forbiddenMatch
        ? `source-country/currency term '${forbiddenMatch[0]}'`
        : claimMatch
          ? `unverified provider/guarantee claim '${claimMatch[0]}'`
          : "HTML markup";
      throw new Error(`Prohibited ${reason} for ${source.kind}/${source.id}.`);
    }
    if (record.description.length < 240 ||
        record.description.length < Math.min(420, source.long.length * 0.4) ||
        record.shortDescription.length < 50 || record.shortDescription.length > 520 ||
        record.seoTitle.length < 20 || record.seoTitle.length > 80 ||
        record.seoDescription.length < 65 || record.seoDescription.length > 210 ||
        record.keywords.length < 3 || record.keywords.length > 12) {
      throw new Error(`Dutch description or SEO length validation failed for ${source.kind}/${source.id}.`);
    }
    result.set(key, record);
  }
  return result;
}

async function generateBatch(rows: SourceCopy[]) {
  let lastError: unknown;
  let validationGuidance = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5.4-mini",
        reasoning_effort: "none" as unknown as "low" | "medium" | "high",
        max_completion_tokens: 8192,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: createPrompt(rows, validationGuidance) }],
      });
      const message = response.choices[0]?.message.content;
      if (!message || response.choices[0]?.finish_reason === "length") {
        throw new Error(`Incomplete generation response (${response.choices[0]?.finish_reason ?? "empty"}).`);
      }
      const output = JSON.parse(message) as unknown;
      if (isRecord(output) && Array.isArray(output.translations)) {
        for (const candidate of output.translations) {
          if (!isRecord(candidate)) continue;
          for (const field of [
            "shortDescription", "description", "seoTitle", "seoDescription",
          ]) {
            if (typeof candidate[field] === "string") {
              candidate[field] = removeUnsupportedClaims(candidate[field] as string);
            }
          }
          if (Array.isArray(candidate.keywords)) {
            candidate.keywords = candidate.keywords
              .filter((keyword) => typeof keyword === "string")
              .map((keyword) => removeUnsupportedClaims(keyword as string))
              .filter(Boolean);
          }
        }
      }
      const result = validateTranslation(output, rows);
      return result;
    } catch (error) {
      lastError = error;
      if (attempt === 2) break;
      validationGuidance = error instanceof Error ? error.message.slice(0, 700) : "schema validation";
      const jitter = Math.floor(Math.random() * 350);
      await new Promise((resolve) => setTimeout(resolve, 900 * 2 ** attempt + jitter));
      console.warn(`Retrying a complete Dutch category batch (${attempt + 1}/3); details withheld.`);
    }
  }
  throw new Error(`Dutch category batch failed after retries. ${String(lastError)}`);
}

function removeUnsupportedClaims(text: string): string {
  const prohibited = /(?:magyarorsz|budapest|hungar|forint|(?:^|\s)(?:huf|ft)(?:\s|$)|szakmester\.hu|as an ai|translation note|gecertificeerd|gecontroleerd|geverifieerd|erkend vakman|gegarandeerd|garanties?|(?:betrouwbaar|aangesloten)\w*\s+(?:aanbieders?|bedrijven|vakbedrijven|monteurs?|installateurs?|specialisten?|professionals?|vakmensen|vaklieden|vakman|vakmannen|experts?))/iu;
  return text
    .split(/(?<=[.!?])\s+/u)
    .filter((sentence) => !prohibited.test(sentence) && !/<[^>]*>/.test(sentence))
    .join(" ")
    .replace(/\bwerf\b/giu, "bouwplaats")
    .trim();
}

function uniqueSlug(name: string, used: Set<string>) {
  const base = slugify(name);
  if (!used.has(base)) {
    used.add(base);
    return base;
  }
  let suffix = 2;
  while (used.has(`${base}-${suffix}`)) suffix++;
  const unique = `${base}-${suffix}`;
  used.add(unique);
  return unique;
}

function escapeMd(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, "<br>");
}

async function main() {
  requireEnv("AI_INTEGRATIONS_OPENAI_BASE_URL");
  requireEnv("AI_INTEGRATIONS_OPENAI_API_KEY");
  const source = await fetchSource();
  console.log(`Fetched authoritative public HU catalogue and descriptions. SHA-256: ${source.fingerprint}; parents=139; children=121.`);
  const drafts = await loadExistingNames(source.parentAliases);

  const sourceRows = source.copies.map((row) => {
    const draft = row.kind === "parent"
      ? drafts.parentNames.get(row.sourceSlug) ??
        row.sourceAliases.map((slug) => drafts.parentNames.get(slug)).find(Boolean)
      : drafts.childNames.get(`${row.parentId}:${row.sourceSlug}`);
    return {
      ...row,
      localName: draft?.nlName,
      reviewName: Boolean(draft?.needsReview),
      routeAliases: draft?.nlName ? [slugify(draft.nlName)] : [],
      reviewFeedback: row.kind === "child" && row.id === "75"
        ? "The earlier long description was materially shorter than the source. Preserve its distinct descriptions of factory-made elements, product examples, household and contractor scopes, and transport/handling, without fabricated performance or certification claims."
        : undefined,
    };
  });
  const parentNamesById = new Map(
    sourceRows
      .filter((row) => row.kind === "parent")
      .map((row) => [row.id, row.reviewName ? undefined : row.localName]),
  );
  for (const row of sourceRows) {
    if (row.kind === "child" && row.parentId) {
      row.parentLabelContext = parentNamesById.get(row.parentId);
    }
  }

  if (new Set(sourceRows.map(sourceKey)).size !== sourceRows.length) {
    throw new Error("Live catalogue contains a duplicate ID within one category namespace.");
  }
  let checkpoint: CategoryCheckpoint = {
    version: "nl-category-v2",
    fingerprint: source.fingerprint,
    completed: {},
    revised: [],
  };
  try {
    const previous = JSON.parse(await readFile(CHECKPOINT, "utf8"));
    if (previous.fingerprint === source.fingerprint &&
        previous.version === "nl-category-v2" &&
        isRecord(previous.completed)) {
      checkpoint = previous;
      if (!Array.isArray(checkpoint.revised)) checkpoint.revised = [];
    } else if (previous.fingerprint === source.legacyFingerprint &&
               isRecord(previous.completed)) {
      const occurrences = new Map<string, number>();
      for (const row of sourceRows) {
        occurrences.set(row.id, (occurrences.get(row.id) ?? 0) + 1);
      }
      for (const row of sourceRows) {
        const unambiguous = previous.completed[row.id];
        if (occurrences.get(row.id) === 1 && isRecord(unambiguous) &&
            typeof unambiguous.description === "string") {
          checkpoint.completed[sourceKey(row)] = unambiguous as unknown as DutchCopy;
        }
      }
      console.log(`Safely resumed ${Object.keys(checkpoint.completed).length} ID-unambiguous validated translations; overlapping parent/child IDs will be regenerated.`);
    }
  } catch {
    // No matching complete generation cache exists yet.
  }
  const missing = sourceRows.filter((row) =>
    !isRecord(checkpoint.completed[sourceKey(row)]) ||
    typeof checkpoint.completed[sourceKey(row)]?.description !== "string" ||
    Boolean(row.reviewFeedback && !checkpoint.revised.includes(sourceKey(row))));
  const batches: SourceCopy[][] = [];
  for (let index = 0; index < missing.length; index += BATCH_SIZE) {
    batches.push(missing.slice(index, index + BATCH_SIZE));
  }

  if (batches.length) {
    const probe = await openai.chat.completions.create({
      model: "gpt-5.4-mini",
      reasoning_effort: "none" as unknown as "low" | "medium" | "high",
      max_completion_tokens: 8192,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: '{"probe":"return-json","result":"ok"}' }],
    });
    const probeText = probe.choices[0]?.message.content;
    if (!probeText || !isRecord(JSON.parse(probeText)) ||
        (JSON.parse(probeText) as Record<string, unknown>).result !== "ok") {
      throw new Error("AI JSON and reasoning-none compatibility probe failed.");
    }
    console.log(`Reasoning-none JSON probe passed. Generating ${missing.length} records in ${batches.length} complete batches.`);
  } else {
    console.log("Matching complete translation checkpoint found; assembling final catalogue.");
  }

  let nextBatch = 0;
  let nextRequestAt = 0;
  let checkpointWrite = Promise.resolve();
  const workers = Array.from({ length: Math.min(6, batches.length) }, async () => {
    while (true) {
      const index = nextBatch++;
      if (index >= batches.length) return;
      const startDelay = Math.max(0, nextRequestAt - Date.now());
      nextRequestAt = Math.max(Date.now(), nextRequestAt) + 350;
      if (startDelay) await new Promise((resolve) => setTimeout(resolve, startDelay));
      const rows = batches[index];
      const completed = await generateBatch(rows);
      if (completed.size !== rows.length ||
          rows.some((row) => !completed.has(sourceKey(row)))) {
        throw new Error(`Batch ${index + 1} incomplete. Checkpoint not updated.`);
      }
      checkpointWrite = checkpointWrite.then(async () => {
        for (const [id, translation] of completed) checkpoint.completed[id] = translation;
        for (const row of rows) {
          if (row.reviewFeedback && !checkpoint.revised.includes(sourceKey(row))) {
            checkpoint.revised.push(sourceKey(row));
          }
        }
        await saveAtomic(CHECKPOINT, checkpoint);
        console.log(`Validated and cached complete Dutch batch ${index + 1}/${batches.length}.`);
      });
      await checkpointWrite;
    }
  });
  await Promise.all(workers);
  await checkpointWrite;
  if (Object.keys(checkpoint.completed).length !== sourceRows.length) {
    throw new Error(`Expected ${sourceRows.length} complete localized records; got ${Object.keys(checkpoint.completed).length}.`);
  }

  const parentSource = sourceRows.filter((r) => r.kind === "parent");
  const childSource = sourceRows.filter((r) => r.kind === "child");
  const usedParentRoutes = new Set<string>();
  const groups = ["haz", "auto", "egyeb"].map((id) => ({
    id,
    name: GROUP_NAMES[id],
  }));
  const parents: DutchParent[] = parentSource.map((row) => {
    const localized = checkpoint.completed[sourceKey(row)];
    if (!localized) throw new Error(`Missing generated parent content ${row.id}.`);
    const name = row.localName && !row.reviewName
      ? row.localName
      : localized.name ?? row.localName ?? "";
    const oldRoute = row.routeAliases ?? [];
    const routeAliases = oldRoute.filter((alias) => alias !== slugify(name));
    return {
      id: row.id,
      sourceSlug: row.sourceSlug,
      sourceName: row.sourceName,
      sourceAliases: row.sourceAliases,
      name,
      urlSlug: uniqueSlug(name, usedParentRoutes),
      groupId: row.groupId,
      sortOrder: row.sortOrder!,
      routeAliases,
      shortDescription: removeUnsupportedClaims(localized.shortDescription),
      description: removeUnsupportedClaims(localized.description),
      seoTitle: removeUnsupportedClaims(localized.seoTitle),
      seoDescription: removeUnsupportedClaims(localized.seoDescription),
      keywords: localized.keywords.map(removeUnsupportedClaims).filter(Boolean),
    };
  });

  const parentById = new Map(parents.map((parent) => [parent.id, parent]));
  const children: DutchChild[] = childSource.map((row) => {
    const localized = checkpoint.completed[sourceKey(row)];
    const parent = parentById.get(row.parentId!);
    if (!localized || !parent) throw new Error(`Missing child content/parent for ${row.id}.`);
    return {
      id: row.id,
      parentId: parent.id,
      sortOrder: row.sortOrder!,
      sourceSlug: row.sourceSlug,
      sourceName: row.sourceName,
      name: row.localName && !row.reviewName
        ? row.localName
        : localized.name ?? row.localName ?? "",
      urlSlug: "",
      routeAliases: (row.routeAliases ?? []).filter((alias) => alias !== slugify(
        row.localName && !row.reviewName ? row.localName : localized.name ?? row.localName ?? "",
      )),
      shortDescription: removeUnsupportedClaims(localized.shortDescription),
      description: removeUnsupportedClaims(localized.description),
      seoTitle: removeUnsupportedClaims(localized.seoTitle),
      seoDescription: removeUnsupportedClaims(localized.seoDescription),
      keywords: localized.keywords.map(removeUnsupportedClaims).filter(Boolean),
    };
  });
  const childrenByParent = new Map<string, DutchChild[]>();
  for (const child of children) {
    const siblings = childrenByParent.get(child.parentId) ?? [];
    siblings.push(child);
    childrenByParent.set(child.parentId, siblings);
  }
  for (const siblings of childrenByParent.values()) {
    const used = new Set<string>();
    for (const child of siblings) child.urlSlug = uniqueSlug(child.name, used);
    siblings.sort((a, b) => a.sortOrder - b.sortOrder || Number(a.id) - Number(b.id));
  }
  const groupOrder = new Map(groups.map((group, index) => [group.id, index]));
  parents.sort((a, b) =>
    (groupOrder.get(a.groupId)! - groupOrder.get(b.groupId)!) ||
    a.sortOrder - b.sortOrder ||
    Number(a.id) - Number(b.id));

  for (const parent of parents) {
    const old = source.parentAliases.get(parent.sourceSlug);
    if (!old || String(old.id) !== parent.id) throw new Error(`Parent identity changed for ${parent.id}.`);
  }
  for (const child of children) {
    if (!parentById.has(child.parentId)) throw new Error(`Broken child parent ${child.id}.`);
  }
  const finalParentIds = new Set<string>();
  for (const parent of parents) {
    if (typeof parent.id !== "string" || !/^\d+$/.test(parent.id) ||
        finalParentIds.has(parent.id) || typeof parent.groupId !== "string" ||
        typeof parent.sortOrder !== "number" || !parent.description.trim()) {
      throw new Error(`Invalid serialized parent schema for ${parent.id}.`);
    }
    finalParentIds.add(parent.id);
  }
  const finalChildIds = new Set<string>();
  for (const child of children) {
    if (typeof child.id !== "string" || !/^\d+$/.test(child.id) ||
        finalChildIds.has(child.id) || typeof child.parentId !== "string" ||
        !finalParentIds.has(child.parentId) ||
        typeof child.sortOrder !== "number" || !child.description.trim()) {
      throw new Error(`Invalid serialized child schema for ${child.id}.`);
    }
    finalChildIds.add(child.id);
  }
  if (finalParentIds.size !== 139 || finalChildIds.size !== 121) {
    throw new Error(`Final catalogue schema count mismatch: ${finalParentIds.size}/${finalChildIds.size}.`);
  }

  const catalog = { sourceFingerprint: source.fingerprint, groups, parents, children };
  const markdown = [
    "# Nederlandse vakgebieden en dienstencategorieën",
    "",
    "Volledige content-review van de publieke Nederlandse categoriecatalogus.",
    "",
    `Bron: de live, actieve HU-taxonomie van dezelfde gecontroleerde dataset (${source.fingerprint}). Aantal: ${parents.length} hoofdcategorieën en ${children.length} subcategorieën.`,
    "",
    "De Nederlandse teksten en labels zijn inhoudelijke vertalingen van de actuele Hongaarse publieksbeschrijvingen. Dit document weerspiegelt exact de definitieve JSON. Oude review-suggesties die niet aan een actieve broncategorie konden worden gekoppeld zijn geen publieke records.",
  ];
  const sourceByRecord = new Map(sourceRows.map((row) => [sourceKey(row), row]));
  for (const group of groups) {
    markdown.push("", `## ${group.name}`, "");
    for (const parent of parents.filter((item) => item.groupId === group.id)) {
      const parentSourceCopy = sourceByRecord.get(`parent:${parent.id}`);
      if (!parentSourceCopy) throw new Error(`Source review copy is missing for parent ${parent.id}.`);
      markdown.push(
        `### ${parent.name} ↔ ${parent.sourceName} (HU #${parent.id}; ${parent.sourceSlug})`,
        "",
        `**NL — korte beschrijving:** ${escapeMd(parent.shortDescription)}`,
        "",
        "**NL — volledige beschrijving:**",
        "",
        parent.description,
        "",
        `**NL — SEO-titel:** ${escapeMd(parent.seoTitle)}  `,
        `**NL — SEO-beschrijving:** ${escapeMd(parent.seoDescription)}  `,
        `**NL — zoekwoorden:** ${escapeMd(parent.keywords.join(", "))}  `,
        `**NL — URL:** /categorieen/${parent.urlSlug}`,
        "",
        `**HU — rövid leírás:** ${escapeMd(parentSourceCopy.short)}`,
        "",
        "**HU — volledige beschrijving:**",
        "",
        escapeMd(parentSourceCopy.long),
        "",
      );
      for (const child of childrenByParent.get(parent.id) ?? []) {
        const childSourceCopy = sourceByRecord.get(`child:${child.id}`);
        if (!childSourceCopy) throw new Error(`Source review copy is missing for child ${child.id}.`);
        markdown.push(
          `#### ${child.name} ↔ ${child.sourceName} (HU subcategorie #${child.id}; ${child.sourceSlug})`,
          "",
          `**NL — korte beschrijving:** ${escapeMd(child.shortDescription)}`,
          "",
          "**NL — volledige beschrijving:**",
          "",
          child.description,
          "",
          `**NL — SEO-titel:** ${escapeMd(child.seoTitle)}  `,
          `**NL — SEO-beschrijving:** ${escapeMd(child.seoDescription)}  `,
          `**NL — zoekwoorden:** ${escapeMd(child.keywords.join(", "))}  `,
          `**NL — URL:** /categorieen/${parent.urlSlug}/${child.urlSlug}`,
          "",
          `**HU — rövid leírás:** ${escapeMd(childSourceCopy.short)}`,
          "",
          "**HU — volledige beschrijving:**",
          "",
          escapeMd(childSourceCopy.long),
          "",
        );
      }
    }
  }

  await saveAtomic(OUT, catalog);
  await writeFile(REVIEW, `${markdown.join("\n")}\n`, "utf8");
  console.log(`Wrote ${parents.length} parents and ${children.length} children to ${path.relative(ROOT, OUT)}.`);
  console.log(`Full review document: ${path.relative(ROOT, REVIEW)}.`);
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Dutch category generation failed.");
  process.exitCode = 1;
});