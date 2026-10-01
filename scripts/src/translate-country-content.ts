import OpenAI from "openai";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

type Locale =
  | "de"
  | "at"
  | "si"
  | "hr"
  | "ba"
  | "rsLat"
  | "rsCyr"
  | "me"
  | "mk";

type CategoryRow = {
  id: number;
  kind: "parent" | "child";
  parentId: number | null;
  slug: string;
  group: string;
  nameHu: string;
  shortDescription: string;
  description: string;
  localLabels: Record<Locale, string>;
  sourceMissing?: boolean;
};

type LocalizedContent = {
  description: string;
  shortDescription: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string;
};

type LocaleFile = {
  parents: Record<string, LocalizedContent>;
  children: Record<string, LocalizedContent>;
};

type WorkItem = {
  locale: Locale;
  rows: CategoryRow[];
};

const MODEL = "gpt-5.4-mini";
const COMPLETION_TOKENS = 8192;
const BATCH_SIZE = 8;
const MAX_SOURCE_COPY_CHARS_PER_BATCH = 8_500;
const WORKSPACE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TARGETS: Record<Locale, { country: string; language: string; style: string }> = {
  de: {
    country: "Deutschland",
    language: "German",
    style: "natural contemporary Standard German for Germany",
  },
  at: {
    country: "Österreich",
    language: "German",
    style:
      "natural Austrian Standard German, using Austrian phrasing where it genuinely differs; do not imitate dialect",
  },
  si: {
    country: "Slovenija",
    language: "Slovenian",
    style: "natural contemporary standard Slovenian used in Slovenia",
  },
  hr: {
    country: "Hrvatska",
    language: "Croatian",
    style: "natural contemporary standard Croatian used in Croatia",
  },
  ba: {
    country: "Bosna i Hercegovina",
    language: "Bosnian",
    style: "natural contemporary standard Bosnian in Latin script",
  },
  rsLat: {
    country: "Srbija",
    language: "Serbian",
    style:
      "natural contemporary Serbian in Latin script, with Serbian vocabulary and Ekavian forms",
  },
  rsCyr: {
    country: "Србија",
    language: "Serbian",
    style:
      "natural contemporary Serbian written consistently in Cyrillic script, with Serbian vocabulary and Ekavian forms",
  },
  me: {
    country: "Crna Gora",
    language: "Montenegrin",
    style:
      "natural contemporary Montenegrin in Latin script, using locally natural Ijekavian forms",
  },
  mk: {
    country: "Северна Македонија",
    language: "Macedonian",
    style: "natural contemporary standard Macedonian written consistently in Cyrillic",
  },
};
const COUNTRY_NAME_PATTERN: Record<Locale, RegExp> = {
  de: /\bDeutschland\b/iu,
  at: /(?<![\p{L}\p{N}])Österreich\p{L}*(?![\p{L}\p{N}])/iu,
  si: /\bSloven\p{L}*/iu,
  hr: /\bHrvatsk\p{L}*/iu,
  ba: /\bBosn(?:a|i)\s+i\s+Hercegovin\p{L}*/iu,
  rsLat: /\bSrbij\p{L}*/iu,
  rsCyr: /Србиј\p{L}*/iu,
  me: /\bCrn(?:a|oj|e)\s+Gor(?:a|i|e)\b/iu,
  mk: /Северна\s+Македониј\p{L}*/iu,
};

const LOCALES = Object.keys(TARGETS) as Locale[];
const FIELD_NAMES = [
  "description",
  "shortDescription",
  "seoTitle",
  "seoDescription",
  "keywords",
] as const;

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

