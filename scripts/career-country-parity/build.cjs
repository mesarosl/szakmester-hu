const fs=require('node:fs'),path=require('node:path'),sharp=require('../node_modules/sharp');
const markets=require('./markets.cjs'),source='artifacts/szakmester/public/',output='generated-artifacts/career-country-parity';
const slug=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const names={at:'osterreich',de:'deutschland',ro:'romania',pl:'polska',nl:'nederland',hr:'hrvatska',rs:'srbija',rsCyr:'srbija-cirilica',si:'slovenija',ba:'bosna-i-hercegovina',me:'crna-gora',mk:'severna-makedonija'};
const subjects={de:['bewerbung','arbeitssuchende','lebenslauf','praxis-tests'],ro:['recrutare','caut-loc-de-munca','curriculum-vitae','teste-practice'],pl:['rekrutacja','szukam-pracy','zyciorys','testy-praktyczne'],nl:['werving','werkzoekenden','cv','oefentests'],hr:['zaposljavanje','trazim-posao','zivotopis','testovi'],sl:['zaposlovanje','iscem-delo','zivljenjepis','preizkusi'],bs:['zaposljavanje','trazim-posao','biografija','testovi'],sr:['zaposljavanje','trazim-posao','biografija','testovi'],'sr-Cyrl':['zaposljavanje','trazim-posao','biografija','testovi'],cnr:['zaposljavanje','trazim-posao','biografija','testovi'],mk:['vrabotuvanje','baram-rabota','biografija','testovi']};
function put(site,name,bytes){let file=output+'/sites/'+site+'/'+name;fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes);}
function putFachPublic(name,bytes){const file='artifacts/fachmeister/public/'+name;fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes);}
(async()=>{
 if(process.argv.includes('--fach-only-staged')){
  const site='fachmeister',stage='career-country-parity-staging';
  fs.rmSync(output+'/sites/'+site+'/'+stage,{recursive:true,force:true});
  const categories=['arithmetic','math','percent','physics','chemistry','practice','behavior','music','science','logic','mixed','english','german','italian','romanian','hungarian','dutch','french','spanish','portuguese'];
  const translatedBankRoot='generated-artifacts/at-de-parity/questions/banks';
  const translatedManifestPath=translatedBankRoot+'/manifest.json';
  const sourceModules=['job-seeker-toolkit-v1.js','job-seeker-tests-ui-v1.js','job-seeker-layout-v1.js'];
  const publicMarkets=[];
  for(const country of ['at','de']){
   const folder='career/'+country+'/';
   const manifest=JSON.parse(fs.readFileSync(output+'/locales/de/resources.json','utf8'));
   manifest.brand='Fachmeister.eu';
   for(const [kind,items] of [['cv',manifest.cv],['letter',manifest.letters]]){
    for(const [index,item] of items.entries()){
     const basename=path.basename(item.pdf||item.preview||'');
     const sourcePath=source+'job-seeker-resources/'+basename;
     if(fs.existsSync(sourcePath)){
      const target='job-seeker-resources/'+country+'/'+basename;
      const bytes=fs.readFileSync(sourcePath);
      put(site,stage+'/'+target,bytes);putFachPublic(target,bytes);
      if(item.pdf)item.pdf=target;if(item.preview)item.preview=target;
      for(const key of ['legacyPdf','legacyPreview','docx','doc','rtf'])if(item[key]){
       const file=path.basename(item[key]),src=source+'job-seeker-resources/'+file;
       if(fs.existsSync(src)){const dest='job-seeker-resources/'+country+'/'+file;const data=fs.readFileSync(src);put(site,stage+'/'+dest,data);putFachPublic(dest,data);item[key]=dest;}
      }
     }
     item.sourceKind=kind;item.sampleNumber=index+1;
    }
   }
   const resourcePath=folder+'resources.json';
   put(site,stage+'/'+resourcePath,JSON.stringify(manifest));putFachPublic(resourcePath,JSON.stringify(manifest));
    const testsPath='job-seeker-tests/manifest.json';
   for(const module of sourceModules){
    const bytes=fs.readFileSync(output+'/locales/de/'+module);
    put(site,stage+'/'+folder+module,bytes);putFachPublic(folder+module,bytes);
   }
   const countryName=country==='at'?'Österreich':'Deutschland';
   publicMarkets.push({country,locale:'de',tag:country==='at'?'de-AT':'de-DE',domain:'fachmeister.eu',brand:'Fachmeister.eu',path:'/'+country+'/arbeitssuchende',config:{
    country,locale:'de',domain:'fachmeister.eu',brand:'Fachmeister.eu',workerPath:'/'+country+'/arbeitssuchende',
     resourcesManifest:resourcePath,testsManifest:testsPath,registrationUrl:'/registration.php?role=worker&country='+country,
    countryName
   }});
  }
   for(const id of categories){
    const stale='artifacts/fachmeister/public/job-seeker-tests/'+id+'-levels-v2.json';
    if(fs.existsSync(stale)){
     const bank=JSON.parse(fs.readFileSync(stale,'utf8'));
     // Do not delete the canonical German banks installed by the country port.
     if(bank.locale==='hu')fs.unlinkSync(stale);
    }
   }
   const staleManifest='artifacts/fachmeister/public/job-seeker-tests/manifest.json';
   if(fs.existsSync(staleManifest))fs.unlinkSync(staleManifest);
   let translatedTests=null,bankAssets=[];
   if(fs.existsSync(translatedManifestPath)){
    translatedTests=JSON.parse(fs.readFileSync(translatedManifestPath,'utf8'));
    const ids=(translatedTests.categories||[]).map(item=>item.id);
    if(translatedTests.version!==2||translatedTests.questionCount!==35||translatedTests.secondsPerQuestion!==18||
      categories.length!==ids.length||!categories.every(id=>ids.includes(id)))throw new Error('German question manifest is not a complete 20-category v2 manifest.');
    for(const category of translatedTests.categories){
     const relative=String(category.file||'');
     const from=path.join(translatedBankRoot,path.basename(relative));
     const target='job-seeker-tests/'+path.basename(relative);
     if(!fs.existsSync(from))throw new Error('Missing translated question bank: '+from);
     const bank=JSON.parse(fs.readFileSync(from,'utf8'));
     if(bank.id!==category.id||!Array.isArray(bank.questions)||bank.questions.length!==999||
       !bank.questions.every(q=>q&&typeof q.id==='string'&&typeof q.prompt==='string'&&Array.isArray(q.options)&&q.options.length===4&&typeof q.answer==='string'&&q.options.includes(q.answer)&&typeof q.explanation==='string'))throw new Error('Invalid original-ID German question bank: '+category.id);
     const data=fs.readFileSync(from);
      put(site,stage+'/'+target,data);putFachPublic(target,data);
     category.file=target;category.count=999;bankAssets.push(target);
    }
    const manifestBytes=JSON.stringify(translatedTests);
    put(site,stage+'/job-seeker-tests/manifest.json',manifestBytes);
    putFachPublic('job-seeker-tests/manifest.json',manifestBytes);
    bankAssets.unshift('job-seeker-tests/manifest.json');
   }
   const quizEngine=fs.readFileSync(source+'js/job-seeker-tests-engine-v1.js','utf8')
    .replace('Biztonságos véletlenválasztás nem érhető el ebben a böngészőben.','Sichere Zufallsauswahl ist in diesem Browser nicht verfügbar.')
    .replace('A kérdésbank hiányos.','Der Fragenkatalog ist unvollständig.')
    .replace('Érvénytelen tesztkérdés.','Die Testfrage ist ungültig.');
   const quizAccount=fs.readFileSync(source+'js/job-seeker-quiz-account-v1.js','utf8')
    .replace('A fiókhoz mentett teszt nem érhető el.','Der deinem Konto zugeordnete Test ist nicht verfügbar.')
    .replace('Fiókhoz mentett tesztet kérek. A válaszokat a szerver ellenőrzi; az eredmény alapból privát.','Test im Konto speichern. Antworten werden serverseitig geprüft; das Ergebnis bleibt standardmäßig privat.')
    .replace('Fiók ellenőrzése…','Konto wird geprüft …')
    .replace('Belépés / saját eredmények (új ablak)','Anmelden / eigene Ergebnisse')
    .replace('Bejelentkezve: ','Angemeldet: ')
    .replace('A profilodon csak külön közzétett eredmény látszik.','In deinem Profil erscheinen nur ausdrücklich freigegebene Ergebnisse.')
    .replace('Fiókhoz mentéshez lépj be a munkakeresői fiókodba. Névtelenül továbbra is gyakorolhatsz.','Melde dich an, um Ergebnisse zu speichern. Du kannst weiterhin anonym üben.')
    .replace('Névtelen gyakorlás továbbra is elérhető.','Anonymes Üben bleibt möglich.')
    .replace("url('teszteredmenyek.php')","url('testergebnisse.html?country='+(location.pathname.toLowerCase().includes('/de/')?'DE':'AT'))")
    .replace("resultsUrl:url('teszteredmenyek.php')","resultsUrl:url('testergebnisse.html?country='+(location.pathname.toLowerCase().includes('/de/')?'DE':'AT'))");
   const staticFiles=[
   ['js/career-country-parity-loader-v1.js',fs.readFileSync(__dirname+'/career-country-parity-loader-v1.js')],
   ['js/career-country-parity-bootstrap-v1.js',fs.readFileSync(__dirname+'/career-country-parity-bootstrap-v1.js')],
    ['js/job-seeker-tests-engine-v1.js',Buffer.from(quizEngine)],
    ['js/job-seeker-quiz-account-v1.js',Buffer.from(quizAccount)],
   ...['job-seeker-toolkit-v1.css','job-seeker-layout-v1.css','job-seeker-tests-v1.css'].map(name=>['css/'+name,fs.readFileSync(source+'css/'+name)]),
   ['data/career-country-parity.json',Buffer.from(JSON.stringify(publicMarkets))]
  ];
  for(const [name,data] of staticFiles){put(site,stage+'/'+name,data);putFachPublic(name,data);}
   let workerSearchSource=fs.readFileSync(source+'js/worker-search-live-v1.js','utf8')
   .replace('const route = "/munkat-keresok";','const route = () => /(?:^|\\/)(at|de)\\/arbeitssuchende$/.test(location.pathname.replace(/\\/+$/, "")) ? location.pathname.replace(/\\/+$/, "") : "/__inactive__";')
    .replace(/const counties = \[[^\n]+\];/,'const counties = location.pathname.startsWith("/de/") ? ["Baden-Württemberg","Bayern","Berlin","Brandenburg","Bremen","Hamburg","Hessen","Mecklenburg-Vorpommern","Niedersachsen","Nordrhein-Westfalen","Rheinland-Pfalz","Saarland","Sachsen","Sachsen-Anhalt","Schleswig-Holstein","Thüringen"] : ["Burgenland","Kärnten","Niederösterreich","Oberösterreich","Salzburg","Steiermark","Tirol","Vorarlberg","Wien"];')
   .replaceAll('path() === route','path() === route()')
   .replaceAll('`#${route}${suffix}`','`#${route()}${suffix}`')
    .replace('A kiválasztott szakma típusa','Art der Fachauswahl')
    .replace('Keresett szakma','Gesuchtes Gewerk')
    .replace('Tapasztalati szakma','Erfahrung in diesem Gewerk')
    .replaceAll('Ház & Lakás','Haus & Wohnen').replaceAll('Egyéb szolgáltatások','Weitere Leistungen')
    .replaceAll('Teljes munkaidő','Vollzeit').replaceAll('Részmunkaidő','Teilzeit').replaceAll('Mellékállás','Nebenberuflich').replaceAll('Alkalmi munka','Gelegenheitsarbeit')
    .replaceAll('Keresett szakma','Gesuchtes Gewerk').replaceAll('Tapasztalati szakma','Erfahrungsgewerk')
    .replaceAll('Egyéb munkakereső','Andere Arbeitssuchende').replaceAll('Tanuló','In Ausbildung').replaceAll('Nyugdíjas','Pensioniert')
    .replaceAll('Alkategóriák betöltése…','Untergewerke werden geladen …').replaceAll('Előbb válasszon kategóriát','Wählen Sie zuerst ein Gewerk')
    .replaceAll('Az alkategóriák nem tölthetők be.','Untergewerke konnten nicht geladen werden.')
    .replaceAll('Hibás alkategóriaadat.','Die Untergewerke-Daten sind ungültig.')
    .replaceAll('Bármely alkategória','Alle Untergewerke').replaceAll('Nincs alkategória','Keine Untergewerke')
    .replaceAll('Nem tölthető be','Nicht verfügbar').replaceAll('Kategóriák betöltése…','Gewerke werden geladen …')
    .replaceAll('Országok betöltése…','Länder werden geladen …')
    .replaceAll('A kategóriák vagy országok nem tölthetők be.','Gewerke oder Länder konnten nicht geladen werden.')
    .replaceAll('Hibás szűrőadat.','Die Filterdaten sind ungültig.')
    .replaceAll('Bármely kategória','Alle Gewerke').replaceAll('Bármely ország','Alle Länder')
    .replaceAll('A szakmai alirányok nem tölthetők be.','Fachrichtungen konnten nicht geladen werden.')
    .replaceAll('Hibás szakmai aliránylista.','Die Fachrichtungsliste ist ungültig.')
    .replaceAll('A szűrőadatok nem tölthetők be.','Die Filterdaten konnten nicht geladen werden.')
    .replaceAll('"Munkakereső"','"Arbeitssuchende Fachkraft"').replaceAll('Önkéntesen megosztott gyakorlótesztek','Freiwillig geteilte Übungsergebnisse')
    .replaceAll('Online gyakorlóteszt eredménye; nem hitelesített vizsga vagy alkalmassági bizonyítvány.','Ergebnis eines Online-Übungstests; keine anerkannte Prüfung oder Eignungsbescheinigung.')
    .replaceAll('Teljes hirdetés','Profil ansehen').replaceAll('Bezárás','Schließen')
    .replaceAll('Keresett szakmák','Gesuchte Gewerke').replaceAll('Tapasztalati szakmák','Erfahrungsgewerke')
    .replaceAll('Munkavállalási országok','Einsatzländer').replaceAll('Munkavégzési megyék','Einsatzregionen')
    .replaceAll('Munkaidő','Arbeitszeit').replaceAll('Munkakeresői státusz','Profilstatus')
    .replaceAll('Bemutatkozás','Über mich').replaceAll('Elérhetőség','Verfügbarkeit')
    .replaceAll('Jóváhagyott profilok keresése…','Freigegebene Profile werden gesucht …')
    .replaceAll('Hibás keresési eredmény.','Die Suchergebnisse sind ungültig.')
    .replaceAll('jóváhagyott munkakeresői profil','freigegebene Profile von Arbeitssuchenden')
    .replaceAll('Jelenleg nincs a feltételeknek megfelelő jóváhagyott munkakeresői profil.','Keine freigegebenen Profile passen zu diesen Filtern.')
    .replaceAll('A jóváhagyott profilok most nem tölthetők be. Próbálja újra később.','Freigegebene Profile konnten nicht geladen werden. Bitte versuchen Sie es erneut.')
    .replaceAll('SZAKMESTER.HU / MUNKÁT KERESŐK','FACHMEISTER.EU / ARBEITSSUCHENDE')
    .replaceAll('Milyen munkavállalót keres?','Welche Fachkraft suchen Sie?')
    .replaceAll('Szűrjön szakma, munkavégzés és helyszín szerint. Csak admin által jóváhagyott, nyilvános profilok láthatók.','Filtern Sie nach Gewerk, Einsatz und Region. Sichtbar sind nur geprüfte, freigegebene Profile.')
    .replaceAll('KERESÉSI SZEMPONTOK','SUCHFILTER').replaceAll('Találja meg a megfelelő munkavállalót','Finden Sie passende Fachkräfte')
    .replaceAll('Jóváhagyott profilok','Freigegebene Profile')
    .replaceAll('Szakmai kategória','Gewerk').replaceAll('Alkategória','Untergewerk')
    .replaceAll('Magyarországi megye','Bundesland / Region').replaceAll('Bármely megye','Alle Regionen')
    .replaceAll('Melyik országban vállal munkát?','In welchem Land möchten Sie arbeiten?').replaceAll('Munkavállalás országa','Einsatzland')
    .replaceAll('Bármely munkaidő','Jede Arbeitszeit').replaceAll('Munkavállalói helyzet','Arbeitssituation')
    .replaceAll('Mindegy','Alle').replaceAll('Keresett feladat','Stichwort').replaceAll('Pl. villanyszerelés','z. B. Elektroinstallation')
    .replaceAll('MEGADOTT FELTÉTELEK','GEWÄHLTE FILTER').replaceAll('Válasszon szűrőt a találatok pontosításához.','Wählen Sie Filter, um die Suche einzugrenzen.')
    .replaceAll('Szűrők törlése','Filter zurücksetzen')
    .replaceAll('Az új jelentkezések csak az admin jóváhagyása után jelennek meg. Elérhetőségek nem szerepelnek a nyilvános keresőben.','Neue Profile erscheinen erst nach Prüfung. Kontaktdaten werden in der öffentlichen Suche nicht angezeigt.')
    .replaceAll('Munkát keresek – jelentkezés →','Arbeit suchen – Konto erstellen →')
    .replaceAll('A szakma kiválasztásának módja','Art der Gewerk-Auswahl')
    .replaceAll('Jelenleg nincsenek hirdetések','Derzeit keine Einträge')
    .replaceAll('A kiválasztott szakma típusa','Art der Gewerk-Auswahl')
    .replaceAll('Autó & Jármű','Auto & Fahrzeug').replaceAll('éves','Jahre')
    .replaceAll('Betöltés…','Wird geladen …').replaceAll('Szakmakiválasztás alapja','Grundlage der Gewerk-Auswahl')
    .replaceAll('Jelenleg nincs a feltételeknek megfelelő freigegebene Profile von Arbeitssuchenden.','Keine freigegebenen Profile passen zu diesen Filtern.')
    .replaceAll('Az új jelentkezések csak az admin jóváhagyása után jelennek meg. Verfügbarkeitek nem szerepelnek a nyilvános keresőben.','Neue Profile erscheinen erst nach Prüfung. Kontaktdaten werden in der öffentlichen Suche nicht angezeigt.')
    .replace('a.name.localeCompare(b.name, "hu")','a.name.localeCompare(b.name, "de")');
   workerSearchSource=workerSearchSource.replace('href="/munkakereso-jelentkezes.php"','href="/registration.php?role=worker&country=${location.pathname.includes("/de/") ? "DE" : "AT"}"');
  put(site,stage+'/js/worker-search-live-v1.js',workerSearchSource);putFachPublic('js/worker-search-live-v1.js',workerSearchSource);
   let workerSearchCss=fs.readFileSync(source+'css/worker-search-live-v1.css','utf8');
   workerSearchCss=workerSearchCss.replaceAll('border-radius: 12px','border-radius: 0').replaceAll('border-radius: 7px','border-radius: 0').replaceAll('border-radius: 14px','border-radius: 0')
    .replaceAll('#d7c6b3','#d7dee7').replaceAll('#fff8f1','#fff0e2').replaceAll('#fffefa','#ffffff').replaceAll('#25517b','#19304f')
    .replaceAll('box-shadow: 0 8px 24px #10214a0a','box-shadow: none').replaceAll('box-shadow: 0 25px 70px #101d3b66','box-shadow: 0 18px 48px #10214a33');
   put(site,stage+'/css/worker-search-live-v1.css',workerSearchCss);putFachPublic('css/worker-search-live-v1.css',workerSearchCss);
   const workCountries=JSON.parse(fs.readFileSync(source+'data/work-countries.json','utf8'));
   const workCountryNames=new Intl.DisplayNames(['de-DE'],{type:'region'});
   const germanWorkCountries=workCountries.map(item=>({code:item.code,name:workCountryNames.of(item.code)||item.name}));
   put(site,stage+'/data/work-countries.json',JSON.stringify(germanWorkCountries));putFachPublic('data/work-countries.json',JSON.stringify(germanWorkCountries));
  let reference=fs.readFileSync(source+'js/worker-reference-gallery-v1.js','utf8');
  reference=reference.replace('var text=document.documentElement.lang.startsWith("ro") ? {',
   'var text=document.documentElement.lang.startsWith("ro") ? {')
   .replace('} :{\n     title:"Privát referenciaképek",note:"A képek privát tárhelyre kerülnek; nem publikáljuk őket automatikusan.",',
    '} : document.documentElement.lang.toLowerCase().startsWith("de") ? {\n     title:"Private Referenzbilder",note:"Die Bilder werden privat gespeichert und nicht automatisch veröffentlicht.",country:"Ausgewähltes Land",province:"Bundesland / Region",city:"Ort",category:"Ausgewähltes Gewerk",name:"Öffentlicher Name",required:"Wähle vor dem Hochladen das Land und trage Region und Gewerk ein. Für nicht anonyme Bilder ist ein öffentlicher Name erforderlich.",anonymous:"Anonymen Namen verwenden",upload:"Bilder hochladen",show:"Meine Bilder anzeigen",remove:"Löschen",confirm:"Das private Referenzbild wird endgültig gelöscht. Fortfahren?",saved:"Die Bilder wurden privat gespeichert.",pending:"Die Bilder sind privat gespeichert. Fehlende Orts- und Gewerkeangaben können später ergänzt werden."\n   } :{\n     title:"Privát referenciaképek",note:"A képek privát tárhelyre kerülnek; nem publikáljuk őket automatikusan.",')
   .replace('({"szakmester.hu":"HU","masterbun.ro":"RO"})[host]||(document.documentElement.lang.startsWith("ro")?"RO":"HU")',
    '({"szakmester.hu":"HU","masterbun.ro":"RO","fachmeister.eu":location.pathname.startsWith("/de/")?"DE":"AT"})[host]||(document.documentElement.lang.startsWith("de")?(location.pathname.startsWith("/de/")?"DE":"AT"):document.documentElement.lang.startsWith("ro")?"RO":"HU")');
  reference=reference.replace('  function url(query){','  if(document.documentElement.lang.toLowerCase().startsWith("de"))text={title:"Private Referenzbilder",note:"Die Bilder werden privat gespeichert und nicht automatisch veröffentlicht.",country:"Ausgewähltes Land",province:"Bundesland / Region",city:"Ort",category:"Ausgewähltes Gewerk",name:"Öffentlicher Name",required:"Wähle vor dem Hochladen das Land und trage Region und Gewerk ein. Für nicht anonyme Bilder ist ein öffentlicher Name erforderlich.",anonymous:"Anonymen Namen verwenden",upload:"Bilder hochladen",show:"Meine Bilder anzeigen",remove:"Löschen",confirm:"Das private Referenzbild wird endgültig gelöscht. Fortfahren?",saved:"Die Bilder wurden privat gespeichert.",pending:"Die Bilder sind privat gespeichert. Fehlende Orts- und Gewerkeangaben können später ergänzt werden."};\n  function url(query){')
   .replace('({"szakmester.hu":"HU","masterbun.ro":"RO"})[host]||(document.documentElement.lang.startsWith("ro")?"RO":"HU")','({"szakmester.hu":"HU","masterbun.ro":"RO","fachmeister.eu":location.pathname.includes("/de/")?"DE":"AT"})[host]||(document.documentElement.lang.toLowerCase().startsWith("de")?(location.pathname.includes("/de/")?"DE":"AT"):document.documentElement.lang.startsWith("ro")?"RO":"HU")');
  put(site,stage+'/js/worker-reference-gallery-v1.js',reference);putFachPublic('js/worker-reference-gallery-v1.js',reference);
  let information=fs.readFileSync(source+'js/information-hub-live-v1.js','utf8');
  const informationStart=information.indexOf('  const workerSlides = [');
  const informationEnd=information.indexOf('  function routePath()',informationStart);
  const germanGuides=`  const workerSlides = [
    {title:"Arbeitssuchend im Handwerk?",intro:"So findest du passende Stellen und Betriebe.",image:"worker-profile.svg",alt:"Profil für Arbeitssuchende",takeaways:["Zeige Erfahrung, Qualifikationen und gewünschte Arbeitszeiten.","Du entscheidest, welche Angaben öffentlich sichtbar sind."],details:["Beschreibe konkrete Aufgaben und deinen eigenen Beitrag.","Teile Kontaktdaten nur über einen geprüften Kanal."]},
    {title:"Privatsphäre zuerst",intro:"Ein öffentliches Profil braucht keine sensiblen Daten.",image:"job-privacy.svg",alt:"Datenschutz für das Profil",takeaways:["Keine Bankdaten, Ausweisnummern oder genaue Privatadresse veröffentlichen.","Wähle bewusst zwischen anonymem und öffentlichem Namen."],details:["Ein Lebenslauf enthält persönliche Angaben. Teile ihn nur mit einem passenden Betrieb.","Erfinde keine Zeugnisse oder Zertifikate."]},
    {title:"Sicher bewerben",intro:"Prüfe ein Angebot, bevor du Daten weitergibst.",image:"worker-path.svg",alt:"Sichere Bewerbung",takeaways:["Kläre Aufgaben, Arbeitszeit und Vergütung direkt mit dem Betrieb.","Vorsicht bei Vorauszahlungen oder Druck zur sofortigen Entscheidung."],details:["Überweise keine Gebühren für ein Vorstellungsgespräch oder eine Arbeitszusage.","Lass dir Vereinbarungen schriftlich bestätigen."]}
  ];
  const jobSlides = [
    {title:"Einen Auftrag klar beschreiben",intro:"Gute Angaben helfen Fachbetrieben, den Aufwand einzuschätzen.",image:"job-steps.svg",alt:"Auftragsbeschreibung",takeaways:["Gewerk, Ort und gewünschte Arbeiten nennen.","Die genaue Privatadresse muss nicht öffentlich erscheinen."],details:["Ergänze Maße, Material und den gewünschten Zeitraum, soweit bekannt.","Fotos nur ohne fremde Personen oder private Dokumente teilen."]},
    {title:"Angebote in Ruhe prüfen",intro:"Entscheide anhand von Leistungsumfang und Konditionen.",image:"worker-profile.svg",alt:"Angebote vergleichen",takeaways:["Lass Arbeitsumfang und Preis schriftlich festhalten.","Kläre, was nicht im Angebot enthalten ist."],details:["Frage nach Zahlungsplan, Gewährleistung und Änderungen am Auftrag.","Ein Angebot ist nicht automatisch eine Verpflichtung zur Annahme."]},
    {title:"Vor Arbeitsbeginn abstimmen",intro:"Ein kurzes Gespräch verhindert Missverständnisse.",image:"job-privacy.svg",alt:"Sichere Auftragsabstimmung",takeaways:["Termin, Zugang, Material und Schutzmaßnahmen absprechen.","Änderungen am Umfang schriftlich bestätigen."],details:["Lege fest, wer Material beschafft und wie Zusatzarbeiten freigegeben werden.","Nutze sichere Kontaktwege und prüfe Empfänger vor dem Versand."]}
  ];
`;
  if(informationStart>=0&&informationEnd>informationStart)information=information.slice(0,informationStart)+germanGuides+information.slice(informationEnd);
  information=information
   .replace('const WORKER_PATH = "/munkat-keresok";','const WORKER_PATH = "/__worker__";')
   .replace('const JOB_PATH = "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok";','const JOB_PATH = "/__jobs__";')
   .replace('if (path !== WORKER_PATH)', 'if (!/(?:^|\\/)(?:at|de)\\/arbeitssuchende$/.test(path.replace(/\\/$/, "")))')
   .replace('if (!jobRoutes.includes(path))', 'if (!/(?:^|\\/)(?:at|de)\\/auftraege$/.test(path.replace(/\\/$/, "")))')
   .replace('const pricing = node("div", "ih-live-guide__pricing");','const pricing = node("div", "ih-live-guide__pricing");\n    warning.hidden = document.documentElement.lang.toLowerCase().startsWith("de");\n    pricing.hidden = document.documentElement.lang.toLowerCase().startsWith("de");')
   .replace('if (lead && !hero.querySelector(".ih-worker-fee")) {','if (lead && !hero.querySelector(".ih-worker-fee") && !document.documentElement.lang.toLowerCase().startsWith("de")) {')
   .replaceAll('lapozható bemutató','interaktive Anleitung')
   .replaceAll('Előző dia','Vorheriger Schritt')
   .replaceAll('Következő dia','Nächster Schritt');
  put(site,stage+'/js/information-hub-live-v1.js',information);putFachPublic('js/information-hub-live-v1.js',information);
  for(const image of ['worker-profile.svg','worker-path.svg','job-steps.svg','job-privacy.svg']){
   const data=fs.readFileSync(source+'images/information-hub/'+image);
   put(site,stage+'/images/information-hub/'+image,data);putFachPublic('images/information-hub/'+image,data);
  }
   const bannerCss=fs.readFileSync(source+'css/banner-studio.css');
   put(site,stage+'/css/banner-studio.css',bannerCss);putFachPublic('css/banner-studio.css',bannerCss);
   let bannerJs=fs.readFileSync(source+'js/banner-studio-live.js','utf8');
   for(const [hu,de] of [
    ['Hirdetési hely ','Werbeplatz '],['Hirdetési videó','Werbevideo'],['Hirdetés képe','Anzeigenmotiv'],
    ['Hirdetés','Anzeige'],['Érvénytelen hirdetési lista','Die Anzeigenliste ist ungültig.'],
    ['A hirdetések most nem tölthetők be (','Anzeigen konnten nicht geladen werden ('],
    ['). A meglévő hirdetések változatlanok maradnak.','). Bereits veröffentlichte Anzeigen bleiben unverändert.']
   ])bannerJs=bannerJs.replaceAll(hu,de);
   put(site,stage+'/js/banner-studio-live.js',bannerJs);putFachPublic('js/banner-studio-live.js',bannerJs);
  let resultsJs=fs.readFileSync(source+'js/worker-quiz-results-v1.js','utf8');
  const resultTranslations=[
   ['A szolgáltatás most nem érhető el. Ellenőrizd a kapcsolatot, majd próbáld újra.','Der Dienst ist derzeit nicht erreichbar. Prüfe deine Verbindung und versuche es erneut.'],
   ['A szolgáltatás érvénytelen választ adott. Próbáld újra később.','Der Dienst hat eine ungültige Antwort zurückgegeben. Versuche es später erneut.'],
   ['A kérés nem sikerült. Próbáld újra.','Die Anfrage ist fehlgeschlagen. Versuche es erneut.'],
   ['Eredmények betöltése','Ergebnisse werden geladen'],
   ['Nem sikerült betölteni az eredményeket.','Die Ergebnisse konnten nicht geladen werden.'],
   ['Újrapróbálás','Erneut versuchen'],
   ['Az eredmények csak a fiókodban láthatók.','Ergebnisse sind nur in deinem Konto sichtbar.'],
   ['Lépj be, vagy hozz létre munkakeresői fiókot. Bejelentkezés nélkül személyes eredményt nem kérünk le.','Melde dich an oder erstelle ein Arbeitsuchenden-Konto. Ohne Anmeldung rufen wir keine persönlichen Ergebnisse ab.'],
   ['Dátum nem elérhető','Datum nicht verfügbar'],
   ['Gyakorlóteszt','Übungstest'],
   [' helyes válasz',' richtige Antworten'],
   ['Gyakorlási eredmény','Übungsergebnis'],
   ['Online gyakorlóteszt eredménye','Ergebnis des Online-Übungstests'],
   ['eredmény','Ergebnis'],
   ['Közzétett','Veröffentlicht'],
   ['Privát','Privat'],
   ['Eredmény elrejtése','Ergebnis verbergen'],
   ['Eredmény közzététele','Ergebnis veröffentlichen'],
   ['Elrejtés','Verbergen'],
   ['Közzététel','Veröffentlichen'],
   ['A szolgáltatás válasza nem értelmezhető. Próbáld újra.','Die Antwort des Dienstes ist ungültig. Versuche es erneut.'],
   ['Még nincs elmentett eredményed.','Du hast noch keine gespeicherten Ergebnisse.'],
   ['Ha később gyakorlótesztet töltesz ki, az eredmény itt jelenik meg. Addig semmilyen hátrány nem ér, és nem jelenik meg negatív jelzés a profilodon.','Deine Ergebnisse erscheinen hier, sobald du einen Übungstest mit Konto abgeschlossen hast.'],
   ['A biztonsági munkamenet nem érhető el. Frissítsd az oldalt.','Die sichere Sitzung ist abgelaufen. Lade die Seite neu.'],
   ['Feldolgozás…','Wird verarbeitet …'],
   ['A fiókművelet nem sikerült. Próbáld újra.','Die Kontoaktion ist fehlgeschlagen. Versuche es erneut.'],
   ['Sikeres belépés.','Du bist angemeldet.'],
   ['Adj meg érvényes telefonszámot: 6–18 számjegyet használj; a +, szóköz, zárójel, perjel és kötőjel megengedett.','Gib eine gültige Telefonnummer mit 6–18 Ziffern ein. +, Leerzeichen, Klammern, Schrägstrich und Bindestrich sind erlaubt.'],
   ['A jelszó legalább 12 karakter hosszú legyen.','Das Passwort muss mindestens 12 Zeichen lang sein.'],
   ['A regisztráció állapotáról és az e-mail-megerősítésről tájékoztatást küldtünk.','Wir haben Informationen zum Registrierungsstatus und zur E-Mail-Bestätigung gesendet.'],
   ['Ha az e-mail-címhez fiók tartozik, elküldtük a megújítás módját.','Wenn ein Konto zu dieser E-Mail-Adresse gehört, haben wir einen Link zum Zurücksetzen gesendet.'],
   ['A megerősítő hivatkozás hiányzik vagy már nem érhető el. Nyisd meg az e-mailben kapott hivatkozást újra.','Der Bestätigungslink fehlt oder ist abgelaufen. Öffne den Link aus deiner E-Mail erneut.'],
   ['Az e-mail-cím megerősítése sikerült.','Deine E-Mail-Adresse wurde bestätigt.'],
   ['A jelszó-megújító hivatkozás hiányzik vagy már nem érhető el. Nyisd meg az e-mailben kapott hivatkozást újra.','Der Link zum Zurücksetzen fehlt oder ist abgelaufen. Öffne den Link aus deiner E-Mail erneut.'],
   ['A jelszó megújítása sikerült. Most már beléphetsz az új jelszóval.','Dein Passwort wurde zurückgesetzt. Du kannst dich jetzt mit dem neuen Passwort anmelden.'],
   ['Sikeresen kiléptél.','Du wurdest abgemeldet.'],
   ['Az eredményt közzétettük a beállításaid szerint.','Das Ergebnis wurde gemäß deiner Einstellung veröffentlicht.'],
   ['Az eredmény mostantól privát.','Das Ergebnis ist jetzt privat.'],
   ['A láthatóságot nem sikerült módosítani.','Die Sichtbarkeit konnte nicht geändert werden.'],
   ['Kattints a gombra az e-mail-címed megerősítéséhez.','Klicke auf die Schaltfläche, um deine E-Mail-Adresse zu bestätigen.'],
   ['Adj meg új jelszót, majd erősítsd meg a módosítást.','Gib ein neues Passwort ein und bestätige die Änderung.'],
   ['A fiókszolgáltatás nem érhető el.','Der Kontodienst ist nicht erreichbar.'],
   ['Állapot újrapróbálása','Status erneut prüfen']
  ];
  for(const [hu,de] of resultTranslations)resultsJs=resultsJs.replaceAll(hu,de);
  resultsJs=resultsJs
    .replace('var workerUrl = apiBase.pathname === \'/\'\n    ? new URL(\'#/munkat-keresok\', apiBase).href\n    : new URL(\'munkat-keresok\', apiBase).href;',
     'var countryCode = new URLSearchParams(window.location.search).get("country") === "AT" ? "at" : "de";\n  var workerUrl = new URL(countryCode + "/arbeitssuchende", apiBase).href;')
   .replace("new Intl.DateTimeFormat('hu-HU',","new Intl.DateTimeFormat(countryCode === 'at' ? 'de-AT' : 'de-DE',")
   .replace("new Intl.NumberFormat('hu-HU',","new Intl.NumberFormat(countryCode === 'at' ? 'de-AT' : 'de-DE',");
  put(site,stage+'/js/worker-quiz-results-v1.js',resultsJs);putFachPublic('js/worker-quiz-results-v1.js',resultsJs);
  for(const name of ['css/worker-quiz-results-v1.css']){
   const data=fs.readFileSync(source+name);put(site,stage+'/'+name,data);putFachPublic(name,data);
  }
  let onboarding=fs.readFileSync(source+'js/master-onboarding-form-v1.js','utf8')
   .replace('const scriptUrl = scriptHasUrl ? document.currentScript.src : window.location.href;','const scriptUrl = scriptHasUrl ? document.currentScript.src : window.location.href;\n  const DEFAULT_COUNTRY = (window.location.pathname.toLowerCase().includes("/de/") ? "DE" : "AT");')
   .replace('["AT", "Ausztria", "német"], ["DE", "Németország", "német"]','["AT", "Österreich", "Deutsch"], ["DE", "Deutschland", "Deutsch"]')
   .replace('const FLOW = ["Azonosítás", "Vállalkozás", "Csomag", "Országok", "Média", "Áttekintés"];','const FLOW = ["Konto", "Unternehmen", "Paket", "Länder", "Medien", "Übersicht"];')
   .replace('Magyar megjelenés, legfeljebb 3 szakmakategória, valamennyi hozzájuk tartozó alkategória.','Ländersichtbarkeit, bis zu 3 Gewerke-Kategorien und alle zugehörigen Unterkategorien.')
   .replace('Magyarország és legfeljebb 3 további ország, legfeljebb 6 szakmakategória.','Österreich oder Deutschland und bis zu 3 weitere Länder, maximal 6 Gewerke-Kategorien.')
   .replace('Magyarország és minden elérhető ország, legfeljebb 12 szakmakategória.','Österreich oder Deutschland und alle verfügbaren Länder, maximal 12 Gewerke-Kategorien.')
   .replace('const blankListing = (country = "HU") => ({','const blankListing = (country = DEFAULT_COUNTRY) => ({')
   .replace('const blankDraft = () => ({','const blankDraft = (country = DEFAULT_COUNTRY) => ({')
   .replace('listings: [blankListing("HU")],','listings: [blankListing(country)],')
   .replace('    constructor() {\n      super();\n      this.state = {','    constructor() {\n      super();\n      const initialCountry = (this.getAttribute("country") || (window.location.pathname.toLowerCase().includes("/de/") ? "DE" : "AT")).toUpperCase();\n      this.state = {')
   .replace('draft: blankDraft(), activeCountry: "HU",','draft: blankDraft(initialCountry), activeCountry: initialCountry,')
   .replace('const url = `${this.endpointBase}?action=${encodeURIComponent(action)}`;','const url = `${this.endpointBase}?action=${encodeURIComponent(action)}&country=${encodeURIComponent(this.state.activeCountry)}`;')
   .replace('`${this.base}php/subcategories.php?parent=${encodeURIComponent(slug)}`','`${this.base}php/subcategories.php?parent=${encodeURIComponent(slug)}&country=${encodeURIComponent(this.state.activeCountry)}`')
   .replace('this.state.draft = blankDraft();','this.state.draft = blankDraft(this.state.activeCountry);')
   .replaceAll('blankListing("HU")','blankListing(DEFAULT_COUNTRY)')
   .replaceAll('row.country === "HU"','row.country === DEFAULT_COUNTRY')
   .replaceAll('row.country !== "HU"','row.country !== DEFAULT_COUNTRY')
   .replaceAll('listing.country !== "HU"','listing.country !== DEFAULT_COUNTRY')
   .replaceAll('code !== "HU"','code !== DEFAULT_COUNTRY')
   .replace('typeof row.country === "string" ? row.country : "HU"','typeof row.country === "string" ? row.country : DEFAULT_COUNTRY')
   .replace('this.state.activeCountry : "HU"','this.state.activeCountry : DEFAULT_COUNTRY')
   .replace('campaign.country || "HU"','campaign.country || DEFAULT_COUNTRY')
   .replaceAll('Magyarországi cím átvétele','Adresse des Hauptstandorts übernehmen')
   .replaceAll('A cím másolása csak mostani mezőkitöltés. A két ország címe ezután egymástól függetlenül szerkeszthető.','Die Adresse wird einmalig übernommen. Danach lassen sich die Angaben für beide Länder getrennt bearbeiten.')
   .replaceAll('Hazai vállalkozás adatai','Angaben des inländischen Unternehmens')
   .replace('|| COUNTRIES[0]','|| (COUNTRIES.find((country) => country.code === DEFAULT_COUNTRY) || COUNTRIES[0])')
   .replace('country: "HU",\n            role: "master"','country: DEFAULT_COUNTRY,\n            role: "master"')
   .replace('endpoint: "/php/advertiser-details.php?country=hu&role=master"','endpoint: `/php/advertiser-details.php?country=${DEFAULT_COUNTRY.toLowerCase()}&role=master`')
   .replace('href="/advertiser-details.php?country=hu&amp;role=master"','href="/advertiser-details.php?country=${DEFAULT_COUNTRY.toLowerCase()}&amp;role=master"');
  for(const [hu,de] of [['A biztonságos űrlapszolgáltatás nem érhető el ebben az előnézetben. Az űrlap mentés nélkül megtekinthető.','Das Formular konnte nicht geladen werden. Prüfe die Verbindung und versuche es erneut.'],['A fiókállapot ellenőrzése nem sikerült','Der Kontostatus konnte nicht geprüft werden'],['Újrapróbálom','Erneut versuchen'],['Szerkesztés','Bearbeiten'],['Beküldés…','Wird gesendet …'],['Jelentkezés beküldése ellenőrzésre','Zur Prüfung einreichen'],['Javítások újbóli beküldése','Korrektur erneut einreichen'],['Űrlap megtekintése mentés nélkül','Entwurf ansehen']])onboarding=onboarding.replaceAll(hu,de);
  put(site,stage+'/js/master-onboarding-form-v1.js',onboarding);putFachPublic('js/master-onboarding-form-v1.js',onboarding);
  for(const name of ['css/master-onboarding-form-v1.css']){
   const data=fs.readFileSync(source+name);put(site,stage+'/'+name,data);putFachPublic(name,data);
  }
  const masterCategories=fs.readFileSync(source+'data/categories.json');
  put(site,stage+'/data/categories.json',masterCategories);putFachPublic('data/categories.json',masterCategories);
  let resultsHtml=fs.readFileSync(source+'teszteredmenyek.php','utf8').replace(/^<\?php[\s\S]*?\?>\s*/,'');
  const htmlTranslations=[
   ['lang="hu"','lang="de"'],['Gyakorlóteszt-eredmények | Szakmester.hu','Übungstestergebnisse | Fachmeister.eu'],
   ['Szakmester.hu – munkakeresők','Fachmeister.eu – Arbeitssuchende'],['Szakmester<span class="wr-brand-dot">.</span>hu','Fachmeister<span class="wr-brand-dot">.</span>eu'],
   ['Vissza a munkakeresőkhöz','Zur Arbeitssuche'],['Munkakeresői fiók','Arbeitsuchenden-Konto'],['Saját eredményeid','Deine Ergebnisse'],
   ['A gyakorlásod.','Dein Training.'],['A te döntésed.','Deine Entscheidung.'],
   ['Itt kezelheted a gyakorlóteszteken elért eredményeidet. Csak azt mutatjuk meg másoknak, amit te külön közzéteszel.','Hier verwaltest du deine Übungsergebnisse. Andere sehen nur Ergebnisse, die du ausdrücklich veröffentlichst.'],
   ['Nem bizonyítvány.','Kein Nachweis.'],['Az eredmény gyakorlási visszajelzés; nem igazol képesítést vagy szakmai alkalmasságot.','Ein Übungsergebnis ist kein Nachweis einer Qualifikation oder beruflichen Eignung.'],
   ['Saját fiók','Eigenes Konto'],['Eredményeim','Meine Ergebnisse'],['Gyakorlás','Üben'],
   ['Eredmények betöltése','Ergebnisse werden geladen'],['Közzétett eredmény kizárólag','Ein veröffentlichtes Ergebnis erscheint nur'],
   ['Biztonságos hozzáférés','Sicherer Zugang'],['Belépés','Anmelden'],['Regisztráció','Konto erstellen'],
   ['Jelentkezz be az eredmények megtekintéséhez és kezeléséhez.','Melde dich an, um deine Ergebnisse anzusehen und zu verwalten.'],
   ['E-mail-cím','E-Mail-Adresse'],['Jelszó','Passwort'],['Bejelentkezés','Anmelden'],['Elfelejtett jelszó?','Passwort vergessen?'],
   ['Teljes név','Vollständiger Name'],['Telefonszám','Telefonnummer'],['Jelszó megerősítése','Passwort bestätigen'],
   ['Fiók létrehozása','Konto erstellen'],['Új jelszó','Neues Passwort'],['Jelszó visszaállítása','Passwort zurücksetzen'],
   ['Vissza a belépéshez','Zurück zur Anmeldung'],['Megerősítés','Bestätigen']
  ];
  for(const [hu,de] of htmlTranslations)resultsHtml=resultsHtml.replaceAll(hu,de);
  resultsHtml=resultsHtml.replaceAll('./#/munkat-keresok','./at/arbeitssuchende')
   .replaceAll('./css/worker-quiz-results-v1.css','./css/worker-quiz-results-v1.css')
   .replaceAll('./js/worker-quiz-results-v1.js','./js/worker-quiz-results-v1.js');
  put(site,stage+'/testergebnisse.html',resultsHtml);putFachPublic('testergebnisse.html',resultsHtml);
  const sourceMaster=fs.readFileSync('scripts/master-b2b/public.js','utf8');
  const germanMaster=sourceMaster
   .replace('const BASE = (SCRIPT_TAG?.dataset.base || "").replace(/\\/+$/, "");','const BASE = new URL(SCRIPT_TAG?.dataset.base || "../", SCRIPT_TAG?.src || location.href).pathname.replace(/\\/+$/, "");')
   .replace('const ROUTE = "/mesterek-hirdetesei";','const ROUTES = ["/at/meisteranzeigen", "/de/meisteranzeigen"];')
   .replace('return path.endsWith(ROUTE) || hash === ROUTE.slice(1) || hash.endsWith(ROUTE.slice(1));','return ROUTES.some((route) => path.endsWith(route) || hash === route.slice(1) || hash.endsWith(route.slice(1)));')
   .replaceAll('Mestereknek · saját hirdetések','Für Fachbetriebe · eigene Anzeigen')
   .replaceAll('Kategóriaszűrés és hirdetéskezelés','Anzeigen nach Gewerk filtern und verwalten')
   .replaceAll('Mesteri fiókba belépés','Zum Fachbetriebs-Konto')
   .replaceAll('Hirdetések szűrése kategóriánként','Anzeigen nach Gewerk filtern')
   .replaceAll('Mesteri hirdetés és kategóriaszűrés','Fachbetriebsanzeigen und Gewerke-Filter')
   .replaceAll('SQL kategóriák','Gewerke')
   .replaceAll('Kategóriák betöltése…','Gewerke werden geladen …')
   .replaceAll('A hirdetés feladásához jelentkezzen be a mesteri fiókjába.','Melden Sie sich mit Ihrem Fachbetriebs-Konto an, um eine Anzeige zu veröffentlichen.')
   .replaceAll('Hirdetés címe','Anzeigentitel')
   .replaceAll('Név / vállalkozás','Name / Unternehmen')
   .replaceAll('Település','Ort')
   .replaceAll('Telefonszám','Telefonnummer')
   .replaceAll('Részletes leírás (legalább 10 karakter)','Beschreibung (mindestens 10 Zeichen)')
   .replaceAll('Hozzájárulok a megadott adatok hirdetésben történő megjelenítéséhez, és elfogadom a hirdetés szabályait.','Ich stimme der Veröffentlichung meiner angegebenen Daten in der Anzeige zu und akzeptiere die Anzeigenregeln.')
   .replaceAll('Hirdetés beküldése','Anzeige einreichen')
   .replaceAll('Szerkesztés megszakítása','Bearbeitung abbrechen')
   .replaceAll('Saját hirdetéseim','Meine Anzeigen')
   .replaceAll('AKCIÓ: FRISSÍTSEN PROFI VAGY MAXIMALISTA CSOMAGRA A HIRDETÉSHEZ! Hirdetést kizárólag bejelentkezett mester adhat fel.','Bitte melden Sie sich mit einem Fachbetriebs-Konto an und prüfen Sie Ihr Profilpaket.')
   .replaceAll('Csomagkeret:','Paketlimit:')
   .replaceAll('foglalt hirdetés. A függőben lévő és a jóváhagyott, még le nem járt hirdetések is beleszámítanak.','Anzeigenplätze belegt. Ausstehende und genehmigte, noch nicht abgelaufene Anzeigen zählen mit.')
   .replaceAll('Profi: legfeljebb 3.','Profi: höchstens 3.')
   .replaceAll('Maximalista: legfeljebb 15.','Maximalista: höchstens 15.')
   .replaceAll('Elérte a csomagkeretet','Das Paketlimit ist erreicht')
   .replaceAll('A kategóriák SQL-forrása jelenleg nem érhető el. Hirdetésfeladás átmenetileg nem használható; a meglévő hirdetőtábla és a régi események továbbra is elérhetők.','Die Gewerke konnten nicht geladen werden. Bitte laden Sie den Bereich erneut.')
   .replaceAll('Bejelentkezett mesterek Profi csomaggal legfeljebb 3, Maximalista csomaggal legfeljebb 15 hirdetést adhatnak fel. A függőben lévő és jóváhagyott hirdetések egyaránt beleszámítanak.','Angemeldete Fachbetriebe können je nach Paket bis zu 3 oder 15 Anzeigen verwalten. Ausstehende und genehmigte Anzeigen werden mitgezählt.')
   .replaceAll('A fiókadatok nem érhetők el.','Kontodaten sind nicht verfügbar.')
   .replaceAll('A saját hirdetések és csomagkeret most nem tölthető be. Próbálja újra később.','Eigene Anzeigen und Paketlimit konnten nicht geladen werden. Bitte versuchen Sie es erneut.')
   .replaceAll('Saját hirdetései megtekintéséhez jelentkezzen be.','Melden Sie sich an, um Ihre Anzeigen zu sehen.')
   .replaceAll('Még nincs saját hirdetése.','Sie haben noch keine eigenen Anzeigen.')
   .replaceAll('Jóváhagyásra vár','Wartet auf Freigabe')
   .replaceAll('Lejárat:','Läuft ab:')
   .replaceAll('Módosítás mentése','Änderungen speichern')
   .replaceAll('Visszavonás','Zurückziehen')
   .replaceAll('Biztosan visszavonja ezt a hirdetést?','Möchten Sie diese Anzeige wirklich zurückziehen?')
   .replaceAll('A hirdetést visszavontuk.','Die Anzeige wurde zurückgezogen.')
   .replaceAll('A visszavonás nem sikerült. Próbálja újra.','Die Anzeige konnte nicht zurückgezogen werden. Bitte versuchen Sie es erneut.')
   .replaceAll('A kategória jóváhagyott hirdetései','Freigegebene Anzeigen in dieser Kategorie')
   .replaceAll('String(ad.title || "Hirdetés")','String(ad.title || "Anzeige")')
   .replaceAll('`Hirdetés #${ad.id}`','`Anzeige #${ad.id}`')
   .replaceAll('Betöltés…','Wird geladen …')
   .replaceAll('A hirdetések válasza hibás.','Die Anzeigenantwort ist ungültig.')
   .replaceAll('nyilvános hirdetések','öffentliche Anzeigen')
   .replaceAll('Nyilvános hirdetések','Öffentliche Anzeigen')
   .replaceAll('Ebben a kategóriában még nincs jóváhagyott hirdetés.','In dieser Kategorie gibt es noch keine freigegebenen Anzeigen.')
   .replaceAll('Szakmai hirdetés','Fachbetriebsanzeige')
   .replaceAll('Újrapróbálom','Erneut versuchen')
   .replaceAll('A kategória hirdetései nem tölthetők be.','Die Kategorieanzeigen konnten nicht geladen werden.')
   .replaceAll('A kategória hirdetései','Kategorieanzeigen')
   .replaceAll('Válasszon kategóriát…','Gewerk auswählen …')
   .replaceAll('Egyéb','Weitere Gewerke')
   .replaceAll('SQL kategóriák átmenetileg nem érhetők el','Gewerke werden erneut geladen')
   .replaceAll('A kategóriák SQL-forrása 60 helyett','Der Gewerke-Dienst hat statt 60')
   .replaceAll('A központi SQL-kategóriatár nem érhető el. A hirdetésfeladás az SQL-bekötés és a 60 kategória ellenőrzött importja után válik használhatóvá.','Der Gewerke-Dienst ist derzeit nicht erreichbar. Bitte versuchen Sie es erneut.')
   .replaceAll('Kategóriák újratöltése','Gewerke erneut laden')
   .replaceAll('Kategória, bejelentkezés és érvényes fiók szükséges a mentéshez.','Wählen Sie ein Gewerk und melden Sie sich an, bevor Sie speichern.')
   .replaceAll('Ellenőrizze a kötelező mezők hosszát, majd próbálja újra.','Prüfen Sie die Pflichtfelder und versuchen Sie es erneut.')
   .replaceAll('Mentés folyamatban…','Wird gespeichert …')
   .replaceAll('A hirdetés mentve. Jóváhagyás után jelenik meg a nyilvános táblán.','Die Anzeige wurde gespeichert und erscheint nach der Freigabe öffentlich.')
   .replaceAll('A mentés nem sikerült. A kitöltött mezők megmaradtak.','Speichern fehlgeschlagen. Ihre Eingaben bleiben erhalten.')
   .replaceAll('--b2b-ink:#244d45','--b2b-ink:#172d4b').replaceAll('--b2b-paper:#faf8f1','--b2b-paper:#ffffff')
   .replaceAll('--b2b-line:#c9c9ba','--b2b-line:#d7dee7').replaceAll('--b2b-rust:#a45b43','--b2b-rust:#f47a18')
   .replaceAll('#223632','#19304f').replaceAll('#1c3835','#19304f').replaceAll('#405a50','#52647a')
   .replaceAll('#deddd1','#d7dee7').replaceAll('#e0ded2','transparent').replaceAll('box-shadow:4px 5px 0 transparent','box-shadow:none')
   .replaceAll('#315b52','#f47a18').replaceAll('#fffdf7','#ffffff')
   .replaceAll('border-radius:2px','border-radius:0').replaceAll('border-radius:4px','border-radius:0')
   .replaceAll('#f7e9df','#fff0e2').replaceAll('#e5eee2','#eef3f7');
  put(site,stage+'/js/master-b2b.js',germanMaster);putFachPublic('js/master-b2b.js',germanMaster);
   const sampleAssets=new Set();
   for(const market of publicMarkets){
    const resources=JSON.parse(fs.readFileSync('artifacts/fachmeister/public/'+market.config.resourcesManifest,'utf8'));
    for(const item of [...resources.cv,...resources.letters])for(const key of ['pdf','preview','legacyPdf','legacyPreview','docx','doc','rtf'])if(item[key])sampleAssets.add(item[key]);
   }
   const assets=[
    'js/career-country-parity-loader-v1.js','js/career-country-parity-bootstrap-v1.js','js/job-seeker-tests-engine-v1.js','js/job-seeker-quiz-account-v1.js',
    'js/worker-quiz-results-v1.js','css/worker-quiz-results-v1.css','testergebnisse.html',
     'js/master-onboarding-form-v1.js','css/master-onboarding-form-v1.css','data/categories.json','data/work-countries.json',
   'css/job-seeker-toolkit-v1.css','css/job-seeker-layout-v1.css','css/job-seeker-tests-v1.css','data/career-country-parity.json',
     'js/worker-search-live-v1.js','css/worker-search-live-v1.css','js/worker-reference-gallery-v1.js','js/master-b2b.js','js/information-hub-live-v1.js',
     'js/advertiser-details-v1.js','js/advertiser-details-public-v1.js','css/advertiser-details-v1.css','data/advertiser-details-locales.json',
     'career-country-parity-static-assets.json','career-parity-stage-status.json','css/banner-studio.css','js/banner-studio-live.js',
    'images/information-hub/worker-profile.svg','images/information-hub/worker-path.svg','images/information-hub/job-steps.svg','images/information-hub/job-privacy.svg',
    ...publicMarkets.flatMap(m=>['career/'+m.country+'/job-seeker-toolkit-v1.js','career/'+m.country+'/job-seeker-layout-v1.js','career/'+m.country+'/job-seeker-tests-ui-v1.js','career/'+m.country+'/resources.json']),
    ...sampleAssets,
    ...bankAssets
  ];
  put(site,stage+'/static-asset-list.json',JSON.stringify(assets,null,2));
  putFachPublic('career-country-parity-static-assets.json',JSON.stringify(assets,null,2));
  const campaign={
   product:'Profi',
   markets:{at:{giftActivations:600,unit:'country'},de:{giftActivations:600,unit:'country'}},
   durationMonths:6,
   quotaConsumedOn:'activation',
   reviewBeforePublicVisibility:true,
   initialProfileVisibility:'private',
   price:null,
   currency:null
  };
  put(site,stage+'/campaign/profi-gift-rules.json',JSON.stringify(campaign,null,2));
  const status={
   stagedStaticAssets:true,markets:['at','de'],sameSourceModules:true,cvSamples:10,coverLetterSamples:5,
    testCategories:translatedTests?.categories.length||0,questionsPerCategory:translatedTests?999:0,questionsPerRound:35,secondsPerQuestion:18,
    questionManifest:'job-seeker-tests/manifest.json',questionBanksLocalized:!!translatedTests,
    nativeQuestionLocalizationComplete:!!translatedTests,nativeDocumentLocalizationComplete:false,
    publicationReady:false,staticOnly:true,ftpTransfer:false,
    note:translatedTests?'Original question IDs, prompt, options, answer and explanation are staged from the Fach German bank generator; document sample bodies still need native localization.':'Quiz UI and 35-question engine are staged against /job-seeker-tests/manifest.json; no Hungarian banks are copied. The German generator output is not complete yet, so quiz categories will show the localized retry state until it is supplied.'
  };
  put(site,stage+'/career-release-status.json',JSON.stringify(status,null,2));
  put(site,stage+'/career-country-parity.json',JSON.stringify({site,markets:publicMarkets.map(({country,locale,path})=>({country,locale,path})),assets,campaign:'campaign/profi-gift-rules.json',releaseStatus:'career-release-status.json'},null,2));
  putFachPublic('career-parity-stage-status.json',JSON.stringify(status,null,2));
   console.log('Built the Fach AT/DE legacy toolkit, 10+5 samples, account/results module, and '+(translatedTests?'translated 20×999/35×18 quiz assets.':'the quiz runtime wired to the pending native German manifest. No Hungarian banks copied.')+' Static assets only; no FTP transfer.');
  return;
 }
 for(const market of markets){
  const {country,locale,site,domain}=market,stem=site+'-'+names[country],folder='career/'+country+'/';
  const imageMap={};
  const heroFiles=['career-slide-1.jpg','career-jobseekers-group-20261008.jpg','career-slide-3.jpg','career-slide-4.jpg','career-cv-professional.jpg','career-assessment-focus.jpg'];
  for(const [i,file]of heroFiles.entries()){
   const name=folder+stem+'-'+subjects[locale][i%4]+'-'+(i+1)+'.webp';imageMap['job-seeker-resources/'+file]=name;
   put(site,name,await sharp(source+'job-seeker-resources/'+file).resize({width:1400,withoutEnlargement:true}).webp({quality:79}).toBuffer());
  }
  const manifest=JSON.parse(fs.readFileSync(output+'/locales/'+locale+'/resources.json'));
  manifest.brand=manifest.brand.replace(/szakmester\.hu/gi,domain);
  for(const [kind,items]of [['cv',manifest.cv],['letter',manifest.letters]])for(const [index,item]of items.entries()){
   const sharedStem=folder+stem+'-'+subjects[locale][kind==='cv'?2:0]+'-'+String(index+1).padStart(2,'0');
   for(const key of ['pdf','preview','legacyPdf','legacyPreview','docx','doc','rtf'])if(item[key]){
    const original=item[key],extension=path.extname(original),name=sharedStem+(key.startsWith('legacy')?'-legacy':'')+extension;
    put(site,name,fs.readFileSync(source+original));item[key]=name;
   }
  }
  put(site,folder+'resources.json',JSON.stringify(manifest));
  const tests=JSON.parse(fs.readFileSync(output+'/locales/'+locale+'/tests.json'));
  for(const category of tests.categories){const original=category.file;category.file='job-seeker-tests/'+country+'/'+path.basename(original);put(site,category.file,fs.readFileSync(source+original));}
  put(site,folder+'tests.json',JSON.stringify(tests));
  for(const module of ['job-seeker-toolkit-v1.js','job-seeker-tests-ui-v1.js','job-seeker-layout-v1.js']){
   let text=fs.readFileSync(output+'/locales/'+locale+'/'+module,'utf8').replace(/szakmester\.hu/gi,domain).replace(/SZAKMESTER HÁLÓZAT/g,site.toUpperCase());
   put(site,folder+module,text);
  }
  market.config={country,locale:market.tag,domain,brand:site[0].toUpperCase()+site.slice(1)+'.'+domain.split('.').pop(),workerPath:market.path.split('?')[0],imageMap,resourcesManifest:folder+'resources.json',testsManifest:folder+'tests.json',registrationUrl:'https://www.'+domain+'/registration.php?role=munkas&country='+(country==='rsCyr'?'rs&script=cyr':country)};
 }
 for(const site of new Set(markets.map(m=>m.site))){
  put(site,'data/career-country-parity.json',JSON.stringify(markets.filter(m=>m.site===site)));
  for(const name of ['job-seeker-toolkit-v1.css','job-seeker-layout-v1.css','job-seeker-tests-v1.css'])put(site,'css/'+name,fs.readFileSync(source+'css/'+name));
  for(const [local,remote]of [['career-country-parity-loader-v1.js','js/career-country-parity-loader-v1.js'],['career-country-parity-bootstrap-v1.js','js/career-country-parity-bootstrap-v1.js'],['career-country-parity.css','css/career-country-parity.css']])put(site,remote,fs.readFileSync(__dirname+'/'+local));
  put(site,'js/job-seeker-tests-engine-v1.js',fs.readFileSync(source+'js/job-seeker-tests-engine-v1.js'));
  put(site,'js/worker-promo-ads-v1.js',fs.readFileSync(source+'js/worker-promo-ads-v1.js'));
   put(site,'career-release-status.json',JSON.stringify({
    documentsLocalized:false,
    questionBanksLocalized:!!translatedTests,
    renderedMarketsVerified:[],
    staticOnly:true,
    note:translatedTests?'Question-bank generator output is German; CV and cover-letter sample document bodies remain source-language assets and still require native localization and rendered-flow verification.':'Native German question-bank output is pending. No Hungarian source banks are published. Static UI only.'
   }));
 }
 console.log('Prepared twelve market/script views, native navigation, six optimized local-named illustrations,15 preserved downloadable samples and20 practice categories each.');
})().catch(error=>{console.error(error.message);process.exitCode=1});
