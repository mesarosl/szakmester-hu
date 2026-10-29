"use strict";
// Credential-only sessions; no visitor/profile data is downloaded or overwritten.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { Readable } = require("node:stream");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const ROOT = "/szakmester.hu/public_html/";
function section(source, start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  if (a < 0 || b < 0) throw Error("Missing bounded analytics section");
  return source.slice(a, b);
}
async function main() {
  const baseline = process.argv[2];
  if (!baseline) throw Error("Reviewed baseline directory required");
  const localAdmin = fs.readFileSync("artifacts/szakmester/public/admin/index.php", "utf8");
  const originalAdmin = fs.readFileSync(path.join(baseline, "admin--index.php"), "utf8");
  let updates;
  if (process.argv[3] === "country-pages") {
    if (originalAdmin.includes('$pagesByCountry = []')) throw Error("Drilldown already present; review baseline");
    let nextAdmin = originalAdmin;
    for (const [start, end] of [
      ["$byPage    = [];", "$todayData ="],
      ["  <!-- ── ORSZÁGOK", "<!-- ── LEGUTÓBBI LÁTOGATÓK"],
    ]) {
      nextAdmin = nextAdmin.replace(section(originalAdmin, start, end), section(localAdmin, start, end));
    }
    updates = [["admin/index.php", Buffer.from(nextAdmin), Buffer.from(originalAdmin)]];
  } else {
  const originalTrack = fs.readFileSync(path.join(baseline, "php--track.php"), "utf8");
  const start = "  <!-- ── ORSZÁGOK", end = "  <!-- ── TOP OLDALAK";
  const oldSection = section(originalAdmin, start, end);
  const nextSection = section(localAdmin, start, end);
  if (!oldSection.includes("array_slice($byCountry, 0, 10, true)") || nextSection.includes("array_slice($byCountry")) {
    throw Error("Country section baseline contract changed");
  }
  const localTrack = fs.readFileSync("artifacts/szakmester/public/php/track.php", "utf8");
  const geoStart = "function getGeo(string $ip, string $admDir): array {";
  if (!originalTrack.includes(geoStart)) throw Error("Tracker baseline contract changed");
  updates = [
    ["php/analytics-geo.php", fs.readFileSync("artifacts/szakmester/public/php/analytics-geo.php"), null],
    ["php/track.php", Buffer.from(originalTrack.slice(0, originalTrack.indexOf(geoStart)) + localTrack.slice(localTrack.indexOf(geoStart))), Buffer.from(originalTrack)],
    ["admin/index.php", Buffer.from(originalAdmin.replace(oldSection, nextSection)), Buffer.from(originalAdmin)],
  ];
  }
  for (const [name, bytes] of updates) {
    const file = path.join(baseline, "next--"+name.replaceAll("/", "--"));
    fs.writeFileSync(file, bytes, {mode:0o600});
    execFileSync("php", ["-l", file], {stdio:"ignore"});
  }
  const c = await connect();
  const staged = [];
  try {
    for (const [name,,before] of updates) {
      const current = await read(c, ROOT+name);
      if (before ? !current || sha(current)!==sha(before) : current!==null) {
        throw Error("Live baseline changed: "+name);
      }
    }
    // Prepare and verify every file before promoting the dependency first.
    for (const [name, bytes] of updates) {
      const pending = ROOT+name+".analytics-prepared";
      staged.push(pending);
      await c.uploadFrom(Readable.from(bytes), pending);
      const check = await read(c, pending);
      if (!check || sha(check)!==sha(bytes)) throw Error("Staged verification failed: "+name);
    }
    for (const [name, bytes] of updates) {
      await c.rename(ROOT+name+".analytics-prepared", ROOT+name);
      const check = await read(c, ROOT+name);
      if (!check || sha(check)!==sha(bytes)) throw Error("Release verification failed: "+name);
      console.log("Verified targeted analytics release:", name);
    }
  } finally {
    for (const pending of staged) await c.remove(pending).catch(()=>{});
    c.close();
  }
}
main().catch(e=>{ console.error(e.message); process.exitCode=1; });
