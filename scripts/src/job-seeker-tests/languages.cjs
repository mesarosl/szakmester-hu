const { builder } = require("./builder.cjs");
const labels = ["asztal","szék","könyv","toll","lámpa","táska","telefon","óra","ajtó","ablak","számítógép","kutya","macska","autó","kerékpár","virág","cipő","szerszám","doboz","kulcs","csésze","kabát","alma","esernyő","ház"];
// Singular countable nouns. Articles are explicit: no uncountable English nouns or Spanish stressed-a exceptions.
const nouns = {
  english: "table,a|chair,a|book,a|pen,a|lamp,a|bag,a|telephone,a|clock,a|door,a|window,a|computer,a|dog,a|cat,a|car,a|bicycle,a|flower,a|shoe,a|tool,a|box,a|key,a|cup,a|coat,a|apple,an|umbrella,an|house,a",
  german: "Tisch,m|Stuhl,m|Buch,n|Stift,m|Lampe,f|Tasche,f|Telefon,n|Uhr,f|Tür,f|Fenster,n|Computer,m|Hund,m|Katze,f|Auto,n|Fahrrad,n|Blume,f|Schuh,m|Werkzeug,n|Kiste,f|Schlüssel,m|Tasse,f|Mantel,m|Apfel,m|Regenschirm,m|Haus,n",
  french: "table,f|chaise,f|livre,m|stylo,m|lampe,f|sac,m|téléphone,m|horloge,f|porte,f|fenêtre,f|ordinateur,m|chien,m|chat,m|voiture,f|vélo,m|fleur,f|chaussure,f|outil,m|boîte,f|clé,f|tasse,f|manteau,m|pomme,f|parapluie,m|maison,f",
  spanish: "mesa,f|silla,f|libro,m|bolígrafo,m|lámpara,f|bolsa,f|teléfono,m|reloj,m|puerta,f|ventana,f|ordenador,m|perro,m|gato,m|coche,m|bicicleta,f|flor,f|zapato,m|herramienta,f|caja,f|llave,f|taza,f|abrigo,m|manzana,f|paraguas,m|casa,f",
  portuguese: "mesa,f|cadeira,f|livro,m|caneta,f|lâmpada,f|bolsa,f|telefone,m|relógio,m|porta,f|janela,f|computador,m|cão,m|gato,m|carro,m|bicicleta,f|flor,f|sapato,m|ferramenta,f|caixa,f|chave,f|chávena,f|casaco,m|maçã,f|guarda-chuva,m|casa,f",
  italian: "tavolo,il,un|sedia,la,una|libro,il,un|penna,la,una|lampada,la,una|borsa,la,una|telefono,il,un|orologio,l',un|porta,la,una|finestra,la,una|computer,il,un|cane,il,un|gatto,il,un|automobile,l',un'|bicicletta,la,una|fiore,il,un|scarpa,la,una|attrezzo,l',un|scatola,la,una|chiave,la,una|tazza,la,una|cappotto,il,un|mela,la,una|ombrello,l',un|casa,la,una",
  romanian: "masă,o|scaun,un|carte,o|pix,un|lampă,o|geantă,o|telefon,un|ceas,un|ușă,o|fereastră,o|calculator,un|câine,un|pisică,o|mașină,o|bicicletă,o|floare,o|pantof,un|instrument,un|cutie,o|cheie,o|ceașcă,o|palton,un|măr,un|umbrelă,o|casă,o",
  dutch: "tafel,de|stoel,de|boek,het|pen,de|lamp,de|tas,de|telefoon,de|klok,de|deur,de|raam,het|computer,de|hond,de|kat,de|auto,de|fiets,de|bloem,de|schoen,de|werktuig,het|doos,de|sleutel,de|kop,de|jas,de|appel,de|paraplu,de|huis,het",
  hungarian: "asztal|szék|könyv|toll|lámpa|táska|telefon|óra|ajtó|ablak|számítógép|kutya|macska|autó|kerékpár|virág|cipő|szerszám|doboz|kulcs|csésze|kabát|alma|esernyő|ház"
};
const titles = { english:"angol",german:"német",french:"francia",spanish:"spanyol",portuguese:"portugál",italian:"olasz",romanian:"román",dutch:"holland",hungarian:"magyar" };
const frames = {
  english: ["I see @ #.","You see @ #.","We see @ #.","They see @ #.","Here is @ #.","There is @ #.","This is @ #.","That is @ #.","Is this @ #?","Is that @ #?"],
  french: ["Je vois @ #.","Tu vois @ #.","Nous voyons @ #.","Ils voient @ #.","Voici @ #.","Voilà @ #.","C'est @ #.","Je cherche @ #.","Tu cherches @ #.","Nous cherchons @ #."],
  italian: ["Vedo @ #.","Vedi @ #.","Vediamo @ #.","Vedono @ #.","Ecco @ #.","Cerco @ #.","Cerchi @ #.","Cerchiamo @ #.","Cercano @ #.","Ho visto @ #."],
  spanish: ["Veo @ #.","Ves @ #.","Vemos @ #.","Ven @ #.","Busco @ #.","Buscas @ #.","Buscamos @ #.","Buscan @ #.","Aquí hay @ #.","Allí hay @ #."],
  portuguese: ["Vejo @ #.","Vês @ #.","Vemos @ #.","Veem @ #.","Procuro @ #.","Procuras @ #.","Procuramos @ #.","Procuram @ #.","Aqui está @ #.","Ali está @ #."],
  romanian: ["Văd @ #.","Vezi @ #.","Vedem @ #.","Vedeți @ #.","Ei văd @ #.","Caut @ #.","Cauți @ #.","Căutăm @ #.","Căutați @ #.","Ei caută @ #."],
  dutch: ["Ik zie @ #.","Jij ziet @ #.","Wij zien @ #.","Zij zien @ #.","Hier staat @ #.","Daar staat @ #.","Ik zoek @ #.","Jij zoekt @ #.","Wij zoeken @ #.","Zij zoeken @ #."],
  hungarian: ["Itt van @ #.","Ott van @ #.","Megvan @ #.","Hol van @ #?","Szép @ #.","Új @ #.","Régi @ #.","Kicsi @ #.","Nagy @ #.","Ez @ #.","Tiszta @ #.","Eltűnt @ #.","Előkerült @ #.","Milyen @ #?","Ismerős @ #.","Drága @ #.","Olcsó @ #.","Megmaradt @ #.","Megérkezett @ #.","Fontos @ #."],
  german: [["Hier ist @ #.","nom"],["Dort ist @ #.","nom"],["Das ist @ #.","nom"],["Ich sehe @ #.","acc"],["Du siehst @ #.","acc"],["Wir sehen @ #.","acc"],["Ich suche @ #.","acc"],["Wir sprechen von @ #.","dat"],["Ich stehe neben @ #.","dat"],["Du stehst neben @ #.","dat"]]
};
const units = {
  english:["zero","one","two","three","four","five","six","seven","eight","nine"],
  german:["null","eins","zwei","drei","vier","fünf","sechs","sieben","acht","neun"],
  french:["zéro","un","deux","trois","quatre","cinq","six","sept","huit","neuf"],
  spanish:["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve"],
  portuguese:["zero","um","dois","três","quatro","cinco","seis","sete","oito","nove"],
  italian:["zero","uno","due","tre","quattro","cinque","sei","sette","otto","nove"],
  romanian:["zero","unu","doi","trei","patru","cinci","șase","șapte","opt","nouă"],
  dutch:["nul","een","twee","drie","vier","vijf","zes","zeven","acht","negen"],
  hungarian:["nulla","egy","kettő","három","négy","öt","hat","hét","nyolc","kilenc"]
};
const teens = {
  english:["ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"],
  german:["zehn","elf","zwölf","dreizehn","vierzehn","fünfzehn","sechzehn","siebzehn","achtzehn","neunzehn"],
  french:["dix","onze","douze","treize","quatorze","quinze","seize","dix-sept","dix-huit","dix-neuf"],
  spanish:["diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve"],
  portuguese:["dez","onze","doze","treze","catorze","quinze","dezasseis","dezassete","dezoito","dezanove"],
  italian:["dieci","undici","dodici","tredici","quattordici","quindici","sedici","diciassette","diciotto","diciannove"],
  romanian:["zece","unsprezece","doisprezece","treisprezece","paisprezece","cincisprezece","șaisprezece","șaptesprezece","optsprezece","nouăsprezece"],
  dutch:["tien","elf","twaalf","dertien","veertien","vijftien","zestien","zeventien","achttien","negentien"],
  hungarian:["tíz","tizenegy","tizenkettő","tizenhárom","tizennégy","tizenöt","tizenhat","tizenhét","tizennyolc","tizenkilenc"]
};
const tens = {
  english:["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"],
  german:["","","zwanzig","dreißig","vierzig","fünfzig","sechzig","siebzig","achtzig","neunzig"],
  french:["","","vingt","trente","quarante","cinquante","soixante"],
  spanish:["","","veinte","treinta","cuarenta","cincuenta","sesenta","setenta","ochenta","noventa"],
  portuguese:["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"],
  italian:["","","venti","trenta","quaranta","cinquanta","sessanta","settanta","ottanta","novanta"],
  romanian:["","","douăzeci","treizeci","patruzeci","cincizeci","șaizeci","șaptezeci","optzeci","nouăzeci"],
  dutch:["","","twintig","dertig","veertig","vijftig","zestig","zeventig","tachtig","negentig"],
  hungarian:["","","húsz","harminc","negyven","ötven","hatvan","hetven","nyolcvan","kilencven"]
};
function numberWord(lang, n) {
  if (n < 10) return units[lang][n];
  if (n < 20) return teens[lang][n - 10];
  const t = Math.floor(n / 10), u = n % 10;
  if (lang === "french") {
    if (n >= 80) return n === 80 ? "quatre-vingts" : "quatre-vingt-" + numberWord(lang, n - 80);
    if (n >= 70) return n === 71 ? "soixante et onze" : "soixante-" + numberWord(lang, n - 60);
    return tens[lang][t] + (u ? (u === 1 ? " et " : "-") + units[lang][u] : "");
  }
  if (!u) return tens[lang][t];
  if (lang === "german") return (u === 1 ? "ein" : units[lang][u]) + "und" + tens[lang][t];
  if (lang === "dutch") return units[lang][u] + ([2,3].includes(u) ? "ën" : "en") + tens[lang][t];
  if (lang === "hungarian") return (t === 2 ? "huszon" : tens[lang][t]) + units[lang][u];
  if (lang === "italian") return ([1,8].includes(u) ? tens[lang][t].slice(0,-1) : tens[lang][t]) + (u === 3 ? "tré" : units[lang][u]);
  if (lang === "spanish") {
    if (t === 2) return ({22:"veintidós",23:"veintitrés",26:"veintiséis"})[n] || "veinti" + units[lang][u];
    return tens[lang][t] + " y " + units[lang][u];
  }
  return tens[lang][t] + (lang === "english" ? "-" : lang === "portuguese" ? " e " : " și ") + units[lang][u];
}
const subjects = {
  english:["I","You","He","We","You","They"],german:["ich","du","er","wir","ihr","sie (ők)"],
  french:["je","tu","il","nous","vous","ils"],italian:["io","tu","lui","noi","voi","loro"],
  spanish:["yo","tú","él","nosotros","vosotros","ellos"],portuguese:["eu","tu","ele","nós","vós","eles"],
  romanian:["eu","tu","el","noi","voi","ei"],dutch:["ik","jij","hij","wij","jullie","zij (ők)"],
  hungarian:["én","te","ő","mi","ti","ők"]
};
const verbs = {
  english:["work/works/worked/working","walk/walks/walked/walking","run/runs/ran/running","dance/dances/danced/dancing","read/reads/reading/to read","sing/sings/sang/singing","cook/cooks/cooked/cooking","swim/swims/swam/swimming","study/studies/studied/studying","learn/learns/learned/learning","travel/travels/travelled/travelling","sleep/sleeps/slept/sleeping"],
  german:["arbeite/arbeitest/arbeitet/arbeiten/arbeitet/arbeiten","komme/kommst/kommt/kommen/kommt/kommen","lerne/lernst/lernt/lernen/lernt/lernen","wohne/wohnst/wohnt/wohnen/wohnt/wohnen","spiele/spielst/spielt/spielen/spielt/spielen","gehe/gehst/geht/gehen/geht/gehen","singe/singst/singt/singen/singt/singen","lese/liest/liest/lesen/lest/lesen","schlafe/schläfst/schläft/schlafen/schlaft/schlafen","bleibe/bleibst/bleibt/bleiben/bleibt/bleiben","tanze/tanzt/tanzt/tanzen/tanzt/tanzen","schreibe/schreibst/schreibt/schreiben/schreibt/schreiben"],
  french:["travaille/travailles/travaille/travaillons/travaillez/travaillent","marche/marches/marche/marchons/marchez/marchent","parle/parles/parle/parlons/parlez/parlent","chante/chantes/chante/chantons/chantez/chantent","danse/danses/danse/dansons/dansez/dansent","lis/lis/lit/lisons/lisez/lisent","écris/écris/écrit/écrivons/écrivez/écrivent","viens/viens/vient/venons/venez/viennent","reste/restes/reste/restons/restez/restent","dors/dors/dort/dormons/dormez/dorment","joue/joues/joue/jouons/jouez/jouent","regarde/regardes/regarde/regardons/regardez/regardent"],
  italian:["lavoro/lavori/lavora/lavoriamo/lavorate/lavorano","cammino/cammini/cammina/camminiamo/camminate/camminano","parlo/parli/parla/parliamo/parlate/parlano","canto/canti/canta/cantiamo/cantate/cantano","ballo/balli/balla/balliamo/ballate/ballano","leggo/leggi/legge/leggiamo/leggete/leggono","scrivo/scrivi/scrive/scriviamo/scrivete/scrivono","vengo/vieni/viene/veniamo/venite/vengono","resto/resti/resta/restiamo/restate/restano","dormo/dormi/dorme/dormiamo/dormite/dormono","gioco/giochi/gioca/giochiamo/giocate/giocano","guardo/guardi/guarda/guardiamo/guardate/guardano"],
  spanish:["trabajo/trabajas/trabaja/trabajamos/trabajáis/trabajan","camino/caminas/camina/caminamos/camináis/caminan","hablo/hablas/habla/hablamos/habláis/hablan","canto/cantas/canta/cantamos/cantáis/cantan","bailo/bailas/baila/bailamos/bailáis/bailan","leo/lees/lee/leemos/leéis/leen","escribo/escribes/escribe/escribimos/escribís/escriben","vengo/vienes/viene/venimos/venís/vienen","miro/miras/mira/miramos/miráis/miran","duermo/duermes/duerme/dormimos/dormís/duermen","juego/juegas/juega/jugamos/jugáis/juegan","estudio/estudias/estudia/estudiamos/estudiáis/estudian"],
  portuguese:["trabalho/trabalhas/trabalha/trabalhamos/trabalhais/trabalham","ando/andas/anda/andamos/andais/andam","falo/falas/fala/falamos/falais/falam","canto/cantas/canta/cantamos/cantais/cantam","danço/danças/dança/dançamos/dançais/dançam","leio/lês/lê/lemos/ledes/leem","escrevo/escreves/escreve/escrevemos/escreveis/escrevem","venho/vens/vem/vimos/vindes/vêm","olho/olhas/olha/olhamos/olhais/olham","durmo/dormes/dorme/dormimos/dormis/dormem","jogo/jogas/joga/jogamos/jogais/jogam","estudo/estudas/estuda/estudamos/estudais/estudam"],
  romanian:["lucrez/lucrezi/lucrează/lucrăm/lucrați/lucrează","merg/mergi/merge/mergem/mergeți/merg","vorbesc/vorbești/vorbește/vorbim/vorbiți/vorbesc","cânt/cânți/cântă/cântăm/cântați/cântă","dansez/dansezi/dansează/dansăm/dansați/dansează","citesc/citești/citește/citim/citiți/citesc","scriu/scrii/scrie/scriem/scrieți/scriu","vin/vii/vine/venim/veniți/vin","privesc/privești/privește/privim/priviți/privesc","dorm/dormi/doarme/dormim/dormiți/dorm","joc/joci/joacă/jucăm/jucați/joacă","învăț/înveți/învață/învățăm/învățați/învață"],
  dutch:["werk/werkt/werkt/werken/werken/werken","loop/loopt/loopt/lopen/lopen/lopen","praat/praat/praat/praten/praten/praten","zing/zingt/zingt/zingen/zingen/zingen","dans/danst/danst/dansen/dansen/dansen","lees/leest/leest/lezen/lezen/lezen","schrijf/schrijft/schrijft/schrijven/schrijven/schrijven","kom/komt/komt/komen/komen/komen","kijk/kijkt/kijkt/kijken/kijken/kijken","slaap/slaapt/slaapt/slapen/slapen/slapen","speel/speelt/speelt/spelen/spelen/spelen","leer/leert/leert/leren/leren/leren"],
  hungarian:["dolgozok/dolgozol/dolgozik/dolgozunk/dolgoztok/dolgoznak","megyek/mész/megy/megyünk/mentek/mennek","tanulok/tanulsz/tanul/tanulunk/tanultok/tanulnak","olvasok/olvasol/olvas/olvasunk/olvastok/olvasnak","írok/írsz/ír/írunk/írtok/írnak","énekelek/énekelsz/énekel/énekelünk/énekeltek/énekelnek","táncolok/táncolsz/táncol/táncolunk/táncoltok/táncolnak","maradok/maradsz/marad/maradunk/maradtok/maradnak","nézek/nézel/néz/nézünk/néztek/néznek","kérek/kérsz/kér/kérünk/kértek/kérnek","várok/vársz/vár/várunk/vártok/várnak","beszélek/beszélsz/beszél/beszélünk/beszéltek/beszélnek"]
};
function article(lang, row, indefinite, grammaticalCase) {
  const [word, gender, indef] = row;
  if (lang === "english") return indefinite ? gender : "the";
  if (lang === "italian") return indefinite ? indef : gender;
  if (lang === "romanian") return gender;
  if (lang === "dutch") return indefinite ? "een" : gender;
  if (lang === "hungarian") return /^[aáeéiíoóöőuúüű]/i.test(word) ? "az" : "a";
  if (lang === "german") {
    const forms = indefinite ? {nom:{m:"ein",f:"eine",n:"ein"},acc:{m:"einen",f:"eine",n:"ein"},dat:{m:"einem",f:"einer",n:"einem"}} : {nom:{m:"der",f:"die",n:"das"},acc:{m:"den",f:"die",n:"das"},dat:{m:"dem",f:"der",n:"dem"}};
    return forms[grammaticalCase][gender];
  }
  if (lang === "french") return indefinite ? (gender === "m" ? "un" : "une") : (/^[aàâeéèêiîoôuûh]/i.test(word) ? "l'" : gender === "m" ? "le" : "la");
  if (lang === "spanish") return indefinite ? (gender === "m" ? "un" : "una") : (gender === "m" ? "el" : "la");
  return indefinite ? (gender === "m" ? "um" : "uma") : (gender === "m" ? "o" : "a");
}
const pools = {
  english:["a","an","the","some","any"],german:["der","die","das","den","dem","ein","eine","einen","einem","einer"],
  french:["le","la","l'","les","un","une","des"],italian:["il","lo","la","l'","un","uno","una","un'"],
  spanish:["el","la","los","las","un","una","unos","unas"],portuguese:["o","a","os","as","um","uma","uns","umas"],
  romanian:["un","o","unei","unui"],dutch:["de","het","een","geen"],hungarian:["a","az","egy","egyik"]
};
const hungarianSpelling = [
  ["Melyik a helyesen írt szó? (jelentése: elkerülhetetlenül szükséges)","muszáj",["muszály","muszájj","musáj"]],
  ["Melyik a helyesen írt földrajzi köznév?","folyó",["fojó","follyó","follyóó"]],
  ["Melyik a helyesen írt mértékegységnév?","kilogramm",["kilógramm","kilogram","killogramm"]],
  ["Melyik a helyesen írt határozószó? (magasabb helyre utal)","feljebb",["feljeb","felljebb","felyebb"]],
  ["Melyik a helyesen írt szó? (személyneveknek nincs szerepe)","szabály",["szabáj","szabálly","szabájj"]],
  ["Melyik a helyesen írt szó? (az órán olvasható)","időpont",["idő pont","idöpont","időppont"]],
  ["Melyik a helyesen írt szó? (testtömeghez kapcsolódó fogalom)","súly",["súj","sully","sújly"]],
  ["Melyik a helyesen írt szó? (várható baj vagy kockázat)","veszély",["veszéj","veszélly","veszéjj"]],
  ["Melyik a helyesen írt szó? (tiszta levegő áramlása)","szellő",["szelő","szellö","szellőő"]],
  ["Melyik a helyesen írt szó? (beleegyező nyilatkozat)","jóváhagyás",["jóvá hagyás","jóvahagyás","jóváhaggás"]],
  ["Melyik a helyesen írt szó? (számokkal kapcsolatos művelet)","számítás",["számitás","számittás","számmítás"]],
  ["Melyik a helyesen írt szó? (eszköz, amellyel mérünk)","mérőeszköz",["mérő eszköz","méröeszköz","mérrőeszköz"]],
  ["Melyik a helyesen írt szó? (a terméket ellenőrző személy)","minőségellenőr",["minőség ellenőr","minöségellenőr","minőségelenőr"]],
  ["Melyik a helyesen írt szó? (állás betöltésére küldött irat)","önéletrajz",["önélet rajz","önéletralyz","önéletrajzz"]],
  ["Melyik a helyesen írt szó? (munkavégzés helyszíne)","munkahely",["munka hely","munkahéj","munkahej"]],
  ["Melyik a helyesen írt szó? (adatok megóvása)","adatvédelem",["adat védelem","adatvéddlem","adatvédelemm"]],
  ["Melyik a helyesen írt szó? (a másik embert megbecsülő)","tiszteletteljes",["tisztelet teljes","tiszteleteljes","tisztelettelyes"]],
  ["Melyik a helyesen írt szó? (önállóan is használható mértékegységnév)","milliméter",["miliméter","milliméterr","millíméter"]],
  ["Melyik a helyesen írt szó? (nem későbbi időre utal)","azonnal",["azonnnal","azonnnalh","azonnall"]],
  ["Melyik a helyesen írt szó? (a jövőben dolgozni szeretne)","jelentkezés",["jelent kezés","jelentkkezés","jelentkezéss"]],
  ["Egészítsd ki: ___ még nem tudjuk az eredményt.","Egyelőre",["Egyenlőre","Egyelöre","Egylőre"]],
  ["Egészítsd ki: A két deszkát ___ hosszúra vágták.","egyenlő",["egyelő","egyenlö","eggyenlő"]],
  ["Egészítsd ki: A feladatot ___ kell kezdeni, nem halogatni.","el kell",["elkell","elkel","ell kell"]],
  ["Egészítsd ki: A kollégák ___ dolgoztak a feladaton.","együtt",["együt","eggyütt","eggyüt"]],
  ["Egészítsd ki: Kérlek, ___ a hiányzó adatot!","pótold",["pótóld","póttold","pottold"]],
  ["Egészítsd ki: A munkát ___ ellenőriztük.","kétszer",["két szer","kéttszzer","kéttszer"]],
  ["Egészítsd ki: Az óra szerint ___ van.","tíz óra",["tiz óra","tízz óra","tízóra"]],
  ["Egészítsd ki: A menet ___ van a tervrajzon.","feltüntetve",["feltüntettve","fel tüntetve","feltűntetve"]],
  ["Egészítsd ki: A mérést ___ végeztük el.","pontosan",["pontossan","pontosann","pontossann"]],
  ["Egészítsd ki: A ___ betartása fontos.","határidő",["határ idő","határidö","határridő"]]
];
function make(lang, title) {
  const b = builder(), entries = nouns[lang].split("|").map(x => x.split(","));
  if (lang === "hungarian") for (const [prompt,answer,wrong] of hungarianSpelling) {
    b.add("helyesiras",prompt,answer,wrong,`Ebben a szövegkörnyezetben a helyes írásmód: ${answer}.`);
  }
  for (let j = 0; j < entries.length; j++) {
    const row = entries[j], word = row[0];
    for (let f = 0; f < frames[lang].length; f++) {
      for (const indef of (["hungarian","romanian"].includes(lang) ? [lang === "romanian"] : [false,true])) {
        const source = frames[lang][f], grammaticalCase = Array.isArray(source) ? source[1] : null;
        const sentence = (Array.isArray(source) ? source[0] : source).replace("@","___").replace("#",word);
        const correct = article(lang,row,indef,grammaticalCase);
        const restriction = lang === "romanian" ? "határozatlan" : indef ? "határozatlan" : "határozott";
        const distractors = pools[lang].filter(x => x !== correct && (
          restriction === "határozott" && lang === "english" ? !["some","any"].includes(x) : true));
        // English 'the' needs three other choices; 'some' is not a definite article.
        if (distractors.length < 3) distractors.push("some","any");
        b.add("article-"+f, `Egészítsd ki ${restriction} névelővel (${titles[lang]}): ${sentence}`, correct, distractors,
          `A megadott névelőtípus és mondat szerint: ${correct}. Szójelentés: ${labels[j]}.`);
      }
    }
    // The answer must match the supplied meaning; misspellings are generated, not alternative dialect spellings.
    if (lang !== "hungarian") {
      const mid = Math.floor(word.length / 2);
      b.add("spelling", `Melyik a(z) „${labels[j]}” jelentésű ${titles[lang]} szó helyesen írt szótári alakja?`,
        word, [word.slice(0,mid)+word[mid]+word.slice(mid),word+"zz",word.slice(0,mid)+"x"+word.slice(mid+1)],
        `A keresett szótári alak: ${word}.`);
    }
  }
  for (let i = 1; i <= 98; i++) {
    const target = numberWord(lang,i), other = [i === 1 ? 99 : i - 1,i + 1,i === 98 ? 1 : i + 2].map(x => numberWord(lang,x));
    const qualifier = lang === "romanian" ? " (önálló hímnemű számnév)" : lang === "portuguese" ? " (európai portugál)" : lang === "french" ? " (hagyományos írásmód)" : "";
    b.add("number-write", `Melyik ${titles[lang]} számnév jelenti ezt: ${i}?${qualifier}`, target, other, `${i} = ${target}.`);
    b.add("number-read", `Mennyi a(z) „${target}” ${titles[lang]} számnév értéke?`, String(i), [String(i === 1 ? 99 : i-1),String(i+1),String(i+2)], `${target} = ${i}.`);
    b.add("number-next", `Melyik ${titles[lang]} számnév következik közvetlenül a(z) „${target}” után?${qualifier}`,
      numberWord(lang,i+1),[target,numberWord(lang,i===98?1:i+2),numberWord(lang,i===1?99:i-1)], `A következő szám ${i+1}: ${numberWord(lang,i+1)}.`);
    b.add("number-before", `Melyik ${titles[lang]} számnév áll közvetlenül a(z) „${numberWord(lang,i+1)}” előtt?${qualifier}`,
      target, other, `A megelőző szám ${i}: ${target}.`);
    b.add("number-add", `Írott ${titles[lang]} számnevet válassz: ${i} + 1 = ___${qualifier}`,
      numberWord(lang,i+1),[target,numberWord(lang,i===98?1:i+2),numberWord(lang,i===1?99:i-1)], `${i} + 1 = ${i+1}, szóval ${numberWord(lang,i+1)}.`);
  }
  for (const verb of verbs[lang]) {
    const forms = verb.split("/");
    for (let p = 0; p < 6; p++) {
      const answer = lang === "english" ? forms[p === 2 ? 1 : 0] : forms[p];
      const pool = [...new Set(forms)];
      // Dutch present-tense paradigms have three forms; infinitive 'te ...' is not a finite answer.
      if (pool.length < 4) pool.push(lang === "dutch" ? "te "+forms[3] : forms[0]+"zz");
      if (pool.length < 4) pool.push(forms[0]+"zz");
      const subject = lang === "french" && p === 0 && /^[aàâeéèêiîoôuûh]/i.test(answer) ? "j'" : subjects[lang][p];
      b.add("verb", `Jelen idő, kijelentő mód (${titles[lang]}): ${subject} ___ . Az ige egyik alakja: ${forms[lang === "english" ? 0 : 3]}.`,
        answer,pool.filter(x => x !== answer),`A megadott alannyal jelen időben: ${answer}.`);
    }
  }
  if (lang === "romanian") {
    // Romanian's indefinite-only noun frames have 250 rather than 500 questions.
    for (let i = 1; i <= 98; i++) {
      b.add("number-double", `Melyik román számnév a(z) ${i} − 1 eredménye? (önálló hímnemű alak)`,numberWord(lang,i-1),
        [numberWord(lang,i),numberWord(lang,i+1),numberWord(lang,i===98?1:i+2)],`${i} − 1 = ${i-1}: ${numberWord(lang,i-1)}.`);
      b.add("number-order", `Román számnév: a(z) „${numberWord(lang,i)}” hányat jelent, ha még egyet hozzáadunk?`,String(i+1),
        [String(i),String(i+2),String(i===1?99:i-1)],`${i} + 1 = ${i+1}.`);
      b.add("number-zero", `Románul kiírt eredmény: ${i} + 0 = ___ (önálló hímnemű alak)`,numberWord(lang,i),
        [numberWord(lang,i-1),numberWord(lang,i+1),numberWord(lang,i===98?0:i+2)],`Nulla hozzáadása nem változtatja meg a számot: ${numberWord(lang,i)}.`);
    }
  }
  return b.finish(lang,title);
}
module.exports = { make, numberWord, article, nouns };
