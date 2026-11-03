const {builder}=require("./builder.cjs");
// Explicit linguistic contrasts; names vary context, not the assessed grammar rule.
const frames={
 english:{
 intermediate:[
 ["@ has worked here ___ 2020.","since","for|during|until","since kezdő időponttal áll; for időtartammal."],
 ["@ was reading when the phone ___.","rang","rings|has rung|ringing","A lezajlott esemény egyszerű múlt, a háttér folyamat múlt folyamatos."],
 ["@ will call you as soon as she ___.","arrives","will arrive|would arrive|arriving","Jövőre utaló időhatározói mellékmondatban jelen idő áll."],
 ["@ is interested ___ learning more.","in","on|at|for","Az interested in után gerund áll."],
 ["The report was written ___ @.","by","from|with|to","Szenvedő mondatban a cselekvőt by vezeti be."],
 ["@ is used to ___ early.","working","work|worked|to work","A be used to szerkezetben a to elöljáró, ezért -ing alak követi."]
 ],
 advanced:[
 ["If @ had known, she ___ us.","would have told","will tell|would tell|had told","Harmadik feltételes: if+past perfect, would have+past participle."],
 ["Hardly had @ arrived ___ the meeting began.","when","than|that|then","A hardly…when szerkezetben when kapcsolja a két eseményt."],
 ["Not only ___ finish, but @ also checked it.","did she","she did|she has|does she","Múltbeli not only kezdetű tagmondatban fordított szórend: did she."],
 ["By next May, @ ___ here for ten years.","will have worked","will work|has worked|would work","Jövőbeli időpontig tartó időszak: future perfect."],
 ["It is essential that @ ___ present.","be","is|was|being","Az essential that után formális kötőmód: be."],
 ["@ wishes she ___ the offer yesterday.","had accepted","has accepted|accepts|will accept","Múltbeli megbánás: wish+past perfect."]
 ]},
 german:{
 intermediate:[
 ["@ bleibt zu Hause, weil sie krank ___.","ist","sein|sind|bist","A weil mellékmondatban a ragozott ige a mondat végén áll."],
 ["@ fährt ___ dem Bus.","mit","für|ohne|gegen","A mit datívuszt vonz; dem Bus datívusz."],
 ["@ hat gestern lange ___.","gearbeitet","arbeiten|arbeitet|arbeitete","A hat után a Perfekt Partizip II alakja áll."],
 ["@ spricht mit ___ Kollegen. (egyes szám)","dem","den|der|das","A mit datívuszt vonz; der Kollege datívuszban dem Kollegen."],
 ["@ interessiert sich ___ Musik.","für","über|an|mit","Sich interessieren für: az érdeklődés tárgya für-rel áll."],
 ["@ würde gern früher ___.","kommen","kommt|kam|gekommen","A würde után főnévi igenév áll."]
 ],
 advanced:[
 ["Wenn @ mehr Zeit hätte, ___ sie uns helfen.","würde","wird|hat|ist","Konjunktiv II: hätte…würde+Infinitiv."],
 ["Nachdem @ angekommen ___, begann die Sitzung. (múltbeli előidejűség)","war","ist|wird|wäre","A múltbeli előidejűség Plusquamperfekt: war angekommen."],
 ["@ hat den Bericht ___ lassen. (ellenőriztetni)","prüfen","geprüft|prüft|prüfte","A lassen műveltető szerkezetben főnévi igenév áll."],
 ["@ tut so, als ___ sie alles.","wüsste","weiß|wissen|gewusst","Irreális összehasonlításban Konjunktiv II: wüsste."],
 ["@ sagt, sie ___ müde. (függő beszéd, Konjunktiv I)","sei","ist|war|wäre","A Konjunktiv I egyes szám harmadik személy: sei."],
 ["___ @ wenig Zeit hat, hilft sie uns. (ellentétet fejezzen ki)","Obwohl","Weil|Damit|Sobald","Az ellentétet az obwohl fejezi ki: kevés idő ellenére segít."]
 ]},
 french:{
 intermediate:[
 ["@ travaille ici ___ trois ans. (három éve, és jelenleg is)","depuis","pendant|dans|vers","A jelenig tartó időszakot depuis vezeti be."],
 ["@ a ___ le rapport hier.","écrit","écrire|écrit-elle|écrivant","Az avoir után participe passé: écrit."],
 ["@ pense ___ son avenir.","à","de|chez|pour","Penser à: gondol valamire."],
 ["@ va ___ demain.","partir","part|partie|partait","Futur proche: aller+infinitif."],
 ["@ cherche quelqu'un ___ parle anglais.","qui","que|où|dont","A mellékmondat alanya qui."],
 ["@ est plus grande ___ sa sœur.","que","comme|de|à","Összehasonlítás: plus…que."]
 ],
 advanced:[
 ["Il faut que @ ___ à l'heure.","soit","est|sera|était","Il faut que után subjonctif: soit."],
 ["Si @ avait su, elle ___ venue.","serait","sera|est|était","Múltbeli irreális feltétel: plus-que-parfait és conditionnel passé."],
 ["Bien que @ ___ fatiguée, elle continue.","soit","est|sera|était","Bien que után subjonctif áll."],
 ["Les lettres que @ a ___ sont longues.","écrites","écrit|écrite|écrire","Az előre helyezett tárgy nőnem többes, ezért écrites."],
 ["@ regrette que nous ne ___ pas prêts.","soyons","sommes|serons|étions","Érzelmet kifejező regretter que után subjonctif."],
 ["@ parle du projet ___ elle est responsable.","dont","que|où|qui","Être responsable de: a de-t a dont helyettesíti."]
 ]},
 italian:{
 intermediate:[
 ["@ lavora qui ___ tre anni. (három éve, és jelenleg is)","da","per|in|verso","A jelenben folytatódó időszak: da tre anni."],
 ["@ ha ___ il rapporto.","scritto","scrivere|scrive|scrivendo","Passato prossimo: ha scritto."],
 ["@ sta ___ un libro.","leggendo","leggere|letto|legge","A stare+gerundio folyamatban lévő cselekvést jelöl."],
 ["@ è più alta ___ sua sorella.","di","che|da|per","Két főnévi csoport összehasonlításánál: più alta di."],
 ["@ vuole ___ domani.","partire","parte|partito|partendo","A volere után infinito áll."],
 ["@ parla ___ suo progetto.","del","al|nel|dal","Parlare di; di+il=del."]
 ],
 advanced:[
 ["Spero che @ ___ bene.","stia","sta|stava|starà","Sperare che után congiuntivo: stia."],
 ["Se @ avesse saputo, ___ venuta.","sarebbe","sarà|era|è","Múltbeli irreális feltétel: congiuntivo trapassato és condizionale passato."],
 ["Benché @ ___ stanca, continua.","sia","è|sarà|era","Benché után congiuntivo áll."],
 ["Le lettere che @ ha ___ sono lunghe. (egyeztetett, nőnem többes participio)","scritte","scritto|scritta|scrivere","A megelőző nőnem többes tárggyal egyeztetett participio: scritte."],
 ["È necessario che @ ___ presto.","arrivi","arriva|arriverà|arrivava","Szükségességet kifejező szerkezet után congiuntivo."],
 ["Se @ fosse qui, ci ___ .","aiuterebbe","aiuterà|aiuta|ha aiutato","Jelenbeli irreális feltétel: fosse…aiuterebbe."]
 ]},
 spanish:{
 intermediate:[
 ["@ vive aquí ___ tres años.","desde hace","durante|hacia|hasta","A jelenig tartó időszak: desde hace tres años."],
 ["@ ha ___ el informe.","escrito","escribir|escribe|escribiendo","Pretérito perfecto: ha escrito."],
 ["@ está ___ un libro.","leyendo","leer|leído|lee","Estar+gerundio: folyamatban lévő cselekvés."],
 ["@ es más alta ___ su hermana.","que","de|como|para","Összehasonlítás: más…que."],
 ["@ va ___ viajar mañana.","a","de|por|en","Közeli jövő: ir+a+infinitivo."],
 ["@ busca el documento ___ perdió.","que","quien|donde|cuyo","A tárgyat helyettesítő vonatkozó névmás: que."]
 ],
 advanced:[
 ["Espero que @ ___ bien.","esté","está|estará|estaba","Reményt kifejező esperar que után subjuntivo."],
 ["Si @ hubiera sabido, ___ venido.","habría","habrá|ha|había","Múltbeli irreális feltétel: hubiera sabido…habría venido."],
 ["Aunque @ ___ cansada, vendrá. (feltételezett, nem állított fáradtság)","esté","está|estuvo|estará","Nem tényként állított engedményes mellékmondatban subjuntivo."],
 ["Es importante que @ ___ a tiempo.","llegue","llega|llegó|llegará","Fontosságot értékelő szerkezet után subjuntivo."],
 ["Ojalá @ ___ aquí. (jelenbeli kívánság)","estuviera","está|estuvo|estará","Irreális jelenbeli kívánság: imperfecto de subjuntivo."],
 ["No creo que @ ___ razón.","tenga","tiene|tuvo|tendrá","Tagadott vélekedés után subjuntivo."]
 ]},
 portuguese:{
 intermediate:[
 ["@ trabalha aqui ___ três anos.","há","durante|para|até","A jelenig tartó időszak: há três anos."],
 ["@ está a ___ um livro. (európai portugál)","ler","lido|lê|leu","Európai portugál folyamatosság: estar+a+infinitivo."],
 ["@ é mais alta ___ a irmã.","do que","como|para|por","Összehasonlítás: mais…do que."],
 ["@ gosta ___ música.","de","a|em|por","Gostar de: a vonzat de."],
 ["@ vai ___ amanhã.","viajar","viajou|viaja|viajado","Közeli jövő: ir+infinitivo."],
 ["@ já tinha ___ o relatório.","escrito","escrever|escreve|escrevendo","Tinha+particípio: összetett régmúlt."]
 ],
 advanced:[
 ["Se @ tivesse sabido, ___ vindo.","teria","terá|tem|tinha","Múltbeli irreális feltétel: tivesse…teria vindo."],
 ["É importante que @ ___ a tempo.","chegue","chega|chegou|chegará","Értékelő szerkezet után conjuntivo."],
 ["Quando @ ___ tempo, telefonará. (jövőbeli feltétel)","tiver","tem|tinha|teve","Jövőbeli quando után futuro do conjuntivo."],
 ["Embora @ ___ cansada, continua.","esteja","está|estava|estará","Embora után conjuntivo áll."],
 ["Se @ ___ aqui, ajudaria.","estivesse","está|esteve|estará","Jelenbeli irreális feltétel: imperfeito do conjuntivo."],
 ["Não acredito que @ ___ razão.","tenha","tem|teve|terá","Tagadott vélekedés után conjuntivo."]
 ]},
 romanian:{
 intermediate:[
 ["@ lucrează aici ___ trei ani. (három éve, és jelenleg is)","de","din|pentru|la","Folyamatban lévő időszak: de trei ani."],
 ["@ a ___ raportul.","scris","scrie|scriind|scriere","Perfect compus: a scris."],
 ["@ vrea să ___ mâine.","plece","pleacă|plecat|plecând","Să után conjunctiv: plece."],
 ["@ este mai înaltă ___ sora ei.","decât","ca|de|pentru","A középfok összehasonlító kötőszava decât."],
 ["@ vorbește ___ proiect.","despre","către|printre|fără","Beszél valamiről: vorbește despre."],
 ["@ va ___ mâine.","veni","vine|venit|venea","Va+infinitiv adja a jövő időt."]
 ],
 advanced:[
 ["Dacă @ ar fi știut, ___ venit.","ar fi","va fi|a|este","Múltbeli irreális feltétel: ar fi știut…ar fi venit."],
 ["Este important ca @ să ___ la timp.","ajungă","ajunge|ajuns|ajungând","Să után conjunctiv: ajungă."],
 ["Deși @ ___ obosită, continuă.","este","să fie|a fi|fiind","A román deși tényállító engedményes mondatban indicativot használ."],
 ["Cartea pe care @ a citit-___ este interesantă.","o","îl|le|i","A nőnem egyes tárgyat o tárgyas névmás ismétli."],
 ["Dacă @ ar avea timp, ne ___ .","ar ajuta","va ajuta|ajută|a ajutat","Jelenbeli irreális feltétel: ar avea…ar ajuta."],
 ["@ terminase înainte ca noi să ___ .","sosim","sosesc|sosi|sosit","A noi conjunctiv alakja: să sosim."]
 ]},
 dutch:{
 intermediate:[
 ["@ blijft thuis omdat zij ziek ___.","is","zijn|bent|ben","Omdat után a ragozott ige a mellékmondat végére kerül."],
 ["@ heeft het rapport ___.","geschreven","schrijven|schrijft|schrijvende","A heeft után voltooid deelwoord: geschreven."],
 ["@ is groter ___ haar zus.","dan","als|zoals|van","Középfokú összehasonlításnál dan áll."],
 ["@ probeert op tijd te ___.","komen","komt|gekomen|kwam","A te után infinitief áll."],
 ["@ werkt hier ___ drie jaar. (három éve, és jelenleg is)","al","in|naar|tot","A fennálló időszakot al drie jaar jelzi."],
 ["@ gaat morgen ___.","reizen","reist|gereisd|reisde","A gaan után infinitief áll."]
 ],
 advanced:[
 ["Als @ meer tijd had, ___ zij ons helpen.","zou","zal|heeft|is","Irreális feltételben zou+infinitief."],
 ["Nadat @ ___ aangekomen, begon de vergadering. (előidejű múlt)","was","is|zal|zou","A beérkezés előidejű: was aangekomen."],
 ["@ heeft het rapport laten ___.","controleren","gecontroleerd|controleert|controleerde","Műveltető laten után infinitief."],
 ["Hoewel @ weinig tijd ___, helpt zij ons. (jelenleg fennálló állapot)","heeft","hebben|heb|had gehad","Tényként fennálló állapot: heeft; a ragozott ige a tagmondat végén."],
 ["Als @ het had geweten, zou zij ___ gekomen.","zijn","hebben|worden|is","A komen befejezett segédigéje zijn; zou zijn gekomen."],
 ["@ vraagt of wij morgen ___ .","komen","komt|gekomen|kwam","Függő kérdésben a wij jelen idejű alakja komen."]
 ]},
 hungarian:{
 intermediate:[
 ["@ azt kérte, hogy mindenki időben ___.","érkezzen","érkezik|érkezett|érkezni","Kérés tárgyas mellékmondatában felszólító mód áll."],
 ["@ ___ a tervet, mielőtt benyújtotta.","ellenőrizte","ellenőrizné|ellenőrizni|ellenőrizzen","A lezajlott cselekvés kijelentő múlt; határozott tárgy mellett tárgyas ragozás."],
 ["@ holnap ___ a dokumentumot. (határozott tárgy)","elküldi","elküld|elküldeni|elküldj","A dokumentumot határozott tárgy: elküldi."],
 ["@ ___ három éve dolgozik itt.","már","majd|soha|éppen nem","A fennálló időtartamot ebben a mondatban már vezeti be."],
  ["@ jobb megoldást keresett, ___ amilyen az eredeti volt.","mint","mert|hogy|ezért","Összehasonlító kötőszó: mint."],
 ["@ szerint a döntés ___ tényeken alapuljon.","ellenőrzött","ellenőrzés|ellenőriz|ellenőrizni","A főnév előtt befejezett melléknévi igenév áll."]
 ],
 advanced:[
 ["Ha @ tudta volna, ___ volna.","segített","segít|segíteni|segítsen","Múltbeli feltételes szerkezet: segített volna."],
 ["@ azt javasolta, hogy a tervet ___ .","vizsgáljuk felül","felülvizsgáljuk|felülvizsgáltuk|felülvizsgálni","A hogy utáni felszólító módnál az igekötő hátra kerül: vizsgáljuk felül."],
  ["@ szerint ez ___ lehetne. (a jó melléknév középfokát keresd)","jobb","legjobbikabb|jobbab|legjobbab","A jó középfoka rendhagyó: jobb."],
 ["@ nem azért késett, ___ figyelmetlen volt, hanem mert elromlott a busz.","mert","hogy|mint|tehát","A tagadott okot az azért…mert szerkezet fejezi ki."],
 ["@ arra kérte a kollégát, hogy ne ___ a gépet.","indítsa el","elindítja|elindította|elindítani","Tiltó felszólítás: ne indítsa el; az igekötő az ige mögé kerül."],
 ["@ azt mondta: „___ kérem a választ.” (szabályos határozószó)","Mindenképpen","Mindenkép|Minden képen|Mindenképpeni","A szándékot jelölő határozószó: mindenképpen."]
 ]}
};
const names=["Anna","Emma","Nóra","Lili","Mária","Klára","Éva","Júlia","Laura","Lena","Mira","Lea","Nina","Sara","Lara","Dora","Rita","Vera","Ada","Maja","Mila","Mona","Rosa","Flora","Elena","Olga","Tina","Lisa","Inga","Ida","Sofia","Andrea","Lucia","Natalia","Diana","Irene","Alina","Paula","Helena","Selma","Greta","Marta","Luna","Alma","Nadia","Zita","Eszter","Réka","Fanni","Dorka","Bori","Zsófi","Petra","Anita","Bea","Edina","Ilona","Irén","Judit","Karola","Kinga","Melinda","Noémi","Orsolya","Piroska","Róza","Szilvia","Teréz","Valéria","Zsuzsa"];
function make(id,title,level){
  const b=builder();
  frames[id][level].forEach((frame,index)=>{
     names.forEach(name=>{
       let sentence=frame[0].replace(/@/g,name);
       if(id==="french")sentence=sentence.replace(/\bque (?=[AÀÂÁEÉÈÊIÎÍOÔÓÖŐUÚÙÛÜŰ])/gu,"qu'");
       b.add(`grammar-${level}-${index+1}`,`Egészítsd ki: ${sentence}`,frame[1],frame[2].split("|"),frame[3]);
     });
  });
  return b.finish(id,title,333).questions.map(q=>({...q,difficulty:level}));
}
module.exports={make,frames};
