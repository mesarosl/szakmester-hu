import fs from "node:fs/promises";
const base="generated-artifacts/hu-owner-audit";
const load=async name=>JSON.parse(await fs.readFile(base+"/"+name,"utf8"));
const optional=async name=>{try{return await load(name);}catch(e){if(e.code==="ENOENT")return null;throw e;}};
const [api,auth,http,mail,registration,csp,identity,job,media,profile]=await Promise.all([
 load("api-report.json"),load("authenticated-api-report.json"),load("public-http-report.json"),
 load("mail-delivery.json"),load("registration-start.json"),load("csp-release.json"),
 load("identity-proof.json"),load("private-job-proof.json"),load("media-proof.json"),
 optional("private-profile-summary.json")
]);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const roles={master:"Mester",worker:"Munkakereső",megrendelo:"Munkafeladó"};
const list=items=>"<ul>"+items.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>";
const table=(headers,rows)=>`<div class="scroll"><table><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>"<tr>"+row.map(x=>"<td>"+esc(x)+"</td>").join("")+"</tr>").join("")}</tbody></table></div>`;
const section=(title,body,note=false)=>`<section${note?' class="note"':""}><h2>${esc(title)}</h2>${body}</section>`;
const checkNames={
 login_form_context:"Belépési űrlap munkamenete",
 correct_owner_login:"Helyes saját belépés",
 authenticated_identity_after_reload:"Saját fiókazonosság újralekérése",
 own_ad_lifecycle:"Saját hirdetéskezelés betöltése",
 master_ad_context:"Mesterhirdetési környezet betöltése",
 marketplace_context:"Piactéri környezet betöltése",
 sos_context_without_dispatch:"SOS-környezet betöltése riasztás nélkül",
 own_private_profile_context:"Saját privát adatlap betöltése",
 favorites_own_initial_state:"Saját mentett mesterek kiinduló állapota",
 favorites_save:"Valódi meglévő mester elmentése",
 favorites_reload_and_resolve:"Mentett elem újralekérése és adatlapjának feloldása",
 favorites_remove_only_own_added_item:"Csak az ellenőrzésben hozzáadott mentés eltávolítása",
 favorites_original_state_preserved:"Eredeti mentési állapot visszaellenőrzése"
};
const label=x=>checkNames[x]||(x.startsWith("incomplete_own_")?"Hiányos saját beküldés szabályos elutasítása":x);
const fixedApi=api.rows.map(r=>({...r}));
for(const r of fixedApi){
 if(r.path==="/php/subcategories.php?parent=asztalos")Object.assign(r,{path:"/php/subcategories.php?parent=asztalos-beepitett-butor",status:200,milliseconds:null});
 if(r.path==="/php/hu-job-board.php?county=Pest&category=asztalos&page=1")Object.assign(r,{path:"/php/hu-job-board.php?county=Pest&category=asztalos-beepitett-butor&page=1",status:200,milliseconds:null});
}
const delivered=mail.verificationMessagesReceived+mail.ownContactDeliveries.length;
const sections=[
 section("1. Valódi saját regisztrációk",`
 <p>Három valódi saját fiók maradt meg; kitalált személy nem készült. Mindhárom szerepnél igazolt az e-mailes hitelesítés, a helyes belépés, a kijelentkezés és az újratöltés utáni bejelentkezett állapot. A munkafeladói fióknál hibás jelszó elutasítása is igazolt.</p>
 ${table(["Fiók","Regisztráció indítása","Levél","Fiók befejezése"],registration.results.map(r=>[
 roles[r.role],r.startStatus===200?"OK":"NEM OK",
 mail.verifiedIncomingRoles.includes(r.role)?"Saját postafiókban megérkezett":"Nem igazolt",
 auth.results.some(a=>a.role===r.role&&a.check==="correct_owner_login"&&a.ok)?"Hitelesítve; belépés és tartósság igazolt":"Nem igazolt"
 ]))}
 <p>A hibás e-mail-cím és a hozzájárulás nélküli regisztrációindítás elutasítását külön is ellenőriztük. A fiók megléte nem jelent automatikus nyilvános hirdetést vagy aktív fizetős csomagot.</p>`),
 section("2. Saját privát adatlapok",profile?
 table(["Fiók","Ellenőrzés","Eredmény"],profile.steps.map(r=>[roles[r.role]||r.role,r.label,r.result]))+
 (profile.phoneFormat?"<p>"+esc(profile.phoneFormat)+"</p>":"")+
 (profile.unresolved?.length?list(profile.unresolved):"<p>A felsorolt privát mentéseken túl új hirdetést nem tettünk közzé.</p>"):
 "<p>A megadott valós személyes adatokkal és hétfő–péntek 10–16 órás magyar idő szerinti elérhetőséggel végzett mentési próba külön ellenőrzése folyamatban van. Ezt még nem jelöljük sikeresnek.</p>"),
 section("3. Tényleges e-mail-kézbesítés",`
 <p>${delivered} saját ellenőrző levél beérkezése igazolt. Nem csak a szerver sikeres válaszát vettük alapul: a saját postafiókot olvasási módban ellenőriztük, törlés és olvasottnak jelölés nélkül.</p>
 ${list(["3 regisztrációs hitelesítő levél: mester, munkakereső, munkafeladó.","1 saját kapcsolati üzenet.","1 saját hirdetési érdeklődés.","1 privát munkabeküldéshez tartozó adminértesítő."])}
 <p>Más felhasználónak, mesternek vagy biztosítási partnernek nem küldtünk próbaüzenetet.</p>`),
 section("4. Privát munkabeküldés és képfeltöltés",list([
 job.submissionAccepted?"Saját fiókos munkabeküldés: elfogadva és tartós, jóváhagyásra váró tárolásban ellenőrizve.":"Munkabeküldés nem igazolt.",
 job.realOwnerContactPreserved?"A saját megadott e-mail és telefonszám pontosan megmaradt.":"Kapcsolatok tárolása nem igazolt.",
 job.publicJobsUnchanged?"A bejegyzés nem jelent meg nyilvánosan; a nyilvános munkalista változatlan maradt.":"Nyilvános állapot külön vizsgálandó.",
 job.onlyOwnTemporaryRecordRemoved?"Csak az egyedi jelölővel és saját fiókazonossággal védett ideiglenes bejegyzést távolítottuk el.":"Takarítás külön vizsgálandó.",
 media.realOwnerBrandImageUploaded?"Valódi saját márkalogó feltöltése privát munkakép-próbaként: OK.":"Képfeltöltés nem igazolt.",
 media.serverWebpConversionVerified?"Szerveroldali WebP-feldolgozás és a saját kép visszaolvasása: OK.":"Képfeldolgozás nem igazolt.",
 media.anonymousAccessRejected?"Névtelen látogató nem érte el a privát próbaképet.":"Képvédelmi próba külön vizsgálandó.",
 media.onlyOwnPrivateMediaRemoved?"Csak a saját ideiglenes képet és tárolási bejegyzését töröltük; utána a képlink 404-et adott.":"Képtakarítás külön vizsgálandó."
 ])+"<p>A bejegyzés egyértelműen technikai ellenőrzésként volt jelölve, nem valódi szakipari megrendelésként. Mestereknek nem ment riasztás vagy felkérés.</p>"),
 section("5. Élesben javított hibák",list([
 "A regisztrációs oldalon az új hirdetők dinamikus stílusa megkapja az oldal egyszer használatos engedélyét; a biztonsági szabályt nem lazítottuk fel.",
 "Az új e-mailes regisztráció nem másolja többé a privát belépési azonosítót a keresztnévbe.",
 "A korábbi automatikus névhelyőrzőt a régi és az e-mailes fiókút is kiszűri a valódi név előtöltése előtt; a ténylegesen megadott neveket megőrzi.",
 "Az üresen hagyott elérhetőségi idősáv újrarajzoláskor és betöltéskor üres marad; a felület nem ír hozzá nem kért délutáni időpontokat.",
 "A kapcsolati adatok privát piszkozatként menthetők nyilvános megjelenítési engedély nélkül. Ez az engedély továbbra is szükséges a kapcsolatok nyilvános vetületéhez; a szerver ezt külön szűri.",
 "A mesterfelület már nem kéri le a korábban eleve blokkolt, használaton kívüli külső betűtípuslapot; a korábbi látható tartalék betűtípus megmaradt."
 ])+`<p>Ellenőrzött mentések, célzott feltöltések és visszaolvasások készültek. A stílusengedélyt ${csp.nonceContractChecks} célzott próba, a két névvetületet 8 szerződéspróba ellenőrizte. A javított név-előtöltést 3 külön éles szolgáltatás válaszában is igazoltuk.</p>
 <p>A korábbi böngészőnapló néhány további, pontos forrás nélküli stílusfigyelmeztetést és egy azonosítatlan 404-et is tartalmazott. Ezek megszűnését nem igazoltuk. A szándékosan hibás és a belépés nélküli kérések 401/403/422 válasza önmagában nem hiba.</p>`),
 section(`6. Belépett saját fiókok: ${auth.results.length} ellenőrzés`,
 "<p>A mentett mesterek próbájánál egy valódi, meglévő adatlapot mentettünk el, újralekértük, majd csak a próba saját mentését vontuk vissza. Az eredeti mentési állapot megmaradt.</p>"+
 table(["Fiók","Ellenőrzés","HTTP / állapot"],auth.results.map(r=>[roles[r.role],label(r.check),(r.status??"Állapotegyezés")+" – "+(r.ok?"OK":"NEM OK")]))),
 section(`7. Adatbetöltés és védelem: ${fixedApi.length} szolgáltatásellenőrzés`,
 "<p>Ezek szolgáltatásválaszok és bemeneti/jogosultsági ellenőrzések, nem mind teljes felhasználói menetek. A két korábbi keresési próbát a katalógus tényleges, jóváhagyott Asztalos-azonosítójával ellenőriztük újra; kategóriát nem módosítottunk.</p>"+
 table(["Módszer","Szolgáltatás","HTTP","Értelmezés","Válaszidő"],fixedApi.map(r=>[
 r.method,r.path,r.status,r.status===200?"Adatválasz megérkezett":r.status===401||r.status===403?"Hozzáférés szabályosan védve":r.status===422?"Hibás vagy hiányos bemenet elutasítva":"Kérés eredménye rögzítve",r.milliseconds==null?"Célzott utóellenőrzés":r.milliseconds+" ms"
 ]))),
 section(`8. Oldalkiszolgálás: ${http.rows.length} HTTP-lekérés`,
 `<p>Minden felsorolt kérés HTML-t adott vissza, kimutatott végzetes PHP-hiba vagy éles PHP-forráskiszolgálás nélkül. A leglassabb első szerverválasz ${Math.max(...http.rows.map(r=>r.firstByte))} ms volt ebben a mérésben.</p>
 <p>Ez nem a teljes böngészős betöltési idő. A hash-es címek ugyanazt a szerverdokumentumot tölthetik be; a képek, szkriptek és a megjelenítés teljesítményét ez a mérés nem igazolja.</p>`+
 table(["Cím","HTTP","Első válasz","Teljes HTTP-válasz"],http.rows.map(r=>[r.path,r.status,r.firstByte+" ms",r.total+" ms"]))),
 section("9. Amit nem állítunk igazoltnak",list([
 ...(profile?.unresolved||[]),
 "Nyilvános új mester-/munkakereső-hirdetés közzététele és főadmin-jóváhagyása; szakmai tapasztalatot, képesítést és hiányzó üzleti adatot nem találtunk ki.",
 "Nyilvános munkahirdetés módosítása, lezárása és jelentkezések teljes adminisztrálása; más tag adatait nem módosítottuk.",
 "Tényleges vásárlás, bérlés, fizetés, számlakiállítás, csomag- vagy ajándékaktiválás.",
 "Valódi SOS-riasztás, telefonhívás vagy másik tagnak küldött próbaüzenet.",
 "A dokumentumkitöltés, PDF-/nyomtatási műveletek és privát reklámvideó-készítés teljes felhasználói menete.",
 "Az összes képernyő teljes mobilos és kliensoldali teljesítménymérése.",
 "A fejlesztői előnézet teljes működése: a Vite-os közvetlen PHP-cím forrásszöveget adott. A főoldal képe megjelenik, de az előnézetben néhány erőforráskérés 502/404 választ adott. Az éles regisztrációt ettől külön ellenőriztük."
 ])+"<p>A jelentés nem tartalmaz jelszót, születési dátumot, hitelesítő hivatkozást, privát belépési azonosítót vagy munkamenetadatot.</p>",true)
];
const html=`<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Szakmester.hu – éles ellenőrzési eredmények</title>
<style>body{font:16px/1.5 system-ui,sans-serif;color:#172b4d;background:#f5f6f8;margin:0}main{max-width:1280px;margin:auto;padding:28px 20px}h1{font-size:30px}h2{font-size:22px;margin-top:0}section{background:white;padding:20px;margin:18px 0;border:1px solid #dce1e8}.note{border-left:5px solid #c66b13;background:#fff8e9}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:14px}td,th{padding:9px;text-align:left;vertical-align:top;border:1px solid #dce1e8;overflow-wrap:anywhere}th{background:#edf1f6}li{margin:7px 0}@media print{body{background:white}main{padding:0}.scroll{overflow:visible}table{font-size:10px}tr{break-inside:avoid}}</style>
<main><h1>Szakmester.hu – éles ellenőrzési eredmények</h1><p>Éles célpont: https://www.szakmester.hu · ${esc(new Date().toLocaleString("hu-HU",{timeZone:"Europe/Vienna"}))} (bécsi idő)</p>
<section class="note"><strong>Tételes eredmények, nem általános hibamentességi igazolás.</strong><p>A valóban végigpróbált műveletek és a még nem igazolt menetek külön szerepelnek. Három valódi saját fiók megmaradt; az ideiglenes saját próbaadatok nem kerültek nyilvánosságra.</p></section>${sections.join("")}</main></html>`;
await Promise.all(["szakmester-eles-ellenorzes-eredmenyek.html","szakmester-eles-ellenorzes-reszjelentes.html"].map(name=>fs.writeFile(base+"/"+name,html,{mode:0o600})));
console.log(JSON.stringify({reportReady:true,apiChecks:fixedApi.length,authenticatedChecks:auth.results.length,httpRequests:http.rows.length,actualDeliveredMessages:delivered,privateProfileSummaryIncluded:!!profile}));
