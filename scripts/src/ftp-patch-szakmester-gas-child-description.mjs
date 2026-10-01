/**
 * Narrow, guarded repair of the one publicly confirmed blank description on
 * the protected live Szakmester subcategory file. Never used for bulk exports.
 *
 * `--prepare` makes a private before/after backup and a hash-guarded plan.
 * `--publish <plan>` changes only ID 92's description after rechecking live.
 * `--verify <plan>` confirms both protected-file semantics and the public GET.
 */
import * as ftp from "basic-ftp";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const ROOT = "/szakmester.hu/public_html";
const REMOTE = "admin-data/subcategories.json";
const PARENT = "viz-gaz-futes-szerelo-szakemberek";
const CHILD_SLUG = "gazkeszulek-javitas-es-gazszerviz";
const CHILD_ID = 92;
const CHILD_NAME = "Gázkészülék javítás, karbantartás és gázszerviz";

const DESCRIPTION = `Gázkészülék javítása, karbantartása és állapotának ellenőrzése az adott berendezés típusától, állapotától és a gyártó előírásaitól függ. A feladat része lehet a készülék szakszerű állapotfelmérése, a hibajelenség kivizsgálása, a javítás vagy a tervezett karbantartás. A pontos teendőket a készülék azonosítása és a tünetek egyeztetése után lehet meghatározni.

A megkereséshez hasznos megadni a készülék gyártóját és típusát, az észlelt hibát vagy a kijelzett hibakódot, valamint azt, mióta jelentkezik a probléma. Fotót kizárólag a gyártó útmutatása szerint, a burkolat megbontása és veszélyes beavatkozás nélkül készítsen. A megrendelés előtt egyeztessen a kiszállásról, a diagnosztikáról, a munkadíjról, az esetleges alkatrészről, valamint arról, milyen ellenőrzés vagy dokumentáció tartozik az adott munkához.

Gázkészüléken vagy gázvezetéken munkát az adott feladatra jogosult, megfelelő képesítésű szakember végezzen, az érvényes előírások és a gyártó dokumentációja szerint. A készülék megbontása, hibakeresése, beállítása és javítása nem otthoni barkácsmunka. Gázszag vagy szivárgás gyanúja esetén ne használjon elektromos kapcsolókat, hagyja el az épületet, és biztonságos helyről hívja a gázszolgáltató üzemzavari vonalát vagy a 112-t; ne próbálja saját maga megkeresni vagy megszüntetni a hibát.

A karbantartás szükségességét és gyakoriságát az adott készülék útmutatója és a hatályos előírások alapján kell tisztázni. Az általános szerviz nem feltétlenül foglal magában külön kötelező felülvizsgálatot, égéstermék-vizsgálatot vagy hatósági dokumentációt, ezért ezek köréről a munka előtt egyeztessen a szakemberrel.`;

const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const fail = (message) => { throw new Error(message); };

function skipWhitespace(source, index) {
  while (/\s/.test(source[index] ?? "")) index++;
  return index;
}

function parseNode(source, start = 0) {
  const index = skipWhitespace(source, start);
  const first = source[index];
  if (first === "{") {
    let cursor = skipWhitespace(source, index + 1);
    const properties = [];
    while (source[cursor] !== "}") {
      if (source[cursor] !== '"') fail("Invalid JSON object key");
      const keyStart = cursor;
      let keyEnd = cursor + 1;
      while (keyEnd < source.length) {
        if (source[keyEnd] === "\\") { keyEnd += 2; continue; }
        if (source[keyEnd++] === '"') break;
      }
      const key = JSON.parse(source.slice(keyStart, keyEnd));
      cursor = skipWhitespace(source, keyEnd);
      if (source[cursor++] !== ":") fail("Invalid JSON object separator");
      const value = parseNode(source, cursor);
      properties.push({ key, value });
      cursor = skipWhitespace(source, value.end);
      if (source[cursor] === ",") cursor = skipWhitespace(source, cursor + 1);
      else if (source[cursor] !== "}") fail("Invalid JSON object ending");
    }
    return { type: "object", start: index, end: cursor + 1, properties };
  }
  if (first === "[") {
    let cursor = skipWhitespace(source, index + 1);
    const items = [];
    while (source[cursor] !== "]") {
      const value = parseNode(source, cursor);
      items.push(value);
      cursor = skipWhitespace(source, value.end);
      if (source[cursor] === ",") cursor = skipWhitespace(source, cursor + 1);
      else if (source[cursor] !== "]") fail("Invalid JSON array ending");
    }
    return { type: "array", start: index, end: cursor + 1, items };
  }
  if (first === '"') {
    let cursor = index + 1;
    while (cursor < source.length) {
      if (source[cursor] === "\\") { cursor += 2; continue; }
      if (source[cursor++] === '"') break;
    }
    return { type: "string", start: index, end: cursor };
  }
  let cursor = index;
  while (cursor < source.length && !/[\s,}\]]/.test(source[cursor])) cursor++;
  return { type: "primitive", start: index, end: cursor };
}

