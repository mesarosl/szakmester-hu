const fs = require("node:fs/promises");
const path = require("node:path");
const stem = require("./job-seeker-tests/stem.cjs");
const workplace = require("./job-seeker-tests/workplace.cjs");
const languages = require("./job-seeker-tests/languages.cjs");
const { builder } = require("./job-seeker-tests/builder.cjs");
const advanced = require("./job-seeker-tests/advanced.cjs");
const advancedLanguages = require("./job-seeker-tests/advanced-languages.cjs");
const advancedWorkplace = require("./job-seeker-tests/advanced-workplace.cjs");
const logic = require("./job-seeker-tests/logic.cjs");
const categories = [
  ["arithmetic","Számolás","Alapműveletek, pénz, idő, darabszám és átlag."],
  ["math","Matematika","Egyenletek, arányok, sorozatok és geometriai alapok."],
  ["percent","Százalékszámítás","Kedvezmény, emelés, részarány és százalékpont."],
  ["physics","Fizika","Sebesség, erő, energia, sűrűség és elméleti villamosságtan."],
  ["chemistry","Kémia","Atomok, molekulák, oldatok és alapvető anyagszámítások."],
  ["practice","Gyakorlati tapasztalat","Munkaköri helyzetváltozatok: biztonság, mérés, ellenőrzés és átadás."],
  ["behavior","Munkahelyi viselkedés","Helyzetváltozatok: őszinteség, együttműködés, kommunikáció és felelősség."],
  ["music","Zenei tudás","Ritmus, hangérték, tempó, ütem és hangköz."],
  ["science","Tudományos alapok","Sejtek, DNS, mértékegységek, optika és tudományos modellfeladatok."],
  ["logic","Logikai teszt","Következtetés, feltételek, halmazok, sorozatszabályok és összetett logikai összefüggések."],
  ["mixed","Vegyes tudás","Vegyes feladatok a többi 19 témakörből, három nehézségi szinten."],
  ["english","Angol","Alapfokú névelők, helyesírás, jelen idő és számnevek."],
  ["german","Német","Névelők és esetek, helyesírás, jelen idő és számnevek."],
  ["italian","Olasz","Alapfokú névelők, helyesírás, jelen idő és számnevek."],
  ["romanian","Román","Határozatlan névelők, helyesírás, jelen idő és számnevek."],
  ["hungarian","Magyar","Helyesírás, a/az névelő, jelen idejű igeragozás és számnevek írása."],
  ["dutch","Holland","De/het és een névelők, helyesírás, jelen idő és számnevek."],
  ["french","Francia","Névelők, helyesírás, jelen idő és hagyományosan írt számnevek."],
  ["spanish","Spanyol","Alapfokú névelők, helyesírás, jelen idő és számnevek."],
  ["portuguese","Portugál","Európai portugál alapok: névelők, helyesírás, jelen idő és számnevek."]
];
async function generate() {
  const banks = [];
  for (const [id,title] of categories) {
    if (id === "mixed") continue;
    if (id === "logic") { banks.push(logic.make(title)); continue; }
    const original = ["practice","behavior"].includes(id) ? workplace.make(id,title) :
      ["arithmetic","math","percent","physics","chemistry","music","science"].includes(id) ? stem.make(id,title) : languages.make(id,title);
    const higher = ["practice","behavior"].includes(id) ? advancedWorkplace :
      ["arithmetic","math","percent","physics","chemistry","music","science"].includes(id) ? advanced : advancedLanguages;
    const questions = original.questions.filter((_,index)=>index%3===0).map(q=>({...q,difficulty:"basic"}))
      .concat(higher.make(id,title,"intermediate"),higher.make(id,title,"advanced"))
      .map((q,index)=>({...q,id:`${id}-l2-${String(index+1).padStart(4,"0")}`}));
    banks.push({id,title,questions});
  }
  const mixedQuestions=[];
  const foreignIds=new Set(["english","german","italian","romanian","dutch","french","spanish","portuguese"]);
  for (const level of ["basic","intermediate","advanced"]) {
    const mixed = builder();
    for (let i = 0; i < 60; i++) for (const bank of banks) {
      const q=bank.questions.filter(q=>q.difficulty===level)[i];
      const prompt=foreignIds.has(bank.id)?`${bank.title} nyelvi feladat. ${q.prompt}`:q.prompt;
      mixed.add(bank.id+"-"+q.family,prompt,q.answer,q.options.filter(x=>x!==q.answer),q.explanation);
    }
    mixedQuestions.push(...mixed.finish("mixed","Vegyes tudás",333).questions.map(q=>({...q,difficulty:level})));
  }
  banks.push({id:"mixed",title:"Vegyes tudás",questions:mixedQuestions.map((q,i)=>({...q,id:`mixed-l2-${String(i+1).padStart(4,"0")}`}))});
  const dir = path.resolve("artifacts/szakmester/public/job-seeker-tests");
  await fs.mkdir(dir,{recursive:true});
  for (const bank of banks) {
    if (bank.questions.length !== 999 || new Set(bank.questions.map(q => q.prompt)).size !== 999) throw Error(bank.id);
    for(const level of ["basic","intermediate","advanced"])
      if(bank.questions.filter(q=>q.difficulty===level).length!==333)throw Error("Difficulty balance: "+bank.id);
    await fs.writeFile(path.join(dir,bank.id+"-levels-v2.json"),JSON.stringify({version:2,...bank})+"\n");
  }
  const manifest = {
    version:2,questionCount:35,secondsPerQuestion:18,
    purpose:"Önkéntes, helyben kiértékelt gyakorlás. Nem hitelesített vizsga vagy munkaalkalmassági felmérés.",
    contentNote:"Témakörönként 333 alap-, 333 haladó és 333 nehéz kérdésváltozat, több feladattípusból. A 35 kérdés véletlenszerűen kerül a körbe. A nehézség szerkesztői besorolás, nem szabványos vizsgaszint; a nyelvi készletekben a mondatkörnyezet is változik. Nem 999 különböző tananyagtéma csoportonként.",
    categories:categories.map(([id,title,description])=>({id,title,description:id==="logic"||id==="mixed"?description:
      `${description.replace(/Alapfokú /,"").replace(/alapok:/,"feladatok:")} Haladó és nehezebb feladatokkal is.`,count:999,
      difficultyCounts:{basic:333,intermediate:333,advanced:333},file:`job-seeker-tests/${id}-levels-v2.json`}))
  };
  await fs.writeFile(path.join(dir,"manifest.json"),JSON.stringify(manifest,null,2)+"\n");
  console.log(JSON.stringify({categories:banks.length,questions:banks.length*999,questionsPerAttempt:35,secondsPerQuestion:18}));
  return banks;
}
if (require.main === module) generate().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports = { generate, categories };
