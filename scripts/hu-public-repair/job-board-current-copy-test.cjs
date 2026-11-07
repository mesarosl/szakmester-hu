"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");
const files = [
  "artifacts/szakmester/public/js/job-board-hero-copy.js",
  "artifacts/szakmester/src/components/munkaborze/JobBoardHeroCopy.tsx",
];
const hu = source => {
  const match = source.match(/\bhu:\s*(\{[\s\S]*?\n\s*\}),\s*\n\s*de:/);
  assert.ok(match, "The HU copy remains separate from the unchanged foreign copy.");
  return vm.runInNewContext(`(${match[1]})`);
};
const descriptions = copy => Array.from(copy.steps, step =>
  Array.isArray(step) ? step[4] : step.description);
const copies = [];
for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  const baseline = execFileSync("git", ["show", `HEAD:${file}`], { encoding: "utf8" });
  const current = hu(source), original = hu(baseline);
  assert.equal(current.steps.length, 5);
  assert.equal(current.steps.length, original.steps.length);
  assert.equal(current.title, "Így halad a munka.");
  assert.match(current.paused, /bejelentkezett, e-mailben azonosított fiók/);
  assert.doesNotMatch(JSON.stringify(current), /tervezett|szünetel|nem küld|haladna/i);
  assert.match(descriptions(current)[2], /24 vagy 48/);
  assert.equal(source.slice(source.indexOf("\n", source.indexOf("de: {"))),
    baseline.slice(baseline.indexOf("\n", baseline.indexOf("de: {"))),
    "Other locales, rendering, navigation, images and interaction logic must remain unchanged.");
  copies.push(current);
  console.log("PASS", file, "five-step HU copy updated without foreign or rendering changes");
}
assert.deepEqual(descriptions(copies[0]), descriptions(copies[1]),
  "Legacy production and React source must describe the same workflow.");