function singleProperty(node, key, label) {
  const entries = node?.type === "object" ? node.properties.filter((item) => item.key === key) : [];
  if (entries.length !== 1) fail(`${label}: expected exactly one "${key}" field`);
  return entries[0].value;
}

function targetDescriptionSpan(source, rows) {
  const root = parseNode(source);
  if (root.type !== "array" || root.end !== source.trimEnd().length) {
    fail("Protected subcategory file is not a JSON list");
  }
  const matches = root.items.filter((row) => {
    const id = singleProperty(row, "id", `subcategory ID ${CHILD_ID}`);
    return JSON.parse(source.slice(id.start, id.end)) === CHILD_ID;
  });
  if (matches.length !== 1) fail(`Expected exactly one protected ID ${CHILD_ID}`);
  const row = matches[0];
  for (const [key, expected] of [["parentSlug", PARENT], ["slug", CHILD_SLUG], ["name", CHILD_NAME]]) {
    const value = singleProperty(row, key, `subcategory ID ${CHILD_ID}`);
    if (JSON.parse(source.slice(value.start, value.end)) !== expected) {
      fail(`Protected ID ${CHILD_ID} identity mismatch at "${key}"`);
    }
  }
  const description = singleProperty(row, "description", `subcategory ID ${CHILD_ID}`);
  if (description.type !== "string") fail(`Protected ID ${CHILD_ID} description is not a JSON string`);
  if (JSON.parse(source.slice(description.start, description.end)) !== (rows.find((r) => r.id === CHILD_ID)?.description ?? "")) {
    fail(`Protected ID ${CHILD_ID} description span disagrees with decoded JSON`);
  }
  return description;
}

function rowsWithTargetDescription(beforeBytes, desiredBytes, expectedDescription) {
  const beforeText = beforeBytes.toString("utf8");
  const desiredText = desiredBytes.toString("utf8");
  const before = JSON.parse(beforeText);
  const desired = JSON.parse(desiredText);
  if (!Array.isArray(before) || !Array.isArray(desired) || before.length !== desired.length) {
    fail("The edit changed the protected subcategory list");
  }
  const matches = before.filter((row) => row?.id === CHILD_ID);
  if (matches.length !== 1 || matches[0].description !== expectedDescription) {
    fail("The expected original protected description no longer matches");
  }
  const expected = structuredClone(before);
  expected.find((row) => row.id === CHILD_ID).description = DESCRIPTION;
  if (JSON.stringify(expected) !== JSON.stringify(desired)) {
    fail("The patch changes a protected field other than ID 92 description");
  }
  targetDescriptionSpan(beforeText, before);
  const target = desired.find((row) => row?.id === CHILD_ID);
  if (target.description !== DESCRIPTION || !target.shortDescription) {
    fail("The long description was not saved or the existing short description is missing");
  }
  return { before, desired, target };
}

