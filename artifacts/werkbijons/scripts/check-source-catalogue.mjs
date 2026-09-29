#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE_URL = "https://www.szakmester.hu";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAIN_DRAFT_PATH = path.join(ROOT, "review/nl-main-categories.draft.json");
const SUB_DRAFT_PATH = path.join(ROOT, "review/nl-subcategories.draft.json");
const REQUIRED_DRAFT_FIELDS = ["nlName", "seoTitle", "metaDescription", "searchPhrases"];

function normalizedName(name) {
  return String(name ?? "").trim().toLocaleLowerCase("hu").replace(/\s+/g, " ");
}

function describeCategory(category) {
  return `${category.name ?? "(unnamed)"} [${category.slug}]`;
}

function describeSubcategory(subcategory) {
  return `${subcategory.name ?? "(unnamed)"} [${subcategory.parentSlug}/${subcategory.slug}]`;
}

function findDuplicates(items, keyFor) {
  const seen = new Set();
  const duplicates = new Set();
  for (const item of items) {
    const key = keyFor(item);
    if (seen.has(key)) duplicates.add(key);
    seen.add(key);
  }
  return [...duplicates].sort();
}

function matchRenameCandidates(removed, added, identity, describe) {
  const oldByName = new Map();
  const newByName = new Map();
  for (const item of removed) {
    const key = normalizedName(identity(item));
    if (!key) continue;
    oldByName.set(key, [...(oldByName.get(key) ?? []), item]);
  }
  for (const item of added) {
    const key = normalizedName(identity(item));
    if (!key) continue;
    newByName.set(key, [...(newByName.get(key) ?? []), item]);
  }

  const matches = [];
  for (const [key, oldItems] of oldByName) {
    const newItems = newByName.get(key) ?? [];
    if (oldItems.length === 1 && newItems.length === 1) {
      matches.push(`${describe(oldItems[0])} → ${describe(newItems[0])}`);
    }
  }
  return matches.sort();
}

