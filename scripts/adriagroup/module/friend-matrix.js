(function(root){
  "use strict";
  const countries=[
    ["hu","Magyarország","szakmester.hu","SZAKMESTER","DOLGOZZUNK EGYÜTT!","hu"],
    ["rs","Szerbia","mojmajstor.rs","MOJMAJSTOR","DA, RADIMO ZAJEDNO!","sr"],
    ["hr","Horvátország","mojmajstor.hr","MOJMAJSTOR","DA, RADIMO SKUPA!","hr"],
    ["tr","Törökország","beraber.eu","BERABER","BERABER ÇALIŞALIM!","tr"],
    ["es","Spanyolország","manitaspro.eu","MANITASPRO","¡TRABAJEMOS JUNTOS!","es"],
    ["ro","Románia","echipapro.ro","ECHIPAPRO","HAI SĂ LUCRĂM ÎMPREUNĂ!","ro"],
    ["pl","Lengyelország","dobrymistrz.pl","DOBRYMISTRZ","PRACUJMĘ RAZEM!","pl"],
    ["it","Olaszország","mastrolavoro.it","MASTROLAVORO","LAVORIAMO INSIEME!","it"],
    ["nl","Hollandia","werkbijons.eu","WERKBIJONS","LATEN WE SAMENWERKEN!","nl"],
    ["de","Németország","fachmeister.eu","FACHMEISTER","ARBEITEN WIR ZUSAMMEN!","de"],
    ["at","Ausztria","fachmeister.eu","FACHMEISTER","PACKEN WIR'S GEMEINSAM AN!","de"],
    ["mk","Észak-Macedónia","","СЕВЕРНА МАКЕДОНИЈА","ДА РАБОТИМЕ ЗАЕДНО!","mk"],
    ["bg","Bulgária","","БЪЛГАРИЯ","ДА РАБОТИМ ЗАЕДНО!","bg"],
    ["al","Albánia","","SHQIPËRIA","LE TË PUNOJMË SË BASHKU!","sq"],
    ["pt","Portugália","","PORTUGAL","VAMOS TRABALHAR JUNTOS!","pt"],
    ["gr","Görögország","","ΕΛΛΑΔΑ","ΑΣ ΕΡΓΑΣΤΟΥΜΕ ΜΑΖΙ!","el"],
  ].map(([code,label,domain,title,slogan,locale])=>({code,label,domain,title,slogan,locale}));
  // Human-authored native copy: deterministic selection, no AI/network request,
  // browser storage mutation, site-registry mutation or campaign dispatch.
  const copy={
    hu:[
      "Meghívója érkezett Magyarország és Európa legfejlettebb szakipari portáljára, ami most indul! Regisztráljon most, mert a megfelelő időben jelentkezve 1 év teljes próbaidőt kapott a Prémium Profi csomagra. Ez magába foglalja, hogy ön külön hirdethet, az álláskeresők vagy az olvasók közvetlenül jelentkezhetnek önhöz, vagy éppen megtalálják a hirdetését az interneten a Google-ben! Link: {url}\nÜdvözlettel: {name}{company}",
      "Meghívója érkezett Európa egyik legkomplexebb portáljára! A meghívó részeként 1 év ingyenes hirdetési felületet kapott a modern munkakereső, munkafeladó, online piac, gépkölcsönző és azonnali SOS mestermentő portálon. Ne maradjon le, regisztráljon most: {url}\nÜdvözlettel: {name}"
    ],
    rs:[
      "Stigao vam je poziv na najnapredniji portal za zanatlije u Srbiji i Evropi, koji upravo počinje sa radom! Registrujte se sada: blagovremenom prijavom dobili ste punu godinu probnog korišćenja paketa Prémium Profi. To uključuje mogućnost da objavljujete sopstvene oglase, da vam se osobe koje traže posao i čitaoci direktno jave i da pronađu vaš oglas na internetu preko Google-a! Link: {url}\nSrdačan pozdrav: {name}{company}",
      "Stigao vam je poziv na jedan od najsveobuhvatnijih portala u Evropi! Uz ovaj poziv dobili ste godinu dana besplatnog oglasnog prostora na savremenom portalu za traženje posla, objavljivanje poslova, online tržište, iznajmljivanje mašina i hitnu SOS pomoć majstora. Ne propustite priliku, registrujte se sada: {url}\nSrdačan pozdrav: {name}"
    ],
    hr:[
      "Stigao vam je poziv na najnapredniji portal za obrtnike u Hrvatskoj i Europi, koji upravo počinje s radom! Registrirajte se sada: pravodobnom prijavom dobili ste punu godinu probnog korištenja paketa Prémium Profi. To uključuje mogućnost objavljivanja vlastitih oglasa, izravnog javljanja tražitelja posla i čitatelja te pronalaženja vašeg oglasa na internetu putem Googlea! Poveznica: {url}\nSrdačan pozdrav: {name}{company}",
      "Stigao vam je poziv na jedan od najsveobuhvatnijih portala u Europi! Uz ovaj poziv dobili ste godinu dana besplatnog oglasnog prostora na suvremenom portalu za traženje posla, objavu poslova, online tržište, najam strojeva i hitnu SOS pomoć majstora. Ne propustite priliku, registrirajte se sada: {url}\nSrdačan pozdrav: {name}"
    ],
    tr:[
      "Yeni açılan, Türkiye ve Avrupa'nın en gelişmiş ustalık ve meslek hizmetleri portalına davetlisiniz! Şimdi kaydolun: zamanında başvurarak Prémium Profi paketinde bir yıllık tam deneme süresi kazandınız. Kendi ilanlarınızı yayımlayabilir, iş arayanların ve okuyucuların doğrudan size ulaşmasını sağlayabilir ve ilanınızın internette Google üzerinden bulunmasına imkân verebilirsiniz! Bağlantı: {url}\nSaygılarımla: {name}{company}",
      "Avrupa'nın en kapsamlı portallarından birine davetlisiniz! Bu davet kapsamında modern iş arama, iş ilanı verme, çevrim içi pazar, makine kiralama ve acil SOS usta yardımı portalında bir yıl ücretsiz ilan alanı kazandınız. Fırsatı kaçırmayın, şimdi kaydolun: {url}\nSaygılarımla: {name}"
    ],
    es:[
      "¡Ha recibido una invitación al portal de profesionales más avanzado de España y Europa, que acaba de ponerse en marcha! Regístrese ahora: al inscribirse a tiempo, ha obtenido un año completo de prueba del paquete Prémium Profi. Podrá publicar sus propios anuncios, recibir contactos directos de personas que buscan trabajo y lectores, y permitir que encuentren su anuncio en Internet a través de Google. Enlace: {url}\nUn cordial saludo: {name}{company}",
      "¡Ha recibido una invitación a uno de los portales más completos de Europa! Con esta invitación ha obtenido un año de espacio publicitario gratuito en un moderno portal de búsqueda de empleo, publicación de trabajos, mercado online, alquiler de maquinaria y asistencia urgente SOS de profesionales. No se lo pierda, regístrese ahora: {url}\nUn cordial saludo: {name}"
    ],
    ro:[
      "Ați primit o invitație pe cel mai avansat portal pentru meseriași din România și Europa, care se lansează acum! Înregistrați-vă acum: înscriindu-vă la momentul potrivit, ați primit un an întreg de probă pentru pachetul Prémium Profi. Puteți publica propriile anunțuri, persoanele care caută un loc de muncă și cititorii vă pot contacta direct, iar anunțul dumneavoastră poate fi găsit pe internet prin Google! Link: {url}\nCu stimă: {name}{company}",
      "Ați primit o invitație pe unul dintre cele mai complexe portaluri din Europa! Ca parte a invitației, ați primit un an de spațiu publicitar gratuit pe un portal modern pentru căutarea unui loc de muncă, publicarea de lucrări, piață online, închirierea utilajelor și intervenții urgente SOS ale meseriașilor. Nu ratați ocazia, înregistrați-vă acum: {url}\nCu stimă: {name}"
    ],
    pl:[
      "Otrzymali Państwo zaproszenie do najbardziej zaawansowanego portalu dla fachowców w Polsce i Europie, który właśnie rozpoczyna działalność! Prosimy zarejestrować się teraz: dzięki zgłoszeniu w odpowiednim czasie otrzymali Państwo pełny rok próbny pakietu Prémium Profi. Można publikować własne ogłoszenia, osoby szukające pracy i czytelnicy mogą kontaktować się bezpośrednio, a ogłoszenie może zostać znalezione w internecie przez Google! Link: {url}\nZ poważaniem: {name}{company}",
      "Otrzymali Państwo zaproszenie do jednego z najbardziej kompleksowych portali w Europie! W ramach zaproszenia otrzymali Państwo rok bezpłatnej powierzchni reklamowej w nowoczesnym portalu do szukania pracy, zlecania prac, handlu online, wynajmu maszyn i pilnej pomocy fachowców SOS. Nie przegapcie tej okazji, zarejestrujcie się teraz: {url}\nZ poważaniem: {name}"
    ],
    it:[
      "Ha ricevuto un invito al portale per professionisti più avanzato d'Italia e d'Europa, che sta per iniziare la sua attività! Si registri ora: iscrivendosi al momento giusto, ha ricevuto un anno completo di prova del pacchetto Prémium Profi. Potrà pubblicare i propri annunci, ricevere contatti diretti da persone in cerca di lavoro e lettori, e far trovare il suo annuncio su Internet tramite Google! Link: {url}\nCordiali saluti: {name}{company}",
      "Ha ricevuto un invito a uno dei portali più completi d'Europa! Con questo invito ha ricevuto un anno di spazio pubblicitario gratuito su un moderno portale per cercare lavoro, pubblicare incarichi, acquistare e vendere online, noleggiare macchinari e richiedere assistenza urgente SOS da professionisti. Non perda l'occasione, si registri ora: {url}\nCordiali saluti: {name}"
    ],
    nl:[
      "U bent uitgenodigd voor het meest geavanceerde vakmensenportaal van Nederland en Europa, dat nu van start gaat! Registreer u nu: door u op het juiste moment aan te melden, hebt u een volledig proefjaar voor het Prémium Profi-pakket ontvangen. U kunt eigen advertenties plaatsen, werkzoekenden en lezers kunnen rechtstreeks contact met u opnemen en uw advertentie kan op internet via Google worden gevonden! Link: {url}\nMet vriendelijke groet: {name}{company}",
      "U bent uitgenodigd voor een van de meest complete portalen van Europa! Met deze uitnodiging hebt u een jaar gratis advertentieruimte ontvangen op een modern portaal voor werk zoeken, opdrachten plaatsen, een online marktplaats, machineverhuur en dringende SOS-hulp van vakmensen. Mis deze kans niet en registreer u nu: {url}\nMet vriendelijke groet: {name}"
    ],
    de:[
      "Sie sind zum fortschrittlichsten Fachkräfteportal Deutschlands und Europas eingeladen, das jetzt startet! Registrieren Sie sich jetzt: Mit Ihrer rechtzeitigen Anmeldung erhalten Sie ein vollständiges kostenloses Probejahr für das Paket Prémium Profi. Sie können eigene Anzeigen veröffentlichen, Arbeitssuchende und Leser können Sie direkt kontaktieren, und Ihre Anzeige kann im Internet über Google gefunden werden! Link: {url}\nMit freundlichen Grüßen: {name}{company}",
      "Sie sind zu einem der umfassendsten Portale Europas eingeladen! Im Rahmen dieser Einladung erhalten Sie ein Jahr kostenlose Werbefläche auf einem modernen Portal für die Stellensuche, Auftragsvergabe, einen Online-Marktplatz, Maschinenvermietung und sofortige SOS-Fachkräftehilfe. Verpassen Sie diese Gelegenheit nicht und registrieren Sie sich jetzt: {url}\nMit freundlichen Grüßen: {name}"
    ],
    at:[
      "Sie sind zum fortschrittlichsten Fachkräfteportal Österreichs und Europas eingeladen, das jetzt startet! Registrieren Sie sich jetzt: Mit Ihrer rechtzeitigen Anmeldung erhalten Sie ein vollständiges kostenloses Probejahr für das Paket Prémium Profi. Sie können eigene Anzeigen veröffentlichen, Arbeitssuchende und Leser können Sie direkt kontaktieren, und Ihre Anzeige kann im Internet über Google gefunden werden! Link: {url}\nMit freundlichen Grüßen: {name}{company}",
      "Sie sind zu einem der umfassendsten Portale Europas eingeladen! Im Rahmen dieser Einladung erhalten Sie ein Jahr kostenlose Werbefläche auf einem modernen Portal für die Stellensuche, Auftragsvergabe, einen Online-Marktplatz, Maschinenvermietung und sofortige SOS-Fachkräftehilfe. Verpassen Sie diese Gelegenheit nicht und registrieren Sie sich jetzt: {url}\nMit freundlichen Grüßen: {name}"
    ],
    mk:[
      "Добивте покана за најнапредниот портал за занаетчии во Северна Македонија и Европа, кој започнува со работа! Регистрирајте се сега: со навремено пријавување добивте цела година пробно користење на пакетот Prémium Profi. Можете да објавувате сопствени огласи, лицата што бараат работа и читателите можат директно да ве контактираат, а вашиот оглас може да се најде на интернет преку Google! Врска: {url}\nСо почит: {name}{company}",
      "Добивте покана за еден од најсеопфатните портали во Европа! Со оваа покана добивте една година бесплатен простор за огласување на современ портал за барање работа, објавување работни задачи, онлајн пазар, изнајмување машини и итна СОС помош од мајстори. Не ја пропуштајте можноста, регистрирајте се сега: {url}\nСо почит: {name}"
    ],
    bg:[
      "Получихте покана за най-развития портал за майстори в България и Европа, който започва работа сега! Регистрирайте се сега: с навременното си записване получихте пълна година пробен период за пакета Prémium Profi. Можете да публикувате собствени обяви, търсещите работа и читателите могат да се свържат директно с вас, а обявата ви може да бъде намерена в интернет чрез Google! Връзка: {url}\nС уважение: {name}{company}",
      "Получихте покана за един от най-комплексните портали в Европа! Като част от поканата получихте една година безплатно рекламно пространство в съвременен портал за търсене на работа, възлагане на задачи, онлайн пазар, наем на машини и спешна СОС помощ от майстори. Не пропускайте възможността, регистрирайте се сега: {url}\nС уважение: {name}"
    ],
    al:[
      "Keni marrë një ftesë për portalin më të përparuar të mjeshtërve në Shqipëri dhe Evropë, që po fillon tani! Regjistrohuni tani: duke u regjistruar në kohën e duhur, keni përfituar një vit të plotë prove të paketës Prémium Profi. Mund të publikoni shpalljet tuaja, punëkërkuesit dhe lexuesit mund t'ju kontaktojnë drejtpërdrejt dhe shpallja juaj mund të gjendet në internet përmes Google! Lidhja: {url}\nMe respekt: {name}{company}",
      "Keni marrë një ftesë për një nga portalet më gjithëpërfshirëse në Evropë! Me këtë ftesë keni përfituar një vit hapësirë reklamimi falas në një portal modern për kërkim pune, publikim detyrash, treg online, marrje me qira të makinerive dhe ndihmë urgjente SOS nga mjeshtrit. Mos e humbisni mundësinë, regjistrohuni tani: {url}\nMe respekt: {name}"
    ],
    pt:[
      "Recebeu um convite para o portal de profissionais mais avançado de Portugal e da Europa, que está agora a iniciar a sua atividade! Registe-se já: ao inscrever-se no momento certo, recebeu um ano completo de experiência do pacote Prémium Profi. Pode publicar os seus próprios anúncios, os candidatos a emprego e os leitores podem contactá-lo diretamente e o seu anúncio pode ser encontrado na Internet através do Google! Ligação: {url}\nCom os melhores cumprimentos: {name}{company}",
      "Recebeu um convite para um dos portais mais completos da Europa! Com este convite recebeu um ano de espaço publicitário gratuito num portal moderno para procurar emprego, publicar trabalhos, comprar e vender online, alugar máquinas e solicitar assistência urgente SOS de profissionais. Não perca esta oportunidade, registe-se já: {url}\nCom os melhores cumprimentos: {name}"
    ],
    gr:[
      "Λάβατε πρόσκληση στην πιο προηγμένη πύλη τεχνιτών της Ελλάδας και της Ευρώπης, η οποία ξεκινά τώρα! Εγγραφείτε τώρα: με την έγκαιρη εγγραφή σας αποκτήσατε έναν πλήρη χρόνο δοκιμής του πακέτου Prémium Profi. Μπορείτε να δημοσιεύετε δικές σας αγγελίες, όσοι αναζητούν εργασία και οι αναγνώστες μπορούν να επικοινωνούν απευθείας μαζί σας και η αγγελία σας μπορεί να βρεθεί στο διαδίκτυο μέσω του Google! Σύνδεσμος: {url}\nΜε εκτίμηση: {name}{company}",
      "Λάβατε πρόσκληση σε μία από τις πιο ολοκληρωμένες πύλες της Ευρώπης! Με αυτή την πρόσκληση αποκτήσατε έναν χρόνο δωρεάν διαφημιστικού χώρου σε μια σύγχρονη πύλη για αναζήτηση εργασίας, δημοσίευση έργων, διαδικτυακή αγορά, ενοικίαση μηχανημάτων και επείγουσα βοήθεια SOS από τεχνίτες. Μην χάσετε την ευκαιρία, εγγραφείτε τώρα: {url}\nΜε εκτίμηση: {name}"
    ],
  };
  function validUrl(value) {
    try {const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&u.hostname.includes(".")?u.href:null;}catch{return null;}
  }
  function compose(code,variation,name,company,url) {
    const c=countries.find(c=>c.code===code);
    if(!c || !["contractor","ecosystem"].includes(variation))throw Error("Ismeretlen ország vagy változat.");
    const target=validUrl(url);
    if(!target)throw Error("Érvényes HTTPS célcím szükséges.");
    const body=copy[code][variation==="contractor"?0:1].toLocaleUpperCase(c.locale);
    const fields={URL:target,NAME:(name.trim()||"…").toLocaleUpperCase(c.locale),COMPANY:company.trim()?" — "+company.trim().toLocaleUpperCase(c.locale):""};
    return c.title+"\n"+c.slogan+"\n\n"+body.replace(/\{(URL|NAME|COMPANY)\}/g,(_,key)=>fields[key]);
  }
  function links(message,title) {
    return {whatsapp:"https://wa.me/?text="+encodeURIComponent(message),viber:"viber://forward?text="+encodeURIComponent(message),mail:"mailto:?subject="+encodeURIComponent(title)+"&body="+encodeURIComponent(message)};
  }
  const api={countries,copy,compose,links,validUrl};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else root.AdrFriendMatrix=api;
})(typeof globalThis!=="undefined"?globalThis:this);
