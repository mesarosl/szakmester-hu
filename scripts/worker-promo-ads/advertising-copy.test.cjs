const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const {update}=require("./update-advertising-copy.cjs"),{headline}=require("./advertising-copy.cjs"),{dataset}=require("./locales.cjs");
test("owner's exact Hungarian advertising sentence and thirteen native variants",()=>{
 assert.equal(headline.hu,"Amennyiben Ön megtalálta a hirdetésünket az interneten, ugyanúgy megtalálhatják az Önök hirdetéseit is mások az interneten!");
 assert.equal(Object.keys(headline).length,13);
 assert(!headline.hu.startsWith("Ha "));
 assert(headline.pl.includes("Państwa"));assert(headline.nl.includes("uw advertenties"));assert(headline.ba.includes("Vaše oglase"));
 assert(!/[A-Za-z]/.test(headline.rsCyr));
});
test("every rendered locale and demo receives the corrected headline",()=>{
 const d=dataset();
 for(const [locale,phrase] of Object.entries(headline))assert.equal(d.locales[locale].headline,phrase);
 for(const row of d.records)assert.equal(row.headline,headline[row.country==="rs"&&row.script==="cyr"?"rsCyr":row.country]);
});
test("targeted updates preserve images, record identity, permissions and unrelated content",()=>{
 const original=JSON.parse(fs.readFileSync("artifacts/szakmester/public/data/worker-promo-ads.json")),updated=update(original);
 for(let i=0;i<original.records.length;i++){
  const before={...original.records[i]},after={...updated.records[i]};
  delete before.headline;delete before.body;delete after.headline;delete after.body;assert.deepEqual(after,before);
 }
 for(const key of Object.keys(original).filter(k=>!["locales","records"].includes(k)))assert.deepEqual(updated[key],original[key]);
 for(const locale of Object.keys(original.locales)){
  const a={...original.locales[locale]},b={...updated.locales[locale]};
  for(const k of ["headline","title","summary","body","retry"]){delete a[k];delete b[k];}
  assert.deepEqual(b,a);
 }
 assert.deepEqual(update(updated),updated);
});