function nonEmpty(value) {
  if (Array.isArray(value)) return value.length > 0 && value.some((item) => String(item).trim());
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Compare live source data and draft mappings. Pure so it can be tested with fixtures.
 */
export function compareCatalogue({ categories, subcategories, mainDraft, subDraft }) {
  const activeCategories = categories.filter((item) => item.isActive !== false);
  const categoryBySlug = new Map(activeCategories.map((item) => [item.slug, item]));
  const mainBySlug = new Map(mainDraft.map((item) => [item.sourceSlug, item]));

  const categoryAdded = activeCategories.filter((item) => !mainBySlug.has(item.slug));
  const categoryRemoved = mainDraft.filter((item) => !categoryBySlug.has(item.sourceSlug));
  const categoryRenames = matchRenameCandidates(
    categoryRemoved,
    categoryAdded,
    (item) => item.sourceName ?? item.name,
    (item) => `${item.sourceName ?? item.name ?? "(unnamed)"} [${item.sourceSlug ?? item.slug}]`,
  );

  const groupChanges = [];
  for (const live of activeCategories) {
    const draft = mainBySlug.get(live.slug);
    if (draft && draft.group !== live.group) {
      groupChanges.push(`${live.slug}: draft "${draft.group ?? "(empty)"}" → source "${live.group ?? "(empty)"}"`);
    }
  }

  const missingMainFields = [];
  for (const live of activeCategories) {
    const draft = mainBySlug.get(live.slug);
    if (!draft) {
      missingMainFields.push(`${live.slug}: no draft mapping (add nlName, seoTitle, metaDescription, searchPhrases)`);
      continue;
    }
    const missing = REQUIRED_DRAFT_FIELDS.filter((field) => !nonEmpty(draft[field]));
    if (missing.length) missingMainFields.push(`${live.slug}: ${missing.join(", ")}`);
  }

  const liveSubKeys = new Set(subcategories.map((item) => `${item.parentSlug}\u0000${item.slug}`));
  const draftSubByKey = new Map(subDraft.map((item) => [`${item.parentSlug}\u0000${item.sourceSlug}`, item]));
  const subAdded = subcategories.filter((item) => !draftSubByKey.has(`${item.parentSlug}\u0000${item.slug}`));
  const subRemoved = subDraft.filter((item) => !liveSubKeys.has(`${item.parentSlug}\u0000${item.sourceSlug}`));
  const subRenames = matchRenameCandidates(
    subRemoved,
    subAdded,
    (item) => item.sourceName ?? item.name,
    (item) => item.sourceSlug
      ? `${item.sourceName ?? "(unnamed)"} [${item.parentSlug}/${item.sourceSlug}]`
      : describeSubcategory(item),
  );

  const missingSubFields = [];
  for (const live of subcategories) {
    const key = `${live.parentSlug}\u0000${live.slug}`;
    const draft = draftSubByKey.get(key);
    if (!draft) {
      missingSubFields.push(`${live.parentSlug}/${live.slug}: no draft mapping (add nlName, seoTitle, metaDescription, searchPhrases)`);
      continue;
    }
    const missing = REQUIRED_DRAFT_FIELDS.filter((field) => !nonEmpty(draft[field]));
    if (missing.length) missingSubFields.push(`${live.parentSlug}/${live.slug}: ${missing.join(", ")}`);
  }

  const flaggedMain = mainDraft.filter((item) => item.needsReview === true)
    .map((item) => `${item.sourceSlug}: ${item.nlName || "(missing nlName)"}`);
  const flaggedSub = subDraft.filter((item) => item.needsReview === true)
    .map((item) => `${item.parentSlug}/${item.sourceSlug}: ${item.nlName || "(missing nlName)"}`);
  const duplicateMain = findDuplicates(mainDraft, (item) => item.sourceSlug);
  const duplicateSubs = findDuplicates(subDraft, (item) => `${item.parentSlug}/${item.sourceSlug}`);

  return {
    counts: {
      liveCategories: activeCategories.length,
      draftCategories: mainDraft.length,
      liveSubcategories: subcategories.length,
      draftSubcategories: subDraft.length,
    },
    categoryAdded: categoryAdded.map(describeCategory).sort(),
    categoryRemoved: categoryRemoved.map((item) => `${item.sourceName ?? "(unnamed)"} [${item.sourceSlug}]`).sort(),
    categoryRenames,
    groupChanges: groupChanges.sort(),
    missingMainFields: missingMainFields.sort(),
    subAdded: subAdded.map(describeSubcategory).sort(),
    subRemoved: subRemoved.map((item) => `${item.sourceName ?? "(unnamed)"} [${item.parentSlug}/${item.sourceSlug}]`).sort(),
    subRenames,
    missingSubFields: missingSubFields.sort(),
    duplicateMain,
    duplicateSubs,
    flaggedMain: flaggedMain.sort(),
    flaggedSub: flaggedSub.sort(),
  };
}

async function fetchJson(url, label) {
  let response;
  try {
    response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20_000) });
  } catch (error) {
    throw new Error(`${label}: network request failed (${error.message})`);
  }
  if (!response.ok) throw new Error(`${label}: HTTP ${response.status} ${response.statusText}`);
  const contentType = response.headers.get("content-type") ?? "";
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`${label}: response was not valid JSON (content-type: ${contentType || "missing"})`);
  }
  if (!contentType.toLowerCase().includes("json")) {
    throw new Error(`${label}: expected JSON content-type, received "${contentType || "missing"}"`);
  }
  return data;
}

async function loadDraft(filePath, label) {
  let parsed;
  try {
    parsed = JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    throw new Error(`${label}: cannot read valid JSON at ${filePath} (${error.message})`);
  }
  if (!Array.isArray(parsed)) throw new Error(`${label}: expected a JSON array`);
  return parsed;
}

async function fetchLiveCatalogue() {
  const categories = await fetchJson(`${BASE_URL}/data/categories.json`, "Categories JSON");
  if (!Array.isArray(categories)) throw new Error("Categories JSON: expected a JSON array");
  const activeCategories = categories.filter((item) => item && typeof item.slug === "string" && item.isActive !== false);
  if (activeCategories.length !== categories.filter((item) => item?.isActive !== false).length) {
    throw new Error("Categories JSON: count mismatch; one or more active categories have no valid slug");
  }

  const subcategoryLists = [];
  for (let offset = 0; offset < activeCategories.length; offset += 6) {
    const batch = activeCategories.slice(offset, offset + 6);
    subcategoryLists.push(...await Promise.all(batch.map(async (category) => {
      const url = `${BASE_URL}/php/subcategories.php?parent=${encodeURIComponent(category.slug)}`;
      const children = await fetchJson(url, `Subcategories for ${category.slug}`);
      if (!Array.isArray(children)) {
        throw new Error(`Subcategories for ${category.slug}: expected a JSON array; count mismatch or PHP endpoint error`);
      }
      for (const child of children) {
        if (!child || typeof child.slug !== "string" || typeof child.name !== "string") {
          throw new Error(`Subcategories for ${category.slug}: malformed child record; count mismatch`);
        }
        if (child.parentSlug && child.parentSlug !== category.slug) {
          throw new Error(`Subcategories for ${category.slug}: response contains child for ${child.parentSlug}; count mismatch`);
        }
      }
      return children.map((child) => ({ ...child, parentSlug: category.slug }));
    })));
  }

  const subcategories = subcategoryLists.flat();
  const duplicateCategorySlugs = findDuplicates(activeCategories, (item) => item.slug);
  const duplicateSubSlugs = findDuplicates(subcategories, (item) => `${item.parentSlug}/${item.slug}`);
  if (duplicateCategorySlugs.length || duplicateSubSlugs.length) {
    throw new Error(`Live source count mismatch: duplicate category slugs [${duplicateCategorySlugs.join(", ")}], duplicate subcategory mappings [${duplicateSubSlugs.join(", ")}]`);
  }
  return { categories, subcategories };
}