function emptyLocaleFile(): LocaleFile {
  return { parents: {}, children: {} };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function categoryMap(file: LocaleFile, kind: CategoryRow["kind"]) {
  return kind === "parent" ? file.parents : file.children;
}

function isLocalizedContent(value: unknown): value is LocalizedContent {
  if (!isRecord(value)) return false;
  return FIELD_NAMES.every(
    (field) => typeof value[field] === "string" && value[field].trim().length > 0,
  );
}

function copyLocalizedFields(value: LocalizedContent): LocalizedContent {
  return {
    description: value.description,
    shortDescription: value.shortDescription,
    seoTitle: value.seoTitle,
    seoDescription: value.seoDescription,
    keywords: value.keywords,
  };
}

function parseLocaleFile(value: unknown, sourceRows: CategoryRow[], locale: Locale): LocaleFile {
  if (!isRecord(value) || !isRecord(value.parents) || !isRecord(value.children)) {
    throw new Error(`Invalid ${locale} checkpoint: expected parents and children objects.`);
  }

  const parsed = emptyLocaleFile();
  for (const kind of ["parent", "child"] as const) {
    const expectedIds = new Set(
      sourceRows.filter((row) => row.kind === kind).map((row) => String(row.id)),
    );
    const input = kind === "parent" ? value.parents : value.children;
    const target = categoryMap(parsed, kind);
    for (const [id, content] of Object.entries(input)) {
      if (!expectedIds.has(id) || !isLocalizedContent(content)) {
        throw new Error(`Invalid ${locale} checkpoint entry ${kind}/${id}.`);
      }
      target[id] = copyLocalizedFields(content);
    }
  }
  return parsed;
}

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function contentViolations(
  content: LocalizedContent,
  row: CategoryRow,
  locale: Locale,
): string[] {
  const violations: string[] = [];
  const allText = FIELD_NAMES.map((field) => content[field]).join("\n");
  const normalized = normalizeWhitespace(allText);
  const lower = normalized.toLocaleLowerCase();
  const longText = content.description.trim();
  const shortText = content.shortDescription.trim();
  const target = TARGETS[locale];

  for (const field of FIELD_NAMES) {
    const text = content[field].trim();
    if (text.length < 4) violations.push(`${field} is too short`);
    if (/<[^>]+>/.test(text)) violations.push(`${field} contains HTML`);
    if (/\b(?:as an ai|translation notes?|reviewer|translator note|here is the translation)\b/i.test(text)) {
      violations.push(`${field} contains reviewer or translation prose`);
    }
  }

  const HungarianLeak =
    /(?<![\p{L}\p{N}])(?:Magyarország|magyar(?:ul)?|Hungary|Hungarian|Budapest|forint|HUF|Ft|Szakmester(?:\.hu)?)(?![\p{L}\p{N}])/iu;
  const HungarianMatch = normalized.match(HungarianLeak)?.[0];
  if (HungarianMatch) {
    violations.push(`contains Hungarian country, city, currency, or platform reference (${HungarianMatch})`);
  }

  const numericCurrencyAmount =
    /(?:€\s*\d|\b(?:EUR|HUF|RSD|BAM|MKD|Ft)\s*\d|\d[\d\s.,]{0,12}\s*(?:€|\b(?:EUR|HUF|RSD|BAM|MKD|Ft)\b))/i;
  const moneyField = FIELD_NAMES.find((field) => numericCurrencyAmount.test(content[field]));
  if (moneyField) {
    violations.push(`${moneyField} contains a numeric price or currency amount`);
  }

  const credentialClaims: Record<Locale, RegExp> = {
    de: /\b(?:lizenziert|zertifiziert|zugelassen|verifiziert|geprüft)\b.{0,55}\b(?:handwerker|fachkräfte|profis|unternehmen|betriebe|anbieter|experten)\b|\b(?:handwerker|fachkräfte|profis|unternehmen|betriebe|anbieter|experten)\b.{0,55}\b(?:lizenziert|zertifiziert|zugelassen|verifiziert|geprüft)\b/i,
    at: /\b(?:lizenziert|zertifiziert|zugelassen|verifiziert|geprüft)\b.{0,55}\b(?:handwerker|fachkräfte|profis|unternehmen|betriebe|anbieter|experten)\b|\b(?:handwerker|fachkräfte|profis|unternehmen|betriebe|anbieter|experten)\b.{0,55}\b(?:lizenziert|zertifiziert|zugelassen|verifiziert|geprüft)\b/i,
    si: /\b(?:licenciran|certificiran|pooblaščen|preverjen)\w*\b.{0,55}\b(?:mojster|izvajalec|ponudnik|strokovnjak|podjetje|serviser)\w*\b|\b(?:mojster|izvajalec|ponudnik|strokovnjak|podjetje|serviser)\w*\b.{0,55}\b(?:licenciran|certificiran|pooblaščen|preverjen)\w*/i,
    hr: /\b(?:licenciran|certificiran|ovlašten|ovlašćen|provjeren)\w*\b.{0,55}\b(?:majstor|izvođač|stručnjak|pružatelj|poduzeće|tvrtka|serviser)\w*\b|\b(?:majstor|izvođač|stručnjak|pružatelj|poduzeće|tvrtka|serviser)\w*\b.{0,55}\b(?:licenciran|certificiran|ovlašten|ovlašćen|provjeren)\w*/i,
    ba: /\b(?:licenciran|certificiran|ovlašten|ovlašćen|provjeren)\w*\b.{0,55}\b(?:majstor|izvođač|stručnjak|pružatelj|poduzeće|tvrtka|serviser)\w*\b|\b(?:majstor|izvođač|stručnjak|pružatelj|poduzeće|tvrtka|serviser)\w*\b.{0,55}\b(?:licenciran|certificiran|ovlašten|ovlašćen|provjeren)\w*/i,
    rsLat: /\b(?:licenciran|sertifikovan|ovlašćen|ovlašten|proveren)\w*\b.{0,55}\b(?:majstor|izvođač|stručnjak|pružalac|preduzeće|serviser|profesionalac)\w*\b|\b(?:majstor|izvođač|stručnjak|pružalac|preduzeće|serviser|profesionalac)\w*\b.{0,55}\b(?:licenciran|sertifikovan|ovlašćen|ovlašten|proveren)\w*/i,
    rsCyr: /(?:лиценциран|сертификован|овлашћен|овлаштен|проверен)\w*.{0,55}(?:мајстор|извођач|стручњак|пружалац|предузеће|сервисер|професионалац)\w*|(?:мајстор|извођач|стручњак|пружалац|предузеће|сервисер|професионалац)\w*.{0,55}(?:лиценциран|сертификован|овлашћен|овлаштен|проверен)\w*/i,
    me: /\b(?:licenciran|sertifikovan|ovlašćen|provjeren)\w*\b.{0,55}\b(?:majstor|izvođač|stručnjak|pružalac|preduzeće|serviser|profesionalac)\w*\b|\b(?:majstor|izvođač|stručnjak|pružalac|preduzeće|serviser|profesionalac)\w*\b.{0,55}\b(?:licenciran|sertifikovan|ovlašćen|provjeren)\w*/i,
    mk: /(?:лиценциран|сертифициран|овластен|проверен)\w*.{0,55}(?:мајстор|изведувач|стручњак|компани|сервисер|професионалец)\w*|(?:мајстор|изведувач|стручњак|компани|сервисер|професионалец)\w*.{0,55}(?:лиценциран|сертифициран|овластен|проверен)\w*/i,
  };
  const claimsMatch = normalized.match(credentialClaims[locale])?.[0];
  if (claimsMatch) {
    violations.push(`contains an unverified provider credential or vetting claim (${claimsMatch})`);
  }

  if (longText.length < 240) violations.push("description is not substantive enough");
  if (!row.sourceMissing && longText.length < Math.min(400, row.description.length * 0.55)) {
    violations.push("description is substantially shorter than the source");
  }
  if (shortText.length < 45 || shortText.length > 520) {
    violations.push("shortDescription is outside the expected length range");
  }
  if (content.seoTitle.trim().length < 18 || content.seoTitle.trim().length > 125) {
    violations.push("seoTitle is outside the expected length range");
  }
  if (content.seoDescription.trim().length < 65 || content.seoDescription.trim().length > 240) {
    violations.push("seoDescription is outside the expected length range");
  }
  if (!COUNTRY_NAME_PATTERN[locale].test(content.seoTitle)) {
    violations.push(`seoTitle must identify ${target.country}`);
  }
  if (!COUNTRY_NAME_PATTERN[locale].test(content.seoDescription)) {
    violations.push(`seoDescription must identify ${target.country}`);
  }
  const labelWords = row.localLabels[locale]
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length >= 4);
  if (
    labelWords.length > 0 &&
    !labelWords.some((word) => content.seoTitle.toLocaleLowerCase().includes(word))
  ) {
    violations.push("seoTitle does not identify the local category");
  }
  const keywords = content.keywords
    .split(/[,;|]/)
    .map((term) => term.trim())
    .filter(Boolean);
  if (keywords.length < 3 || keywords.length > 12) {
    violations.push("keywords must contain 3 to 12 category-relevant terms");
  }
  if (locale === "rsCyr" || locale === "mk") {
    const letters = normalized.match(/\p{L}/gu) ?? [];
    const cyrillic = normalized.match(/\p{Script=Cyrillic}/gu) ?? [];
    if (letters.length < 30 || cyrillic.length / letters.length < 0.7) {
      violations.push("does not consistently use the required Cyrillic script");
    }
  }

  return violations;
}