function spliceOnlyLongDescription(beforeBytes, rows) {
  const source = beforeBytes.toString("utf8");
  const before = JSON.parse(source);
  const matches = before.filter((row) => row?.id === CHILD_ID);
  if (matches.length !== 1) fail(`Expected exactly one protected ID ${CHILD_ID}`);
  const target = matches[0];
  if (target.description !== "") fail(`ID ${CHILD_ID} already has a description; refusing to overwrite it`);
  if (target.shortDescription !== rows.shortDescription) fail("The protected short description changed; refusing to save");
  const span = targetDescriptionSpan(source, before);
  if (JSON.parse(source.slice(span.start, span.end)) !== "") fail("The protected description is not blank");
  const after = Buffer.from(
    source.slice(0, span.start) + JSON.stringify(DESCRIPTION) + source.slice(span.end),
    "utf8",
  );
  rowsWithTargetDescription(beforeBytes, after, "");
  return after;
}

function privateBackupDir(planPath) {
  const dir = path.dirname(path.resolve(planPath));
  if (!dir.startsWith(path.join(os.tmpdir(), "szakmester-gas-child-"))) {
    fail("The guarded plan and backups must remain in the private temporary backup directory");
  }
  return dir;
}

function assertPlanShape(plan, planPath) {
  const dir = privateBackupDir(planPath);
  if (plan.version !== 1 || plan.remote !== REMOTE
      || !/^[a-f0-9]{64}$/.test(plan.beforeSha256 ?? "")
      || !/^[a-f0-9]{64}$/.test(plan.afterSha256 ?? "")
      || plan.backupFile !== path.join(dir, "before.json")
      || plan.patchedFile !== path.join(dir, "after.json")) {
    fail("Invalid guarded gas child-description plan");
  }
  return dir;
}

async function connect(client) {
  const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
  if (!host || !user || !password) fail("The configured private FTPS connection is unavailable");
  client.ftp.verbose = false;
  await client.access({
    host, user, password, secure: true,
    secureOptions: { rejectUnauthorized: true },
  });
  await client.cd(ROOT);
}

async function downloadCurrent(client, destination) {
  await client.downloadTo(destination, REMOTE);
  const bytes = await fs.readFile(destination);
  JSON.parse(bytes.toString("utf8"));
  return bytes;
}

async function makePlan() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "szakmester-gas-child-"));
  await fs.chmod(dir, 0o700);
  const backupFile = path.join(dir, "before.json");
  const patchedFile = path.join(dir, "after.json");
  const planPath = path.join(dir, "plan.json");
  const client = new ftp.Client(30_000);
  try {
    await connect(client);
    const before = await downloadCurrent(client, backupFile);
    await fs.chmod(backupFile, 0o600);
    const decoded = JSON.parse(before.toString("utf8"));
    const target = decoded.filter((row) => row?.id === CHILD_ID);
    if (target.length !== 1) fail(`Expected exactly one protected ID ${CHILD_ID}`);
    const after = spliceOnlyLongDescription(before, target[0]);
    await fs.writeFile(patchedFile, after, { mode: 0o600, flag: "wx" });
    const plan = {
      version: 1,
      remote: REMOTE,
      beforeSha256: digest(before),
      afterSha256: digest(after),
      backupFile,
      patchedFile,
    };
    await fs.writeFile(planPath, JSON.stringify(plan, null, 2), { mode: 0o600, flag: "wx" });
    console.log(`Prepared exact-field repair; private backup directory: ${dir}`);
    console.log(`Protected ID ${CHILD_ID}, existing short description preserved; before SHA-256 ${plan.beforeSha256}`);
    console.log(`Prepared after SHA-256 ${plan.afterSha256}. No live file written.`);
    console.log(`Publication requires: node scripts/src/ftp-patch-szakmester-gas-child-description.mjs --publish ${planPath}`);
  } finally {
    client.close();
  }
}

