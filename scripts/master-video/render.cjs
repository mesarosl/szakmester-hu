const fs = require("node:fs/promises");
const { renderVideo } = require("./engine.cjs");
async function main() {
  const [configFile, profileFile, preferenceFile, assetDirectory, outputDirectory] = process.argv.slice(2);
  if (!outputDirectory) throw new Error("Usage: node render.cjs config.json approved-profile.json preferences.json private-assets private-output");
  const read = async file => JSON.parse(await fs.readFile(file, "utf8"));
  const result = await renderVideo({ config:await read(configFile), profile:await read(profileFile),
    preference:await read(preferenceFile), assetDirectory, outputDirectory });
  console.log(JSON.stringify(result));
}
main().catch(error => { console.error(error.code || error.message); process.exitCode = 1; });