function parseModelResponse(text: string): unknown {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

function buildPrompt(locale: Locale, rows: CategoryRow[], retryGuidance?: string): string {
  const target = TARGETS[locale];
  const input = rows.map((row) => {
    const parent = row.parentId === null ? undefined : parentsById.get(row.parentId);
    const item: Record<string, unknown> = {
      id: row.id,
      type: row.kind,
      approvedLocalCategoryLabel: row.localLabels[locale],
    };
    if (parent) item.approvedLocalParentLabel = parent.localLabels[locale];
    if (row.sourceMissing) {
      item.sourceMissing = true;
      item.instruction = "Create original neutral task-scope copy from the approved local label only.";
    } else {
      item.hungarianShortDescription = row.shortDescription;
      item.hungarianFullDescription = row.description;
    }
    return item;
  });

  return [
    `You are a professional localization editor for a trades and home-services category catalogue.`,
    `Write in ${target.language}, using ${target.style}. The destination country is ${target.country}.`,
    `Return only a valid JSON object with a "translations" array. Return exactly one object per input id, in the same order. Each object must have numeric id and exactly these string fields: description, shortDescription, seoTitle, seoDescription, keywords.`,
    `Translate the complete meaning of both Hungarian source descriptions. Do not summarize, truncate, or replace their distinct content with a generic template. Preserve the actual tasks, methods, materials, examples, scope distinctions, and practical details that are present. Use a substantive, clear full description with natural paragraph breaks where useful; plain text only.`,
    `Use the approved local category label naturally, but never translate or change IDs, relations, or labels. Make each shortDescription a useful concise overview, not a copy of the long description.`,
    `Write a distinct, natural SEO title and meta description for this specific category and ${target.country}; each must mention the country and relevant category terminology. Keep metadata useful and accurate, not keyword-stuffed. Include 3–8 natural local search keywords/phrases in the keywords field, separated by commas.`,
    `For sourceMissing entries, no Hungarian description is supplied: author useful original neutral task-scope copy based only on the approved local label and parent category, rather than pretending to translate missing material. Do not infer a particular appliance, material, or service beyond what the label supports.`,
    `Do not mention Hungary, Budapest, Hungarian institutions, the Hungarian platform, any other city, numeric prices or currency amounts, fees, savings claims, licensing, certification, legal/professional requirements, guarantees, vetting, reviews, listings, availability, or promises that providers are present. Do not translate commercial price/quote clauses; adapt any commercial source phrase into neutral scope-planning language while retaining its non-commercial practical detail. Do not invent facts or promote a marketplace. Do not add advice about regulatory or safety requirements. Do not make blanket claims that a job is simple or always includes a particular service.`,
    locale === "rsCyr" || locale === "mk"
      ? "Write all prose, SEO fields, and keywords in the requested language and Cyrillic script; avoid Latin-script transliterations."
      : "Use only the requested target language for prose, metadata, and keywords; do not leave Hungarian wording or add explanations.",
    retryGuidance
      ? `Correction required from the previous attempt: ${retryGuidance}. Revise the output to resolve this validation failure while retaining all useful source detail.`
      : "",
    `Input categories:\n${JSON.stringify(input)}`,
  ].join("\n\n");
}

const parentsById = new Map<number, CategoryRow>();

function sleep(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

type BatchOptions<T> = {
  concurrency: number;
  retries: number;
  minTimeout: number;
  maxTimeout: number;
  onProgress?: (done: number, total: number, item: T) => void;
};

// Mirrors the provided integration batchProcess contract: bounded concurrency,
// paced request starts, and exponential retries. The integration utility package
// is not installed in this workspace, so this offline-only script keeps the
// required batch behavior local rather than changing workspace dependencies.
async function batchProcess<T, R>(
  items: T[],
  processor: (item: T) => Promise<R>,
  options: BatchOptions<T>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  let completed = 0;
  let nextRequestAt = 0;
  const rateLimitSpacingMs = 500;

  async function worker() {
    while (true) {
      const index = nextIndex++;
      if (index >= items.length) return;
      const item = items[index];
      let lastError: unknown;

      for (let attempt = 0; attempt <= options.retries; attempt++) {
        const startDelay = Math.max(0, nextRequestAt - Date.now());
        nextRequestAt = Math.max(Date.now(), nextRequestAt) + rateLimitSpacingMs;
        if (startDelay > 0) await sleep(startDelay);
        const attemptStartedAt = Date.now();

        try {
          results[index] = await processor(item);
          completed++;
          options.onProgress?.(completed, items.length, item);
          lastError = undefined;
          break;
        } catch (error) {
          lastError = error;
          const status =
            isRecord(error) && typeof error.status === "number" ? error.status : undefined;
          if (status === 401 || status === 403 || status === 404) throw error;
          if (attempt < options.retries) {
            const backoff = Math.min(
              options.maxTimeout,
              options.minTimeout * 2 ** attempt,
            );
            const locale =
              isRecord(item) && typeof item.locale === "string" ? item.locale : "batch";
            const batchRows =
              isRecord(item) && Array.isArray(item.rows)
                ? item.rows
                    .filter((row): row is Record<string, unknown> => isRecord(row))
                    .map((row) => `${String(row.kind)}:${String(row.id)}`)
                    .join(",")
                : "unknown";
            console.warn(
              `[${locale}] retry ${attempt + 1}/${options.retries} for ${batchRows}; ` +
                `attempt ${Date.now() - attemptStartedAt}ms; ` +
                `backoff ${backoff}ms; status ${status ?? "unknown"}`,
            );
            await sleep(backoff + Math.floor(Math.random() * 500));
          }
        }
      }

      if (lastError !== undefined) throw lastError;
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(options.concurrency, items.length) }, () => worker()),
  );
  return results;
}

async function writeAtomicJson(filePath: string, data: unknown) {
  await mkdir(path.dirname(filePath), { recursive: true });
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await rename(temporaryPath, filePath);
}

async function readJsonIfPresent(filePath: string): Promise<unknown | undefined> {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (isRecord(error) && error.code === "ENOENT") return undefined;
    throw error;
  }
}

