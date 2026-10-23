"use strict";
const fs = require("node:fs/promises");
const { Readable } = require("node:stream");
const { connect, ROOTS } = require("./capture-at-copy.cjs");
const { read, sha } = require("../daily-tips/remote.cjs");
async function main() {
  const file = ROOTS.fach + "/at/hu-copy-status.php";
  const bytes = await fs.readFile("scripts/hu-cleanup/at-copy-status.php");
  const c = await connect();
  try {
    if (await read(c, file)) throw new Error("Do not overwrite an existing status endpoint");
    await c.uploadFrom(Readable.from(bytes), file);
  } finally { c.close(); }
  const verify = await connect();
  try {
    if (sha(await read(verify, file)) !== sha(bytes)) throw new Error("Status helper mismatch");
  } finally { verify.close(); }
  console.log("Read-only HU source connectivity check installed in AT scope.");
}
main().catch(e => { console.error(e.code || e.message); process.exitCode = 1; });
