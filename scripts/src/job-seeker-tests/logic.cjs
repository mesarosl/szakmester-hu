const {builder}=require("./builder.cjs");
function make(title){
  const tiers=[];
  for(const level of ["basic","intermediate","advanced"]){
    const b=builder(),n=b.numeric,a=b.add;
    for(let i=1;i<=350;i++){
      const x=2+i%13,y=2+Math.floor(i/13)%11;
      if(level==="basic"){
        n("constant-difference",`Sorozatszabály: minden lépésben ${y}-t adunk hozzá. ${i}, ${i+y}, ${i+2*y}, … Mi a következő?`,i+3*y,`A következő tag az előző +${y}.`);
        n("doubling",`Szabály: minden tag az előző kétszerese. ${i}, ${i*2}, ${i*4}, … Mi következik?`,i*8,`A következő tag ${i*4}×2.`);
        a("ordering",`Az ${i}. műszakban A magasabb B-nél, B magasabb C-nél. Ki biztosan a legmagasabb a háromból?`,"A",["B","C","Nem állapítható meg"],"A>B>C, ezért A a legmagasabb.");
        a("classification",`${i} alkatrész mindegyike fémből van. Egy adott darab közülük való. Mi biztos?`,"Ez a darab fémből van.",["Minden fém alkatrész ide tartozik.","Ez a darab biztosan nagyobb.","Ez a darab nem fém."],"Az összesre érvényes tulajdonság érvényes bármelyik elemre.");
        n("intersection",`${i+10} emberből ${x} tud A-t, ${y} tud B-t,2 mindkettőt. Hányan tudnak legalább az egyiket?`,x+y-2,`|A∪B|=|A|+|B|−|A∩B|.`);
      }else if(level==="intermediate"){
        n("alternating-rule",`A sorozat váltakozva +${x}, majd ×2 szabályt követ, +${x}-szel kezdve. ${i}, ${i+x}, ${(i+x)*2}, … Mi következik?`,(i+x)*2+x,`A következő művelet ismét +${x}.`);
        a("contrapositive",`A ${i}. ellenőrzési szabály: ha P igaz, Q is igaz. Q hamis. Mi következik biztosan?`,"P hamis.",["P igaz.","Q mégis igaz.","P-ről semmi nem tudható."],"A P→Q implikáció kontrapozíciója: nemQ→nemP.");
        a("invalid-converse",`Az ${i}. szabály szerint minden A elem B. Egy elem B. Biztosan A is?`,"Nem következik a megadott adatokból.",["Igen, minden B biztosan A.","Biztosan nem A.","A és B nem lehet egyszerre igaz."],"Az A⊆B állításból B⊆A nem következik.");
        const common=Math.min(x,y+10);
        n("inclusion-exclusion",`${i+50} résztvevőből ${x+10} A-t, ${y+10} B-t tud, ${common} mindkettőt. Hányan egyikhez sem értenek?`,i+50-((x+10)+(y+10)-common),`Összes − (A + B − közös).`);
        n("chained-operation",`A ${i}. gép előbb ${x}-szel szoroz, majd ${y}-t hozzáad. Az eredmény ${i*x+y}. Mi volt a bemenet?`,i,`A műveleteket fordított sorrendben visszavonjuk.`);
      }else{
        a("quantifier-chain",`Az ${i}. halmazmodellben minden A B, egyetlen B sem C, és létezik A. Mi biztos?`,"Létezik B, amely nem C.",["Minden C A.","Minden B A.","Létezik A, amely C."],"A létező A egyben B, és egy B sem C; ez az elem B és nemC.");
        a("necessary-sufficient",`A ${i}. engedély csak akkor adható ki, ha P teljesül. P teljesül. Mit tudunk biztosan az engedélyről?`,"A kiadás nem következik pusztán P-ből.",["Az engedélyt biztosan kiadták.","Az engedélyt biztosan nem adták ki.","P biztosan hamis."],"P szükséges, nem feltétlenül elégséges feltétel.");
        const k=2+i%4,total=40+i;
        n("three-set-union",`|A|=${total}, |B|=12, |C|=14; minden páronkénti metszet ${k}, a hármas metszet2. Mennyi |A∪B∪C|?`,total+28-3*k,`${total}+12+14−${k}−${k}−${k}+2.`);
        const size=4+i%6,factorial=Array.from({length:size},(_,j)=>j+1).reduce((p,v)=>p*v,1);
        n("constraint-count",`${size} különböző feladatból az A jelűnek a B jelű ELŐTT kell állnia. Hány lehetséges teljes sorrend van?`,factorial/2,`${size}! / 2 = ${factorial/2}; a sorrendek fele helyezi A-t B elé.`);
        a("exclusive-or",`A ${i}. digitális modellben P igaz, Q hamis, R igaz. (P KIZÁRÓ VAGY Q) ÉS (NEM R) értéke?`,"Hamis.",["Igaz.","P értékétől függetlenül igaz.","Nem meghatározható."],"A kizáró vagy igaz, de nemR hamis; igazÉS hamis=hamis.");
        n("quadratic-rule",`Sorozat: a(n)=${x}n²+${y}, n=1,2,… Mennyi a(4)?`,16*x+y,`A megadott szabályba n=4-et helyettesítünk.`);
      }
    }
    tiers.push(...b.finish("logic",title,333).questions.map(q=>({...q,difficulty:level})));
  }
  return {id:"logic",title,questions:tiers.map((q,i)=>({...q,id:`logic-l2-${String(i+1).padStart(4,"0")}`}))};
}
module.exports={make};