function validateSource(value: unknown): CategoryRow[] {
  if (!isRecord(value) || !Array.isArray(value.rows)) {
    throw new Error("Source JSON must contain a rows array.");
  }
  const rows = value.rows as CategoryRow[];
  const parentCount = rows.filter((row) => row.kind === "parent").length;
  const childCount = rows.filter((row) => row.kind === "child").length;
  if (rows.length !== 245 || parentCount !== 142 || childCount !== 103) {
    throw new Error(
      `Expected 245 source rows (142 parents and 103 children); received ${rows.length} (${parentCount}/${childCount}).`,
    );
  }

  const seenIds = new Set<string>();
  for (const row of rows) {
    const compositeId = `${row.kind}:${row.id}`;
    if (
      !Number.isInteger(row.id) ||
      seenIds.has(compositeId) ||
      (row.kind !== "parent" && row.kind !== "child") ||
      !row.localLabels ||
      LOCALES.some((locale) => typeof row.localLabels[locale] !== "string" || !row.localLabels[locale].trim())
    ) {
      throw new Error(`Invalid or duplicate source category row (${compositeId}).`);
    }
    seenIds.add(compositeId);
    if (row.kind === "parent" && row.parentId !== null) {
      throw new Error(`Parent ${row.id} unexpectedly has a parent relation.`);
    }
    if (row.kind === "child" && row.parentId === null) {
      throw new Error(`Child ${row.id} is missing its parent relation.`);
    }
    if (!row.sourceMissing && (!row.description?.trim() || !row.shortDescription?.trim())) {
      throw new Error(`Category ${row.id} is missing source copy but is not marked sourceMissing.`);
    }
  }

  const parentIds = new Set(rows.filter((row) => row.kind === "parent").map((row) => row.id));
  for (const row of rows) {
    if (row.kind === "child" && !parentIds.has(row.parentId!)) {
      throw new Error(`Child ${row.id} references missing parent ${row.parentId}.`);
    }
  }
  return rows;
}

