/* Public fictional examples only: never personal applicant data. */
const {cvSamples}=require("./generate-job-seeker-templates.cjs");
const job=(employer,location,role,start,end,tasks,achievement)=>({employer,location,role,start,end,tasks,achievement});
const histories=[
  [
    job("Minta Villamos Kft. (fiktív)","Győr, Magyarország","Villanyszerelő","2021. március","Jelenleg",
      ["Lakások vezetékezését és szerelvényezését végeztem műszaki terv és munkavezetői egyeztetés alapján.","Hibakeresési méréseket végeztem, a megállapításokat és az elvégzett javításokat dokumentáltam."],
      "A rám bízott munkarészt ellenőrzött, rendezett állapotban adtam át."),
    job("Példa Szerelőműhely (fiktív)","Győr, Magyarország","Villanyszerelő-gyakornok","2019. szeptember","2021. február",
      ["Tapasztalt szerelő mellett készítettem elő az anyagokat és a munkaterületet.","Vezetékjelölést, egyszerű szerelési részfeladatokat és szerszámellenőrzést végeztem felügyelettel."],
      "Gyakorlatot szereztem a biztonságos munkasorrendben és a tervolvasásban.")
  ],
  [
    job("Minta Építő Kft. (fiktív)","Székesfehérvár, Magyarország","Kőműves","2020. június","Jelenleg",
      ["Falazást, vakolást és kisebb szerkezetjavításokat végeztem az építésvezető irányítása alapján.","Ellenőriztem a méreteket és szinteket; jeleztem az anyagigényt és a kivitelezési eltéréseket."],
      "A saját munkaszakaszom napi előrehaladását követhetően átadtam a munkavezetőnek."),
    job("Példa Felújítás Bt. (fiktív)","Székesfehérvár, Magyarország","Kőművessegéd","2018. július","2020. május",
      ["Előkészítettem a falazási és vakolási munkákhoz szükséges anyagokat.","Részt vettem bontási előkészítésben, felületjavításban és a munkaterület rendben tartásában."],
      "Fokozatosan önálló, ellenőrzött részfeladatokat kaptam.")
  ],
  [
    job("Minta Bútorműhely Kft. (fiktív)","Szeged, Magyarország","Asztalos","2022. február","Jelenleg",
      ["Szekrényeket és polcrendszereket készítettem bútorrajz és méretfelvétel alapján.","Elvégeztem a szerelési előkészítést, a helyszíni beépítést és az illesztések ellenőrzését."],
      "A beépítési és méretellenőrzési adatokat átadható munkalapon rögzítettem."),
    job("Példa Faipari Műhely (fiktív)","Szeged, Magyarország","Műhelymunkatárs","2019. szeptember","2022. január",
      ["Anyag-előkészítést, csiszolást és felület-előkészítést végeztem.","A műhelygépeket a betanulási és munkavédelmi szabályok szerint használtam."],
      "Gyakorlatot szereztem a pontos szabásban és a minőségi illesztésben.")
  ],
  [
    job("Minta Színek Kft. (fiktív)","Pécs, Magyarország","Festő-mázoló","2022. szeptember","Jelenleg",
      ["Glettelést, csiszolást, alapozást és belső falfestést végeztem felújítási helyszíneken.","Takarási tervet készítettem, ellenőriztem a felületeket és jeleztem az anyagszükségletet."],
      "A kész felületeket és a tiszta munkaterületet egyeztetett ellenőrzés után adtam át."),
    job("Példa Felületképző Műhely (fiktív)","Pécs, Magyarország","Festő szakmai gyakornok","2021. június","2022. augusztus",
      ["Festés előtti felület-előkészítést és takarást végeztem szakmai felügyelettel.","Megismertem az alapozók és festékek gyártói előírásait és a száradási idők jelentőségét."],
      "Az önálló munkavégzéshez szükséges alapeljárásokat begyakoroltam.")
  ],
  [
    job("Minta Víztechnika Kft. (fiktív)","Debrecen, Magyarország","Vízvezeték-szerelő","2020. szeptember","Jelenleg",
      ["Csővezetékeket és szerelvényeket szereltem, szivárgásokat vizsgáltam és javítottam.","A javítás előtt állapotfelmérést, utána működési ellenőrzést végeztem és munkalapot vezettem."],
      "Az ügyfélnek közérthetően elmondtam az elvégzett javítást és a következő teendőket."),
    job("Példa Gépészeti Műhely (fiktív)","Debrecen, Magyarország","Szerelő szakmai gyakornok","2019. június","2020. augusztus",
      ["Előkészítettem a csöveket, idomokat és a szerelési anyagokat.","Felügyelettel részt vettem szerelvénycserékben és a kész munkák ellenőrzésében."],
      "Gyakorlatot szereztem a pontos anyagazonosításban és a szerelési sorrendben.")
  ],
  [
    job("Minta Logisztika Kft. (fiktív)","Kecskemét, Magyarország","Raktáros","2023. január","Jelenleg",
      ["Áruátvételt, tételes ellenőrzést és komissiózást végeztem vonalkódolvasóval.","Rögzítettem az árumozgásokat, jeleztem a sérült csomagokat és részt vettem a leltározásban."],
      "A napi átadásoknál követhetően rögzítettem az eltéréseket és a függő tételeket."),
    job("Példa Üzlet (fiktív)","Kecskemét, Magyarország","Árufeltöltő","2021. március","2022. december",
      ["Átvétel után elhelyeztem az árut, ellenőriztem a címkéket és a polcrendet.","Figyeltem a lejárati időket és jeleztem a készlethiányt az üzletvezetőnek."],
      "Gyakorlatot szereztem a pontos készletellenőrzésben és a csapatmunkában.")
  ],
  [
    job("Minta Szolgáltató Kft. (fiktív)","Budapest, Magyarország","Ügyfélszolgálati munkatárs","2022. április","Jelenleg",
      ["Telefonos és írásos ügyfélmegkereséseket kezeltem, az ügyintézés lépéseit a rendszerben rögzítettem.","A saját hatáskörömön túli ügyeket a megfelelő kollégának továbbítottam, az ügyfelet tájékoztattam."],
      "A következő teendőket és határidőket egyértelműen dokumentáltam."),
    job("Példa Ügyfélpont (fiktív)","Budapest, Magyarország","Ügyfélkapcsolati asszisztens","2020. január","2022. március",
      ["Időpontokat egyeztettem és előkészítettem az ügyintézéshez szükséges dokumentumokat.","Tájékoztatást adtam az alapfolyamatokról és pontosan rögzítettem a megkereséseket."],
      "Gyakorlatot szereztem az udvarias, türelmes kapcsolattartásban.")
  ],
  [
    job("Minta Műszaki Kft. (fiktív)","Veszprém, Magyarország","Műszaki szakmai gyakornok","2026. június","2026. augusztus",
      ["Nyolchetes gyakorlaton alkatrészek nyilvántartásában és mérési feladatokban vettem részt felügyelettel.","Ellenőriztem a dokumentumok teljességét, a bizonytalan eredményeket a mentoromnak jeleztem."],
      "A gyakorlat végén rendezett mérési és nyilvántartási összefoglalót adtam át."),
    job("Példa Technikum – iskolai projekt (fiktív)","Veszprém, Magyarország","Műszaki projektcsapat tagja","2025. szeptember","2026. május",
      ["Műszaki dokumentációt és feladatnyilvántartást készítettem csapatban.","A csoporttal ellenőriztük a mérések és a rajzi követelmények összhangját."],
      "Megtanultam a feladatok és a dokumentáció következetes átadását.")
  ],
  [
    job("Saját gyakorlóprojekt (nem munkaviszony)","Szombathely, Magyarország","Irodai informatikai gyakorlat","2026. szeptember","Jelenleg",
      ["Minta rendelésnyilvántartást és dokumentumsablonokat készítettem a képzésen tanultak alapján.","Ellenőriztem a táblázatok adatbeviteli és összesítési lépéseit."],
      "A gyakorlóanyaggal bemutathatom a megszerzett alapismereteimet."),
    job("Minta Kereskedés Kft. (fiktív)","Szombathely, Magyarország","Eladó, adminisztratív részfeladatokkal","2019. február","2026. augusztus",
      ["Rendeléseket rögzítettem, készletet ellenőriztem és egyeztettem a vevőkkel.","Követtem a nyitott ügyeket és átadtam a függő feladatokat a kollégáknak."],
      "A pontos nyilvántartásban és a határidők követésében szerzett gyakorlatomat irodai munkában hasznosítanám.")
  ],
  [
    job("Minta Üzemeltetés Kft. (fiktív)","Miskolc, Magyarország","Karbantartó munkatárs","2019. szeptember","Jelenleg",
      ["Épületállapot-ellenőrzéseket, kisebb javításokat és eszköznyilvántartást végeztem.","Hibajegyeket vezettem, szakvállalkozókkal egyeztettem és jeleztem a jogosultságot igénylő feladatokat."],
      "A karbantartási teendőket és az elvégzett beavatkozásokat követhetően átadtam."),
    job("Példa Épületfenntartó Műhely (fiktív)","Miskolc, Magyarország","Karbantartó-segéd","2018. június","2019. augusztus",
      ["Szerszámokat és anyagokat készítettem elő, részt vettem alapvető állapotellenőrzésekben.","Felügyelettel kisebb szerelési és javítási részfeladatokat végeztem."],
      "Megtanultam felismerni a saját feladatom és a szakembert igénylő munka határát.")
  ]
];
const samples=cvSamples.map((s,i)=>({...s,jobs:histories[i],
  languages:s.languages.replace("középszint alatti önálló nyelvhasználat","önálló nyelvhasználat"),
  designLabel:["Színes szakmai portré","Európai idővonal","Modern fényképes"][s.style],
  photoNotice:"AI-illusztráció: nem valódi jelentkező fényképe."}));
module.exports={samples};
