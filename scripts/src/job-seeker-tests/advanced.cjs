const {builder,fmt}=require("./builder.cjs");
function make(id,title,level){
  const b=builder(),hard=level==="advanced";
  const hardFamilies={
    arithmetic:["two-unknowns","compound-fractions","average-replacement"],
    math:["quadratic-factor","derivative","binomial-count"],
    percent:["recover-loss","weighted-percentage","inverse-vat"],
    physics:["parallel-equal","inelastic-momentum","elastic-energy"],
    chemistry:["limiting-reagent","ph-log","isotope-average"],
    music:["polyrhythm","frequency-octave","dotted-sixteenth"],
    science:["half-life","independent-probability","serial-dilution"]
  };
  const n=(group,...args)=>{if(!hard||hardFamilies[id].includes(group))b.numeric(group,...args);};
  for(let i=1;i<=400;i++){
    const x=2+i%9,y=2+Math.floor(i/9)%8,z=2+i%5,base=(i+10)*100;
    if(id==="arithmetic"){
      n("weighted-average",`${y} mérés értéke ${x}, további ${y} mérésé ${x+z*2}. Mennyi az összes mérés átlaga?`,x+z,`Azonos darabszámú két csoport átlaga: (${x}+${x+z*2})/2.`);
      n("reverse-operation",`Egy számból ${x}-et levonva, majd ${y}-nal szorozva ${y*z}-t kapsz. Mi az eredeti szám?`,x+z,`Először osztunk ${y}-nal, majd visszaadjuk ${x}-et.`);
      n("work-rates",`${y} ember ${x*z} perc alatt végez azonos munkával. ${y*z} egyforma teljesítményű embernek mennyi idő kell?`,x,`A létszám ${z}-szoros, az idő ${z}-ed részére csökken.`, " perc");
      n("unit-price",`${y} termék és ${x} Ft szállítás összesen ${y*z*100+x} Ft. Mennyi egy termék ára?`,z*100,`Először levonjuk a szállítást, majd osztunk a darabszámmal.`, " Ft");
      if(hard){
         n("two-unknowns",x===y?`Két egyenlő szám összege ${x+y}. Mennyi az egyik szám?`:`Két szám összege ${x+y}; a nagyobb mínusz a kisebb ${Math.abs(y-x)}. Mennyi a kisebb?`,Math.min(x,y),x===y?"Két egyenlő szám egyikét az összeg felével kapjuk.":`Kisebb = (összeg − nemnegatív különbség)/2.`);
        n("compound-fractions",`Egy ${base*6} Ft-os keret harmadát, majd a maradék felét elköltik. Mennyi marad?`,base*2,`Előbb az eredeti kétharmada, majd ennek fele marad.`, " Ft");
        n("average-replacement",`${y} adat átlaga ${x}. Egy adatot ${z*y}-nal nagyobbra cserélnek. Mennyi az új átlag?`,x+z,`Az összeg ${z*y}-nal nő; az átlag ${z}-val.`);
      }else n("brackets",`Mennyi (${x}+${z})×${y}−${x*y}?`,z*y,`A zárójel felbontása után az ${x*y} tagok kiesnek.`);
    }
    if(id==="math"){
      n("linear-both-sides",`Oldd meg: ${y+1}x + ${z} = ${y}x + ${x+z}. Mennyi x?`,x,`Mindkét oldalból kivonjuk ${y}x-et és ${z}-t.`);
      n("arithmetic-sum",`Egy számtani sorozatnak ${y*2} tagja van; első tagja ${x}, utolsó ${x+z*(y*2-1)}. Mennyi az összeg?`,y*(2*x+z*(y*2-1)),`Összeg = tagszám × (első+utolsó)/2.`);
      n("coordinate-distance",`Két pont: (${i},${x}) és (${i+3*z},${x+4*z}). Mennyi a távolságuk?`,5*z,`Pitagorasz: √((${3*z})²+(${4*z})²) = ${5*z}.`);
      n("function-value",`f(t)=${y}t²−${z}t. Mennyi f(${x})?`,y*x*x-z*x,`Behelyettesítés: ${y}×${x}²−${z}×${x}.`);
      if(hard){
        n("quadratic-factor",`x²−${x+y}x+${x*y}=0. Mennyi a kisebb gyök?`,Math.min(x,y),`(x−${x})(x−${y})=0; a két gyök ${x} és ${y}.`);
        n("derivative",`f(t)=${z}t²+${y}t+${i}. Mennyi f′(${x})?`,2*z*x+y,`f′(t)=${2*z}t+${y}; behelyettesítjük t=${x}-et.`);
        n("binomial-count",`${x+2} különböző jelentkezőből kétfős csapatot választunk, a sorrend nem számít. Hány lehetőség?`,(x+2)*(x+1)/2,`Kombináció: n(n−1)/2.`);
      }else n("probability",`Egy zsákban ${x} piros és ${y} kék golyó van. Mennyi a piros húzás valószínűsége?`,x/(x+y),`Kedvező/összes = ${x}/${x+y}; négy tizedesre kerekítünk.`);
    }
    if(id==="percent"){
      n("successive-changes",`${base} Ft ára előbb ${hard?20:10}%-kal nő, majd ${hard?25:20}%-kal csökken. Mennyi lesz?`,base*(hard?1.2*.75:1.1*.8),`Egymás után szorozzuk a változási tényezőket.`, " Ft");
      n("reverse-discount",`20% engedmény után ${base*4} Ft az ár. Mennyi volt előtte?`,base*5,`Az új ár a régi 80%-a: osztunk 0,8-cal.`, " Ft");
      n("margin-v-markup",`Beszerzés: ${base*3} Ft, eladás: ${base*5} Ft. Az ELADÁSI ár hány %-a a különbség?`,40,`(${base*5}−${base*3})/${base*5}×100=40%. Nem a beszerzés az alap.`, "%");
      n("percentage-v-point",`Egy arány ${x*5}%-ról ${x*6}%-ra nő. Hány százalékos a RELATÍV növekedés?`,20,`Növekedés/régi arány = ${x}/${x*5}=20%.`, "%");
      if(hard){
        n("recover-loss",`${base*5} Ft érték 20%-ot csökken. A csökkent érték hány %-os növelése állítja vissza az eredetit?`,25,`0,8×1,25=1; a veszteség és helyreállítás százaléka eltér.`, "%");
        n("weighted-percentage",`${y*100} dolgozó 20%-a, másik ${y*200} dolgozó 50%-a teljesítette a célt. Együtt hány százalék?`,40,`(0,2×${y*100}+0,5×${y*200})/${y*300}=0,4.`, "%");
        n("inverse-vat",`A bruttó ár ${base*6} Ft; a feladatban az áfa 20%. Mennyi az ÁFA ÖSSZEGE?`,base,`Bruttó/1,2 = nettó; a különbség az áfa.`, " Ft");
      }else n("target-discount",`${base*5} Ft-ról ${base*4} Ft-ra csökkent az ár. Mennyi a kedvezmény százalékban?`,20,`A különbséget az eredeti árhoz viszonyítjuk.`, "%");
    }
    if(id==="physics"){
      n("accelerated-distance",`Nyugalomból induló test ${x} m/s² állandó gyorsulással ${y} s-ig mozog. Mennyi az út?`,x*y*y/2,`s=at²/2.`, " m");
      n("kinetic-energy",`${x} kg test sebessége ${y} m/s. Mennyi a mozgási energiája?`,x*y*y/2,`E=mv²/2.`, " J");
      n("series-resistors",`Elméleti soros kapcsolás: ${x} Ω és ${y} Ω; az áram ${z} A. Mennyi az összfeszültség?`,(x+y)*z,`Soros ellenállások összege × áram.`, " V");
      n("efficiency",`Egy modellgép ${base} J energiából ${base/2} J hasznos munkát ad. Mennyi a hatásfok?`,50,`Hasznos/befektetett ×100.`, "%");
      if(hard){
        n("parallel-equal",`Elméleti kapcsolás: ${z} darab egyforma ${i*z} Ω ellenállás párhuzamosan. Mennyi az eredő?`,i,`Azonos párhuzamos ellenállások: R/n.`, " Ω");
        n("inelastic-momentum",`${x} kg-os test ${fmt(i/10)} m/s-sal egy álló, azonos tömegű testnek ütközik. Összetapadnak. Mennyi a közös sebesség?`,i/20,`Impulzusmegmaradás: mv=(2m)v′.`, " m/s");
        n("elastic-energy",`Rugóállandó: ${(i+5)*100} N/m; megnyúlás ${z/10} m. Mennyi a rugó energiája?`,(i+5)*z*z/2,`E=k·Δx²/2.`, " J");
      }else n("mechanical-power",`${base} J munkát ${z} s alatt végeznek. Mennyi az átlagteljesítmény?`,base/z,`P=W/t; négy tizedesre kerekítve.`, " W");
    }
    if(id==="chemistry"){
      n("dilution",`${x} liter ${z} mol/l oldatot ${x*y} literre hígítunk. Mennyi a koncentráció?`,z/y,`Az oldott anyag mennyisége változatlan: c₁V₁=c₂V₂.`, " mol/l");
      n("mixture-concentration",`${x*100} g 10%-os és ugyanannyi 30%-os oldatot keverünk. Mennyi a tömegszázalék?`,20,`Azonos tömegeknél a két koncentráció átlaga.`, "%");
      n("stoichiometry",`2H₂ + O₂ → 2H₂O. ${x*2} mol H₂ teljes reakciójához hány mol O₂ kell?`,x,`A hidrogén és oxigén anyagmennyiségének aránya 2:1.`, " mol");
      n("yield",`Elméleti terméktömeg ${x*100} g, ténylegesen ${x*80} g. Hány %-os a kitermelés?`,80,`Tényleges/elméleti ×100.`, "%");
      if(hard){
        n("limiting-reagent",`N₂ + 3H₂ → 2NH₃. ${x} mol N₂ és ${x*3-3} mol H₂ esetén legfeljebb hány mol NH₃ képződik?`,2*(x-1),`A hidrogén a limitáló: n(NH₃)=2n(H₂)/3.`, " mol");
        n("ph-log",`25 °C-on [H⁺]=10⁻${x} mol/l. Az idealizált modell szerint mennyi a pH?`,x,`pH=−log₁₀[H⁺].`);
        n("isotope-average",`Egy modell elem izotópjai ${i+10} és ${i+12} egység tömegűek, arányuk 75% és 25%. Mennyi az átlag?`,i+10.5,`0,75×${i+10}+0,25×${i+12}.`);
      }else n("molar-density",`${y} mol anyag tömege ${x*y} g. Mennyi a moláris tömeg?`,x,`M=m/n.`, " g/mol");
    }
    if(id==="music"){
      n("compound-meter",`${i} darab 6/8-os ütemben összesen hány PONTOZOTT NEGYED alapütés van?`,i*2,`6/8-ban ütemenként két pontozott negyed alapütés van.`);
      n("triplet",`${i} negyedértékű triola-csoport három-három nyolcadtriolát tartalmaz. Hány hang szól?`,i*3,`Csoportonként három hang; a teljes csoport egy negyed időtartamú.`);
      n("tempo-duration",`Negyed=120 BPM mellett ${i*4} darab negyednyi idő hány másodperc?`,i*2,`Egy negyed fél másodperc.`, " s");
      n("transposition",`Egy hangot ${x} félhanggal fel, majd ${y} félhanggal le transzponálunk. Mennyi a nettó elmozdulás?`,x-y,`Az irányokat előjelesen összeadjuk.`, " félhang");
      if(hard){
        n("polyrhythm",`Egy ismétlődő ${x}-ütéses és ${x+1}-ütéses periódus együtt indul. Hány ütés múlva indulnak ismét együtt?`,x*(x+1),`Szomszédos számok relatív prímek; a legkisebb közös többszörös a szorzat.`);
        n("frequency-octave",`Egy hang frekvenciája ${i*20} Hz. Két oktávval magasabban mennyi?`,i*80,`Oktávonként kétszereződik a frekvencia.`, " Hz");
        n("dotted-sixteenth",`${i} dupla pontozott félhang összesen hány tizenhatodnyi időt ad?`,i*14,`Félhang=8, első pont=4, második=2 tizenhatod: összesen14.`);
      }else n("interval-inversion",`Egy ${x} félhangnyi hangköz oktávon belüli fordítása hány félhang?`,12-x,`Az eredeti és fordított hangköz összege egy oktáv:12 félhang.`);
    }
    if(id==="science"){
      n("cell-generations",`${x} sejt veszteség nélkül háromszor kettéosztódik. Hány utódsejt lesz?`,x*8,`Minden kör dupláz: kezdeti×2³.`);
      n("dna-complement",`Kétszálú DNS-ben az adenin ${x*2}%. Mennyi a guanin aránya?`,50-x*2,`A=T; G=C; G=(100−2A)/2.`, "%");
      n("measurement-error",`${base} g referencia mellett ${base+5} g a mérés. Mennyi az abszolút eltérés?`,5,`|mért−referencia|=5 g.`, " g");
      n("map-area",`1:1000-es térképen ${x} cm² terület mekkora a valóságban m²-ben?`,x*100,`A területnél négyzetes a skála;1 cm² →100 m².`, " m²");
      if(hard){
        n("half-life",`Egy modellanyag kezdetben ${x*8} g, felezési ideje ${y} nap. ${y*3} nap után hány g marad?`,x,`Három felezési idő: kezdeti/2³.`, " g");
        n("independent-probability",`Két független esemény valószínűsége ${fmt(x/20)} és ${fmt(y/20)}. Mennyi az együttes valószínűség?`,x*y/400,`Független eseményeknél szorzunk: ${fmt(x/20)}×${fmt(y/20)}.`);
        n("serial-dilution",`Egy ${base*100} sejtes/ml tenyészetet kétszer egymás után tízszeresre hígítunk. Mennyi az új koncentráció?`,base,`Két tízszeres hígítás százszoros összhígítás.`, " sejt/ml");
      }else n("sample-total",`${x} mintacsoportban ${y} megfigyelés van, közülük csoportonként2 hiányzik. Hány érvényes megfigyelés marad?`,x*(y-2),`Csoportonként ${y-2}, összesen ${x}×${y-2}.`);
    }
  }
  return b.finish(id,title,333).questions.map(q=>({...q,difficulty:level}));
}
module.exports={make};