function makeWorkItems(locale: Locale, rows: CategoryRow[]): WorkItem[] {
  const items: WorkItem[] = [];
  let batch: CategoryRow[] = [];
  let batchCopyChars = 0;

  for (const row of rows) {
    const copyChars = row.sourceMissing
      ? 400
      : row.description.length + row.shortDescription.length;
    if (
      batch.length > 0 &&
      (batch[0].kind !== row.kind ||
        batch.length >= BATCH_SIZE ||
        batchCopyChars + copyChars > MAX_SOURCE_COPY_CHARS_PER_BATCH)
    ) {
      items.push({ locale, rows: batch });
      batch = [];
      batchCopyChars = 0;
    }
    batch.push(row);
    batchCopyChars += copyChars;
  }
  if (batch.length > 0) items.push({ locale, rows: batch });
  return items;
}

function makeSeoTitlesUnique(rows: CategoryRow[], localeFile: LocaleFile): boolean {
  const seenTitles = new Set<string>();
  let changed = false;

  for (const row of rows) {
    const categoryContent = categoryMap(localeFile, row.kind)[String(row.id)];
    if (!isLocalizedContent(categoryContent)) continue;
    const existingTitle = normalizeWhitespace(categoryContent.seoTitle);
    let title = existingTitle;
    let key = title.toLocaleLowerCase();

    if (seenTitles.has(key)) {
      const descriptors = categoryContent.keywords
        .split(/[,;|]/)
        .map((term) => normalizeWhitespace(term))
        .filter((term) => term.length >= 4 && !existingTitle.toLocaleLowerCase().includes(term.toLocaleLowerCase()));
      const distinctTitle = descriptors
        .map((term) => `${existingTitle} – ${term}`)
        .find(
          (candidate) =>
            candidate.length <= 125 &&
            !seenTitles.has(normalizeWhitespace(candidate).toLocaleLowerCase()),
        );
      if (!distinctTitle) {
        throw new Error(
          `${row.kind} ${row.id} has duplicate SEO title and no distinct localized keyword to disambiguate it.`,
        );
      }
      title = distinctTitle;
      key = normalizeWhitespace(title).toLocaleLowerCase();
      categoryContent.seoTitle = title;
      changed = true;
    }

    seenTitles.add(key);
  }

  return changed;
}

