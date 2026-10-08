const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const context = { module:{exports:{}}, crypto:require("node:crypto").webcrypto };
vm.runInNewContext(fs.readFileSync("artifacts/szakmester/public/js/job-seeker-tests-engine-v1.js","utf8"),context);
const engine = context.module.exports;
const { numberWord,article } = require("./languages.cjs");
const root = path.resolve("artifacts/szakmester/public");
const manifest = JSON.parse(fs.readFileSync(path.join(root,"job-seeker-tests/manifest.json")));
const banks = manifest.categories.map(c=>JSON.parse(fs.readFileSync(path.join(root,c.file))));
function controlled() {
  let wall=100000,mono=20000;
  const session=engine.createSession({bank:banks[0].questions,nowWall:()=>wall,nowMono:()=>mono});
  return {session,advance(ms){wall+=ms;mono+=ms;},wallChange(ms){wall+=ms;},tick(){return session.tick();}};
}
test("all 20 groups have 999 unique, complete four-option questions across three levels",()=>{
  assert.equal(banks.length,20);assert.equal(manifest.questionCount,35);assert.equal(manifest.secondsPerQuestion,18);
  assert(banks.some(b=>b.id==="logic"));
  for(const bank of banks)for(const difficulty of ["basic","intermediate","advanced"]){
    assert.equal(bank.questions.filter(q=>q.difficulty===difficulty).length,333);
  }
  for(const bank of banks) {
    assert.equal(bank.questions.length,999,bank.id);
    assert.equal(new Set(bank.questions.map(q=>q.id)).size,999);
    assert.equal(new Set(bank.questions.map(q=>q.prompt)).size,999);
    for(const q of bank.questions) {
      assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);
      assert(q.options.includes(q.answer));assert(q.prompt.length>8);assert(q.explanation.length>5);
      assert(!/\bundefined\b|\bNaN\b|\bnull\b/.test(q.prompt+" "+q.answer));
    }
    const s=engine.createSession({bank:bank.questions});s.start();
    assert.equal(s.snapshot().count,35);assert.equal(s.snapshot().question.options.length,4);
    assert.equal(s.snapshot().question.answer,undefined);
  }
});
test("question and answer order are reshuffled per attempt, no duplicate IDs",()=>{
  const lists=[];
  for(let run=0;run<3;run++) {
    const t=controlled(),ids=[];
    t.session.start();
    for(let i=0;i<35;i++) {
      const q=t.session.snapshot().question;ids.push(q.id);
      t.session.answer(q.options[0]);t.advance(1000);t.tick();t.session.next();
    }
    assert.equal(new Set(ids).size,35);lists.push(ids.join("|"));
  }
  assert.equal(new Set(lists).size,3);
});
test("logic has 999 variants and runs a complete shuffled 35-question round at 18 seconds each",()=>{
  const bank=banks.find(b=>b.id==="logic");
  assert(bank);assert.equal(bank.questions.length,999);
  const attempts=[];
  for(let attempt=0;attempt<2;attempt++){
    let time=100000;
    const session=engine.createSession({bank:bank.questions,nowWall:()=>time,nowMono:()=>time});
    const ids=[];
    session.start();
    for(let i=0;i<35;i++){
      const q=session.snapshot().question;
      ids.push(q.id);
      assert.equal(q.options.length,4);
      time+=16000;session.tick();
      assert.equal(session.snapshot().status,"active");
      session.answer(bank.questions.find(item=>item.id===q.id).answer);
      time+=1000;session.tick();session.next();
    }
    assert.equal(new Set(ids).size,35);
    assert.equal(session.snapshot().status,"finished");
    assert.equal(session.snapshot().correct,35);
    attempts.push(ids.join("|"));
  }
  assert.notEqual(attempts[0],attempts[1]);
  let deadline=200000;
  const timed=engine.createSession({bank:bank.questions,nowWall:()=>deadline,nowMono:()=>deadline});
  timed.start();deadline+=17999;timed.tick();
  assert.equal(timed.snapshot().status,"active");
  deadline+=1;timed.tick();
  assert.equal(timed.snapshot().status,"invalid");
  assert.equal(timed.snapshot().percent,null);
});
test("complete all 35 answers: exact percent, final feedback is not a new deadline",()=>{
  const t=controlled();t.session.start();
  for(let i=0;i<35;i++) {
    const q=t.session.snapshot().question,full=banks[0].questions.find(x=>x.id===q.id);
    if(i===34)t.advance(17999);
    t.session.answer(full.answer);t.advance(1000);t.tick();t.session.next();
  }
  assert.equal(t.session.snapshot().status,"finished");assert.equal(t.session.snapshot().correct,35);
  assert.equal(t.session.snapshot().percent,100);
  t.session.invalidate("left");assert.equal(t.session.snapshot().status,"finished");
});
test("partial, zero, and fractional scores exist ONLY for completed attempts",()=>{
  const t=controlled();t.session.start();
  for(let i=0;i<35;i++) {
    const q=t.session.snapshot().question,full=banks[0].questions.find(x=>x.id===q.id);
    t.session.answer(i<10?full.answer:q.options.find(x=>x!==full.answer));
    if(i<34)assert.equal(t.session.snapshot().percent,null);
    t.advance(1000);t.tick();t.session.next();
  }
  assert.equal(t.session.snapshot().correct,10);assert.equal(t.session.snapshot().percent,28.57);
});
test("18-second boundary invalidates, no score, no saved answers",()=>{
  const t=controlled();t.session.start();t.advance(18000);t.tick();
  const snap=t.session.snapshot();
  assert.equal(snap.status,"invalid");assert.equal(snap.reason,"timeout");
  for(const key of ["correct","answered","percent","question","feedback"])assert.equal(snap[key],null);
  t.session.next();t.session.start();assert.equal(t.session.snapshot().status,"invalid");
});
test("feedback cannot pause the clock or allow double answers",()=>{
  const t=controlled();t.session.start();
  const q=t.session.snapshot().question,answer=banks[0].questions.find(x=>x.id===q.id).answer;
  t.advance(17500);t.session.answer(q.options.find(x=>x!==answer));
  assert.equal(t.session.snapshot().feedback.correct,false);assert.equal(t.session.snapshot().feedback.answer,answer);
  assert.equal(t.session.snapshot().canNext,false);
  t.session.answer(answer);t.session.next();assert.equal(t.session.snapshot().index,0);
  t.advance(500);t.tick();assert.equal(t.session.snapshot().status,"invalid");
});
test("focus/route/reload/close interruption is terminal and hides scores",()=>{
  for(const reason of ["left","closed","reload"]) {
    const t=controlled();t.session.start();t.session.answer(t.session.snapshot().question.options[0]);
    t.session.invalidate(reason);t.advance(20000);t.tick();
    assert.equal(t.session.snapshot().status,"invalid");assert.equal(t.session.snapshot().percent,null);
    assert.equal(t.session.snapshot().reason,reason);
  }
});
test("moving the wall clock backward cannot extend a question",()=>{
  const t=controlled();t.session.start();t.wallChange(-3600000);t.advance(18000);t.tick();
  assert.equal(t.session.snapshot().status,"invalid");
});
test("language exception fixtures: diacritics, elision and articles",()=>{
  const cases=[
    ["german",16,"sechzehn"],["german",17,"siebzehn"],["german",21,"einundzwanzig"],
    ["dutch",22,"tweeëntwintig"],["dutch",33,"drieëndertig"],
    ["french",71,"soixante et onze"],["french",80,"quatre-vingts"],["french",81,"quatre-vingt-un"],
    ["italian",21,"ventuno"],["italian",23,"ventitré"],["italian",28,"ventotto"],
    ["spanish",26,"veintiséis"],["portuguese",16,"dezasseis"],
    ["romanian",12,"doisprezece"],["hungarian",22,"huszonkettő"]
  ];
  for(const [lang,n,expected]of cases)assert.equal(numberWord(lang,n),expected);
  assert.equal(article("italian",["automobile","l'","un'"],true), "un'");
  assert.equal(article("german",["Tisch","m"],false,"acc"),"den");
  assert.equal(article("german",["Lampe","f"],true,"dat"),"einer");
  assert.equal(article("hungarian",["óra"],false),"az");
});