async function checkOrPublish(planPath, publish) {
  const dir = assertPlanShape(JSON.parse(await fs.readFile(planPath, "utf8")), planPath);
  await fs.chmod(dir, 0o700);
  const before = await fs.readFile(planPath ? path.join(dir, "before.json") : "");
  const after = await fs.readFile(path.join(dir, "after.json"));
  const plan = JSON.parse(await fs.readFile(planPath, "utf8"));
  if (digest(before) !== plan.beforeSha256 || digest(after) !== plan.afterSha256) {
    fail("The private backup or prepared patch changed after review");
  }
  rowsWithTargetDescription(before, after, "");
  const client = new ftp.Client(30_000);
  const currentFile = path.join(dir, "current.json");
  const staged = `${ROOT}/admin-data/.subcategory-repair-${process.pid}-${Date.now()}.json`;
  let stageExists = false;
  try {
    await connect(client);
    const current = await downloadCurrent(client, currentFile);
    const currentHash = digest(current);
    if (currentHash === plan.afterSha256) {
      await verifyPublic(after);
      console.log(`ID ${CHILD_ID} already matches the guarded repair; public endpoint confirmed. No write needed.`);
      return;
    }
    if (currentHash !== plan.beforeSha256) fail("Live protected subcategory file drifted since the private backup; refusing to write");
    if (!publish) {
      console.log(`Guarded plan validated against current live backup (${currentHash}); no write performed.`);
      return;
    }
    await client.uploadFrom(path.join(dir, "after.json"), staged);
    stageExists = true;
    const stagingFile = path.join(dir, "staged.json");
    await client.downloadTo(stagingFile, staged);
    if (digest(await fs.readFile(stagingFile)) !== plan.afterSha256) fail("Private staging readback mismatch");
    const immediate = await downloadCurrent(client, currentFile);
    if (digest(immediate) !== plan.beforeSha256) fail("Live protected file changed before atomic replacement");
    await client.rename(staged, `${ROOT}/${REMOTE}`);
    stageExists = false;
    const written = await downloadCurrent(client, currentFile);
    if (digest(written) !== plan.afterSha256) fail("Final protected-file readback did not match the planned one-field patch");
    rowsWithTargetDescription(before, written, "");
    await verifyPublic(written);
    console.log(`Published ID ${CHILD_ID} description by FTPS; before, after, semantic-preservation and public GET checks passed.`);
    console.log(`Readback SHA-256 ${digest(written)}. Private before-write backup: ${path.join(dir, "before.json")}`);
  } catch (error) {
    if (stageExists) {
      try { await client.remove(staged); } catch { /* A failed staging cleanup never changes the protected live target. */ }
    }
    throw error;
  } finally {
    client.close();
  }
}

async function verifyPublic(bytes) {
  const expected = JSON.parse(bytes.toString("utf8")).find((row) => row?.id === CHILD_ID);
  if (!expected || expected.description !== DESCRIPTION) fail("Protected file does not contain the intended published field");
  const response = await fetch(
    `https://www.szakmester.hu/php/subcategories.php?parent=${encodeURIComponent(PARENT)}&slug=${encodeURIComponent(CHILD_SLUG)}`,
    { cache: "no-store" },
  );
  if (!response.ok) fail(`Public subcategory endpoint returned HTTP ${response.status}`);
  const publicRow = await response.json();
  if (publicRow?.id !== CHILD_ID || publicRow?.parentSlug !== PARENT || publicRow?.slug !== CHILD_SLUG
      || publicRow.description !== DESCRIPTION || publicRow.shortDescription !== expected.shortDescription) {
    fail("Public subcategory endpoint did not return the intended long text with the untouched short text");
  }
  const pagesResponse = await fetch("https://www.szakmester.hu/php/category-pages.php", { cache: "no-store" });
  if (!pagesResponse.ok) fail(`Public category-page endpoint returned HTTP ${pagesResponse.status}`);
  const parentPages = await pagesResponse.json();
  if (!Array.isArray(parentPages) || !parentPages.some((page) =>
    page.slug === PARENT && typeof page.description === "string" && page.description.trim())) {
    fail("The existing live parent detail is unavailable after the child-description update");
  }
  return publicRow;
}

const [mode, planPath] = process.argv.slice(2);
if (mode === "--prepare" && !planPath) await makePlan();
else if (mode === "--publish" && planPath) await checkOrPublish(planPath, true);
else if (mode === "--validate" && planPath) await checkOrPublish(planPath, false);
else fail("Usage: --prepare | --validate <private-plan.json> | --publish <private-plan.json>");