function expectedOutputFor(rows: CategoryRow[], localeFile: LocaleFile, locale: Locale): LocaleFile {
  const output = emptyLocaleFile();
  for (const row of rows) {
    const cachedTranslation = categoryMap(localeFile, row.kind)[String(row.id)];
    if (!isLocalizedContent(cachedTranslation)) {
      throw new Error(`${locale} is missing ${row.kind} ${row.id}.`);
    }
    const translation = copyLocalizedFields(cachedTranslation);
    const violations = contentViolations(translation, row, locale);
    if (violations.length > 0) {
      throw new Error(`${locale} ${row.kind} ${row.id}: ${violations.join("; ")}`);
    }
    categoryMap(output, row.kind)[String(row.id)] = translation;
  }

  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const kind of ["parent", "child"] as const) {
    for (const [id, content] of Object.entries(categoryMap(output, kind))) {
      const title = normalizeWhitespace(content.seoTitle).toLocaleLowerCase();
      const description = normalizeWhitespace(content.seoDescription).toLocaleLowerCase();
      if (titles.has(title)) throw new Error(`${locale} has a duplicate ${kind} SEO title at ${id}.`);
      if (descriptions.has(description)) {
        throw new Error(`${locale} has a duplicate ${kind} SEO description at ${id}.`);
      }
      titles.add(title);
      descriptions.add(description);
    }
  }

  return output;
}