function printSection(title, rows) {
  console.log(`\n${title} (${rows.length})`);
  if (rows.length === 0) console.log("  None");
  else for (const row of rows) console.log(`  - ${row}`);
}

export function printReport(report) {
  console.log("WerkBijOns source catalogue drift check (read-only)");
  console.log(`Counts: live categories ${report.counts.liveCategories}, draft categories ${report.counts.draftCategories}; live subcategories ${report.counts.liveSubcategories}, draft subcategories ${report.counts.draftSubcategories}`);
  if (report.counts.liveCategories !== report.counts.draftCategories) {
    console.log(`COUNT MISMATCH: categories differ by ${report.counts.liveCategories - report.counts.draftCategories} (live minus draft).`);
  }
  if (report.counts.liveSubcategories !== report.counts.draftSubcategories) {
    console.log(`COUNT MISMATCH: subcategories differ by ${report.counts.liveSubcategories - report.counts.draftSubcategories} (live minus draft).`);
  }
  printSection("Added source category slugs (manual draft mapping needed)", report.categoryAdded);
  printSection("Removed source category slugs (review stale draft mappings)", report.categoryRemoved);
  printSection("Possible category renames (verify manually; matched by source name)", report.categoryRenames);
  printSection("Category group changes (update draft group after review)", report.groupChanges);
  printSection("Missing Dutch category draft fields/mappings", report.missingMainFields);
  printSection("Added source subcategory slugs (manual draft mapping needed)", report.subAdded);
  printSection("Removed source subcategory slugs (review stale draft mappings)", report.subRemoved);
  printSection("Possible subcategory renames (verify manually; matched by source name)", report.subRenames);
  printSection("Missing Dutch subcategory draft fields/mappings", report.missingSubFields);
  printSection("Duplicate category mappings", report.duplicateMain);
  printSection("Duplicate subcategory mappings", report.duplicateSubs);
  printSection("Categories flagged needsReview", report.flaggedMain);
  printSection("Subcategories flagged needsReview", report.flaggedSub);
}

function hasFindings(report) {
  return report.categoryAdded.length + report.categoryRemoved.length + report.categoryRenames.length
    + report.groupChanges.length + report.missingMainFields.length + report.subAdded.length
    + report.subRemoved.length + report.subRenames.length + report.missingSubFields.length
    + report.duplicateMain.length + report.duplicateSubs.length + report.flaggedMain.length
    + report.flaggedSub.length > 0
    || report.counts.liveCategories !== report.counts.draftCategories
    || report.counts.liveSubcategories !== report.counts.draftSubcategories;
}

async function main() {
  if (process.argv.slice(2).includes("--offline")) {
    throw new Error("--offline is not supported: no approved source snapshot is maintained. The checker will not create or use a copy of admin-managed catalogue data.");
  }
  const unknownArgs = process.argv.slice(2);
  if (unknownArgs.length) throw new Error(`Unknown argument(s): ${unknownArgs.join(" ")}`);

  const [mainDraft, subDraft, live] = await Promise.all([
    loadDraft(MAIN_DRAFT_PATH, "Main category draft"),
    loadDraft(SUB_DRAFT_PATH, "Subcategory draft"),
    fetchLiveCatalogue(),
  ]);
  const report = compareCatalogue({ ...live, mainDraft, subDraft });
  printReport(report);
  if (hasFindings(report)) {
    console.error("\nDrift or review items found. Review the report and make any approved edits to draft files manually.");
    process.exitCode = 1;
  } else {
    console.log("\nNo drift or review items found.");
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`Catalogue check failed: ${error.message}`);
    process.exitCode = 1;
  });
}