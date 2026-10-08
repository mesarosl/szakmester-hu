const { builder, fmt } = require("./builder.cjs");
function make(id, title) {
  const b = builder(), n = b.numeric, a = b.add;
  for (let i = 1; i <= 180; i++) {
    const x = 2 + i % 19, y = 2 + Math.floor(i / 19) % 11, z = 3 + i % 13;
    if (id === "arithmetic") {
      n("plus", `Mennyi ${i + 12} + ${y}?`, i + 12 + y, `Összeadás: ${i + 12} + ${y} = ${i + 12 + y}.`);
      n("minus", `Mennyi ${i + 35} − ${x}?`, i + 35 - x, `Kivonás: ${i + 35} − ${x} = ${i + 35 - x}.`);
      n("times", `Mennyi ${x} × ${y}?`, x * y, `Szorzás: ${x} × ${y} = ${x * y}.`);
      n("divide", `Mennyi ${x * y} ÷ ${y}?`, x, `${x * y} / ${y} = ${x}.`);
      n("order", `Mennyi ${x} + ${y} × ${z}?`, x + y * z, `Előbb szorzunk: ${y * z}, utána hozzáadunk ${x}-t.`);
      n("change", `${i + 100} Ft-tal fizetsz egy ${i + 73} Ft-os tételért. Mennyi a visszajáró?`, 27, `${i + 100} − ${i + 73} = 27 Ft.`, " Ft");
      n("batch", `${y} doboz mindegyikében ${x} csavar van. Összesen hány csavar?`, x * y, `Dobozszám × darabszám: ${y} × ${x}.`);
      n("average", `Három mérés: ${i}, ${i + 3}, ${i + 6}. Mennyi az átlag?`, i + 3, `Az összeg osztva hárommal: ${3 * i + 9} / 3 = ${i + 3}.`);
      n("minutes", `${y} óra és ${x} perc összesen hány perc?`, 60 * y + x, `Egy óra 60 perc: ${y} × 60 + ${x}.`, " perc");
      n("remainder", `${x * y + 1} tárgyból ${y}-es csomagok készülnek. Hány tárgy marad teljes csomagon kívül?`, 1, `${x * y + 1} = ${x} × ${y} + 1.`);
    }
    if (id === "math") {
      n("equation", `Oldd meg: x + ${y} = ${i + y + 5}. Mennyi x?`, i + 5, `Mindkét oldalból kivonunk ${y}-t.`);
      n("product", `Oldd meg: ${y}x = ${y * x}. Mennyi x?`, x, `Mindkét oldalt elosztjuk ${y}-val.`);
      n("perimeter", `Egy téglalap oldalai ${x} cm és ${y} cm. Mennyi a kerülete?`, 2 * (x + y), `K = 2 × (${x} + ${y}).`, " cm");
      n("area", `Egy téglalap oldalai ${x} m és ${y} m. Mennyi a területe?`, x * y, `T = ${x} × ${y}.`, " m²");
      n("square", `Egy négyzet oldala ${i + 2} cm. Mennyi a kerülete?`, 4 * (i + 2), `Négy egyenlő oldal: 4 × ${i + 2}.`, " cm");
      n("triangle", `Egy háromszög két szöge ${20 + i % 50}° és ${30 + i % 30}°. Mennyi a harmadik?`, 180 - (20 + i % 50) - (30 + i % 30), `A háromszög belső szögeinek összege 180°.`, "°");
      n("sequence", `Folytasd a sorozatot: ${i}, ${i + y}, ${i + 2 * y}, …`, i + 3 * y, `Minden lépésben ${y}-t adunk hozzá.`);
      n("fraction", `Mennyi ${y * x} szám ${y}-ed része?`, x, `Az ${y}-ed részhez elosztunk ${y}-val.`);
      n("absolute", `Mennyi −${i + 7} abszolútértéke?`, i + 7, `Az abszolútérték a nullától mért nemnegatív távolság.`);
      n("volume", `Egy téglatest élei ${x} cm, ${y} cm és 2 cm. Mennyi a térfogata?`, 2 * x * y, `V = ${x} × ${y} × 2.`, " cm³");
      n("ratio", `Két mennyiség aránya 1:${y}. Az első ${x}. Mennyi a második?`, x * y, `A második az első ${y}-szorosa.`);
    }
    if (id === "percent") {
      const base = (i + 5) * 100, pct = [5, 10, 15, 20, 25, 30, 40, 50, 75][i % 9];
      n("part", `Mennyi ${base} ${pct}%-a?`, base * pct / 100, `${base} × ${pct} / 100 = ${base * pct / 100}.`);
      n("discount", `${base} Ft árból ${pct}% kedvezményt kapsz. Mennyi az új ár?`, base * (100 - pct) / 100, `A régi ár ${(100 - pct)}%-át fizeted.`, " Ft");
      n("rise", `${base} Ft ára ${pct}%-kal nő. Mennyi lesz az új ár?`, base * (100 + pct) / 100, `Új ár = ${base} × ${(100 + pct)} / 100.`, " Ft");
      n("ratio", `${base} darabból ${base * pct / 100} megfelelő. Ez hány százalék?`, pct, `Rész / egész × 100 = ${pct}%.`, "%");
      n("remaining", `${base} darab ${pct}%-a elfogyott. Hány darab maradt?`, base * (100 - pct) / 100, `A maradék a teljes mennyiség ${100 - pct}%-a.`);
      n("tax", `A nettó ár ${base} Ft, az áfa ebben a feladatban 20%. Mennyi a bruttó ár?`, base * 1.2, `Bruttó = nettó × 1,20. Ez számítási példa, nem adótanács.`, " Ft");
      n("original", `Egy mennyiség 10%-a ${i + 5}. Mennyi a teljes mennyiség?`, (i + 5) * 10, `10% az egész tizede, ezért tízzel szorzunk.`);
      n("points", `Egy arány ${pct}%-ról ${pct + 5}%-ra nő. Hány százalékponttal nőtt?`, 5, `Százalékpont-különbség: ${pct + 5} − ${pct} = 5.`, " százalékpont");
      n("double", `Egy ${base} Ft-os ár előbb 10%-kal nő, majd 10%-kal csökken. Mennyi a végső ár?`, base * 0.99, `${base} × 1,10 × 0,90 = ${base * 0.99}. Nem az eredeti ár.`, " Ft");
    }
    if (id === "physics") {
      n("speed", `Egyenletes mozgás: ${x * y} méter ${y} másodperc alatt. Mennyi a sebesség?`, x, `v = s/t = ${x * y}/${y}.`, " m/s");
      n("distance", `Egy test sebessége ${x} m/s, ideje ${y} s. Mekkora utat tesz meg egyenletesen?`, x * y, `s = v × t.`, " m");
      n("force", `Egy ${x} kg-os test gyorsulása ${y} m/s². Mennyi az eredő erő?`, x * y, `Newton II. törvénye: F = m × a.`, " N");
      n("ohm", `Egy ellenálláson ${x * y} V feszültség és ${y} A áram van. Mennyi az ellenállás?`, x, `Elméleti feladat: R = U/I. Ne végezz élő hálózaton mérést képzettség nélkül.`, " Ω");
      n("power", `Elméleti egyenáramú fogyasztó: ${x} V és ${y} A. Mennyi a teljesítmény?`, x * y, `P = U × I.`, " W");
      n("work", `Állandó ${x} N erő az irányában ${y} m elmozdulást okoz. Mennyi a munka?`, x * y, `W = F × s, ha az erő és az elmozdulás egyirányú.`, " J");
      n("frequency", `${y} másodperc alatt ${x * y} rezgés történik. Mennyi a frekvencia?`, x, `f = rezgésszám / idő.`, " Hz");
      n("density", `${x * y} g tömeg ${y} cm³ térfogatot foglal el. Mennyi a sűrűsége?`, x, `ρ = m/V.`, " g/cm³");
      n("weight", `${x} kg tömeg súlya mekkora, ha g = 10 m/s²?`, 10 * x, `G = m × g; itt a feladat g = 10 értékkel számol.`, " N");
      n("pressure", `${x * y} N erő ${y} m² felületen oszlik el. Mennyi az átlagos nyomás?`, x, `p = F/A.`, " Pa");
      n("energy", `Egy ${x * 100} W-os eszköz ${y} óráig működik. Mennyi az energiafogyasztása?`, x * y / 10, `Kilowattra váltva: ${fmt(x / 10)} × ${y}.`, " kWh");
      n("kmh", `Mennyi ${x * 5} m/s sebesség km/h-ban?`, x * 18, `m/s → km/h: szorzás 3,6-tal.`, " km/h");
    }
    if (id === "chemistry") {
      const atomic = 1 + i % 30, neutrons = 1 + Math.floor(i / 3) % 35, proton = 2 + i % 27;
      n("atom", `Egy semleges atom rendszáma ${atomic}. Hány elektronja van?`, atomic, `Semleges atomban az elektronok száma megegyezik a protonok számával.`);
      n("isotope", `Egy atomnak ${atomic} protonja és ${neutrons} neutronja van. Mennyi a tömegszám?`, atomic + neutrons, `Tömegszám = protonok + neutronok.`);
      n("neutron", `Rendszám: ${atomic}; tömegszám: ${atomic + neutrons}. Hány neutron van?`, neutrons, `Neutronok száma = tömegszám − rendszám.`);
      n("positive", `Egy ${proton} protonos ion töltése +1. Hány elektronja van?`, proton - 1, `Egy elektronnal kevesebb a protonok számánál.`);
      n("negative", `Egy ${proton} protonos ion töltése −1. Hány elektronja van?`, proton + 1, `Egy elektronnal több a protonok számánál.`);
      n("masspercent", `${i * 10} g oldat 10 tömegszázalék oldott anyagot tartalmaz. Mennyi ennek tömege?`, i, `Oldott anyag tömege = oldat tömege × 0,10.`, " g");
      n("solvent", `${i * 10} g oldatban ${i} g oldott anyag van. Hány gramm az oldószer?`, 9 * i, `Oldószer = oldat − oldott anyag.`, " g");
      n("water", `${i} darab H₂O-molekulában összesen hány hidrogénatom van?`, 2 * i, `Minden vízmolekulában két hidrogénatom van.`);
      n("carbon", `${i} darab CO₂-molekulában hány oxigénatom van?`, 2 * i, `Minden szén-dioxid-molekulában két oxigénatom van.`);
      n("ammonia", `${i} darab NH₃-molekulában hány atom van összesen?`, 4 * i, `Egy nitrogén- és három hidrogénatom: négy atom molekulánként.`);
      n("moles", `A moláris tömeg ${x} g/mol. Mennyi ${y} mol anyag tömege?`, x * y, `m = n × M.`, " g");
      n("concentration", `${x} mol anyag ${y} liter oldatban van. Mennyi a moláris koncentráció?`, x / y, `c = n/V = ${x}/${y} mol/l; az érték legfeljebb négy tizedesre kerekített.`, " mol/l");
    }
    if (id === "music") {
      const bars = i, bpm = 30 + i % 150, beats = [2, 3, 4, 6][i % 4];
      n("beats", `${bars} ütem 4/4-ben hány negyedütést jelent?`, bars * 4, `Ütemenként négy negyedütés.`);
      n("triple", `${bars} ütem 3/4-ben hány negyedütést jelent?`, bars * 3, `Ütemenként három negyedütés.`);
      n("eighth", `${bars} negyedhang időtartama hány nyolcadhanggal egyenlő?`, bars * 2, `Egy negyed két nyolcad időtartamával egyenlő.`);
      n("whole", `${bars} egész hang időtartama hány negyedhanggal egyenlő?`, bars * 4, `Egy egész hang négy negyed időtartamával egyenlő.`);
      n("half", `${bars} félhangértékű hang időtartama hány negyedhanggal egyenlő?`, bars * 2, `Itt a fél hangértékről, nem a félhangnyi hangközről van szó.`);
      n("tempo", `${bpm} BPM tempónál hány alapütés van két perc alatt?`, bpm * 2, `BPM = percenkénti alapütésszám.`);
      n("octave", `${x} oktávnyi emelkedés összesen hány félhang temperált hangolásban?`, x * 12, `Egy oktáv 12 félhangból áll.`);
      n("dotted", `${bars} pontozott félhang időtartama hány negyedhanggal egyenlő?`, bars * 3, `A pont a félhangérték két negyedéhez még egy negyedet ad.`);
      n("sixteenth", `${bars} negyedhang időtartama hány tizenhatod hanggal egyenlő?`, bars * 4, `Egy negyed négy tizenhatod időtartamával egyenlő.`);
      n("meter", `${bars} darab ${beats}/4-es ütem hány negyedütést tartalmaz?`, bars * beats, `A felső szám az ütemenkénti negyedütések száma.`);
      n("rests", `${bars} teljes 4/4-es szünetütem hány negyedütésnyi idő?`, bars * 4, `A szünet időtartamát is beleszámítjuk.`);
      n("semitone", `${x} egész hangnyi hangköz hány félhangnyi távolság?`, x * 2, `Egy egész hangnyi távolság két félhang.`);
    }
    if (id === "science") {
      n("microscope", `${x}× szemlencse és ${y}× tárgylencse mekkora össznagyítást ad?`, x * y, `Az optikai nagyításokat összeszorozzuk.`, "×");
      n("cells", `${x} sejt mindegyike egyszer kettéosztódik. Hány sejt lesz, veszteség nélkül?`, x * 2, `Minden kiinduló sejtből két utódsejt keletkezik.`);
      n("dna", `Egy kétszálú DNS-szakasz ${i + 10} bázispárt tartalmaz. Hány bázis van összesen a két szálban?`, 2 * (i + 10), `Egy bázispár két bázisból áll.`);
      n("celsius", `${i % 80} °C hány kelvin? Használd a 273,15 eltolást.`, i % 80 + 273.15, `T(K) = t(°C) + 273,15.`, " K");
      n("rain", `${i} mm csapadék hány liter vizet jelent 1 m²-en?`, i, `1 mm csapadék 1 m²-en 1 liter víz.`, " liter");
      n("lightminute", `A fény sebességét 300 000 km/s-nak véve mekkora utat tesz meg ${x} s alatt?`, x * 300000, `Út = sebesség × idő; a sebesség itt kerekített.`, " km");
      n("micron", `${i} mm hány mikrométer?`, i * 1000, `1 mm = 1000 μm.`, " μm");
      n("map", `1:1000 méretarányú térképen ${x} cm hány métert jelent a valóságban?`, x * 10, `1 cm a térképen 1000 cm, azaz 10 m.`);
      n("rotation", `Egy bolygó elméleti forgásideje ${x} óra. Hány óra ${y} ilyen nap?`, x * y, `Forgásidő × napok száma; ez modellfeladat.`, " óra");
      n("experiment", `${i + 10} azonos próba közül ${i} sikeres. Hány sikertelen próba volt?`, 10, `Összes próba − sikeres próba.`);
      n("genetics", `Egy ember testi sejtje normál esetben 46 kromoszómát tartalmaz. ${x} ilyen sejtben összesen hány kromoszóma van?`, 46 * x, `Sejtszám × 46; egyszerű számlálási feladat.`);
    }
  }
  return b.finish(id, title);
}
module.exports = { make };