async function main() {
  const sourcePath =
    process.argv.find((arg) => arg.startsWith("--source="))?.slice("--source=".length) ??
    "/tmp/country-content-source/baseline142-content.json";
  const cacheDir =
    process.argv.find((arg) => arg.startsWith("--cache-dir="))?.slice("--cache-dir=".length) ??
    "/tmp/country-content-source/translation-cache";

  const source = JSON.parse(await readFile(sourcePath, "utf8")) as unknown;
  const rows = validateSource(source);
  parentsById.clear();
  for (const row of rows) {
    if (row.kind === "parent") parentsById.set(row.id, row);
  }

  const outputRoots: Partial<Record<Locale, string>> = {
    de: "artifacts/fachmeister/src/data/category-localizations/de.json",
    at: "artifacts/fachmeister/src/data/category-localizations/at.json",
    si: "artifacts/mojmajstor/src/lib/category-localizations/si.json",
    hr: "artifacts/mojmajstor/src/lib/category-localizations/hr.json",
    ba: "artifacts/mojmajstor/src/lib/category-localizations/ba.json",
    rsLat: "artifacts/mojmajstor/src/lib/category-localizations/rsLat.json",
    rsCyr: "artifacts/mojmajstor/src/lib/category-localizations/rsCyr.json",
    me: "artifacts/mojmajstor/src/lib/category-localizations/me.json",
    mk: "artifacts/mojmajstor/src/lib/category-localizations/mk.json",
  };

  let allDone = 0;
  const allTotal = rows.length * LOCALES.length;
  for (const locale of LOCALES) {
    const cachePath = path.join(cacheDir, `${locale}.json`);
    const cached = await readJsonIfPresent(cachePath);
    const localeFile =
      cached === undefined
        ? emptyLocaleFile()
        : parseLocaleFile(cached, rows, locale);

    const workItems = makeWorkItems(locale, rows);
    let checkpointQueue: Promise<void> = Promise.resolve();
    const saveCheckpoint = () => {
      checkpointQueue = checkpointQueue.then(() => writeAtomicJson(cachePath, localeFile));
      return checkpointQueue;
    };

    const cachedCount = rows.filter((row) =>
      isLocalizedContent(categoryMap(localeFile, row.kind)[String(row.id)]),
    ).length;
    allDone += cachedCount;
    console.info(`[${locale}] resuming with ${cachedCount}/${rows.length} saved entries`);
    const retryGuidanceByBatch = new Map<string, string>();

    if (cachedCount === rows.length) {
      if (makeSeoTitlesUnique(rows, localeFile)) {
        await saveCheckpoint();
        console.info(`[${locale}] disambiguated duplicate SEO titles using existing local keywords.`);
      }
      const completeOutput = expectedOutputFor(rows, localeFile, locale);
      const outputPath = path.resolve(WORKSPACE_ROOT, outputRoots[locale]!);
      await writeAtomicJson(outputPath, completeOutput);
      console.info(`[${locale}] wrote ${rows.length} entries to ${outputRoots[locale]}`);
      continue;
    }

    await batchProcess(
      workItems,
      async (work) => {
        const batchKey = work.rows.map((row) => `${row.kind}:${row.id}`).join(",");
        const pending = work.rows.filter(
          (row) => !isLocalizedContent(categoryMap(localeFile, row.kind)[String(row.id)]),
        );
        if (pending.length === 0) return;

        const requestStartedAt = Date.now();
        const response = await openai.chat.completions.create({
          model: MODEL,
          max_completion_tokens: COMPLETION_TOKENS,
          // The proxy supports "none" for gpt-5.4-mini; this SDK version's
          // local type union predates that value.
          reasoning_effort: "none" as unknown as "low" | "medium" | "high",
          response_format: { type: "json_object" },
          messages: [
            {
              role: "user",
              content: buildPrompt(locale, pending, retryGuidanceByBatch.get(batchKey)),
            },
          ],
        });
        const choice = response.choices[0];
        console.info(
          `[${locale}] model batch ${pending.map((row) => `${row.kind}:${row.id}`).join(",")}; ` +
            `latency ${Date.now() - requestStartedAt}ms; finish_reason ${choice?.finish_reason ?? "missing"}; ` +
            `tokens prompt=${response.usage?.prompt_tokens ?? "?"}, ` +
            `completion=${response.usage?.completion_tokens ?? "?"}, total=${response.usage?.total_tokens ?? "?"}`,
        );
        const responseText = choice?.message?.content;
        if (!responseText) throw new Error("Model returned an empty response.");

        const parsed = parseModelResponse(responseText);
        if (!isRecord(parsed) || !Array.isArray(parsed.translations)) {
          throw new Error("Model response is missing the translations array.");
        }
        const translations = parsed.translations;
        const byId = new Map<number, unknown>();
        for (const item of translations) {
          if (!isRecord(item) || !Number.isInteger(item.id)) {
            throw new Error("Model returned a translation without a numeric category id.");
          }
          const id = item.id as number;
          if (!pending.some((row) => row.id === id)) continue;
          if (byId.has(id)) throw new Error(`Model returned duplicate category id ${id}.`);
          byId.set(id, item);
        }

        const omitted = pending.filter((row) => !byId.has(row.id));
        if (omitted.length > 0) {
          const guidance = `return exactly one object for every requested id, with no omissions or unrelated parent rows (${omitted.map((row) => row.id).join(", ")})`;
          retryGuidanceByBatch.set(batchKey, guidance);
          throw new Error(`Model omitted required category ids: ${omitted.map((row) => row.id).join(", ")}.`);
        }

        for (const row of pending) {
          const returnedTranslation = byId.get(row.id);
          if (!isLocalizedContent(returnedTranslation)) {
            throw new Error(`Model omitted required localized fields for category ${row.id}.`);
          }
          const translation = copyLocalizedFields(returnedTranslation);
          const violations = contentViolations(translation, row, locale);
          if (violations.length > 0) {
            const guidance = violations.join("; ");
            retryGuidanceByBatch.set(batchKey, guidance);
            throw new Error(`${locale} ${row.kind} ${row.id} validation: ${guidance}`);
          }
          categoryMap(localeFile, row.kind)[String(row.id)] = translation;
          await saveCheckpoint();
          allDone++;
        }
        return undefined;
      },
      {
        concurrency: 6,
        retries: 5,
        minTimeout: 1_500,
        maxTimeout: 60_000,
        onProgress: (done, total) => {
          if (done === total || done % 10 === 0) {
            console.info(`[${locale}] batches ${done}/${total}; saved ${allDone}/${allTotal} entries`);
          }
        },
      },
    );

    if (makeSeoTitlesUnique(rows, localeFile)) {
      await saveCheckpoint();
      console.info(`[${locale}] disambiguated duplicate SEO titles using existing local keywords.`);
    }
    const completeOutput = expectedOutputFor(rows, localeFile, locale);
    const outputPath = path.resolve(WORKSPACE_ROOT, outputRoots[locale]!);
    await writeAtomicJson(outputPath, completeOutput);
    console.info(`[${locale}] wrote ${rows.length} entries to ${outputRoots[locale]}`);
  }

  console.info(
    `Complete: ${rows.length} category entries × ${LOCALES.length} locales; model ${MODEL}; all IDs, fields, substantive descriptions, policy filters, script checks, and SEO uniqueness validated.`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Country-content localization failed: ${message}`);
  process.exitCode = 1;
});