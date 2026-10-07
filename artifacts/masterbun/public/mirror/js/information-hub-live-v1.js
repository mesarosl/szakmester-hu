(function(){const __mirrorBase=new URL("../../",document.currentScript?.src||location.href).pathname.replace(/\/$/,"");function __mirrorPath(){const path=window.location.pathname;return __mirrorBase&&path.startsWith(__mirrorBase+"/")?path.slice(__mirrorBase.length):path;}
/* Compact, progressive information guides for the older Szakmester.hu bundle. */
(() => {
  "use strict";

  const CATEGORY_BASE = "/categorii";
  const MASTER_PATH = "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
  const WORKER_PATH = "/persoane-in-cautarea-unui-loc-de-munca";
  const JOB_PATH = "/bursa-de-lucrari";
  const workerSlides = [
    {
      title: "Cauți lucru? Arată ce știi să faci.",
      intro: "Scurt ghid pentru funcționarea planificată a profilului de căutare de loc de muncă.",
      notice: "În prezent, formularul de aplicare trimite date doar pentru verificarea de către administrator; nu creează un cont de autentificare. Afișarea pe site-ul partener din străinătate este în curs de dezvoltare, iar publicarea sarcinilor de lucru este suspendată.",
      image: "worker-profile.svg",
      alt: "Ilustrație demonstrativă a profilului de căutare de loc de muncă",
      takeaways: ["Anunțul de căutare de loc de muncă este 0 Ft; căutarea de loc de muncă este 0 Ft.", "Fișa încă nu creează un cont de autentificare; afișarea publică este suspendată."],
      details: ["Afișarea pe site-ul partener din străinătate este în curs de dezvoltare. Publicarea sarcinilor de lucru este în prezent suspendată."]
    },
    {
      title: "1. Anunțul tău este 0 Ft – cu date reale",
      image: "worker-profile.svg", alt: "Ilustrație demonstrativă a profilului de căutare de loc de muncă",
      takeaways: ["Căutarea de loc de muncă, contul planificat și anunțul de căutare de loc de muncă sunt toate 0 Ft.", "Profilul public poate fi anonim sau afișat cu nume."],
      details: ["Pentru înregistrare, introduci date personale reale; acestea nu ajung automat pe profilul public.", "Poți apărea și cu nume, cu prenume sau poreclă, fără nume de familie – de exemplu: Ilona 26."]
    },
    {
      title: "2. Publică doar date sigure",
      image: "worker-profile.svg", alt: "Ilustrație de profil care avertizează asupra protecției datelor",
      takeaways: ["Nu încărca CV-ul și nu afișa date de contact.", "Tu decizi cu cine îți împărtășești datele de contact."],
      details: ["Nu scrie număr de telefon, adresă de e-mail, adresă exactă sau alte date de identificare în prezentare.", "Conform planurilor, poți folosi o fotografie sau unul dintre cele 20 de icoane selectabile ale sistemului."]
    },
    {
      title: "3. Descrie ce fel de muncă cauți",
      image: "worker-path.svg", alt: "Ilustrație care prezintă direcțiile de căutare a unui loc de muncă",
      takeaways: ["Indică experiența ta, domeniul căutat și regimul de lucru.", "Lungimea planificată a prezentării este de 200–800 de caractere."],
      details: ["Poți marca separat în ce meserii ai lucrat anterior și în ce domeniu cauți de lucru.", "Alege dacă ești în căutarea unei munci ocazionale, cu normă întreagă sau cu normă parțială. Indică situația ta – de exemplu, elev/student sau pensionar – și, de asemenea, dacă ai vrea să treci într-un nou domeniu de activitate."]
    },
    {
      title: "4. Dacă lucrezi în străinătate, alege limba",
      image: "worker-path.svg", alt: "Ilustrație care simbolizează alegerea țării și a limbii",
      takeaways: ["Pentru fiecare țară-țintă, oferă prezentarea în limba folosită acolo.", "Fără textul în limba corespunzătoare, profilul nu va apărea pe lista acelei țări."],
      details: ["Indică în ce țară cauți de lucru, de exemplu în România, în Austria sau în Germania.", "În Austria și Germania este necesară o prezentare în limba germană; traducerea trebuie, de asemenea, să aibă 200–800 de caractere și să reflecte cu exactitate varianta în limba maghiară."]
    },
    {
      title: "5. Tu decizi despre afișarea publică",
      image: "worker-profile.svg", alt: "Ilustrație care simbolizează setările de confidențialitate ale profilului public",
      takeaways: ["Profilul tău poate apărea cu nume sau anonim.", "Doar un profil permis și aprobat de administrator poate fi inclus pe listă."],
      details: ["În cadrul anunțului va fi vizibil din ce țară l-ai publicat – de exemplu: din România caută de muncă.", "Lista publică nu afișează datele personale de contact."]
    },
    {
      title: "6. Negociezi direct cu angajatorul",
      image: "worker-path.svg", alt: "Ilustrație care simbolizează consultarea directă dintre căutătorul de loc de muncă și angajator",
      takeaways: ["Despre muncă și salariu vorbești direct cu angajatorul.", "Căutarea unui loc de muncă este gratuită; platforma nu intermediază contracte."],
      details: ["Înțelegerea cu angajatorul nu are loc prin MasterBun.ro.", "Căutarea unui loc de muncă este gratuită; din partea platformei nu se percepe comision, taxă de plată sau obligație de încheiere a contractului. Sarcina platformei este să facă publică anunțarea, nu negocierea dintre părți."]
    }
  ];

  const jobSlides = [
    {
      title: "Publicarea unei lucrări – în 3 pași simpli",
      intro: "Așa ajunge lucrarea ta la meșterii care lucrează în apropierea ta.",
      notice: "Informație în prezent: publicarea publică a lucrărilor este suspendată temporar.",
      image: "job-steps.svg", alt: "Drumul sarcinii de muncă de la publicare până la ofertă",
      takeaways: ["Anunțarea lucrării este 0 Ft, solicitarea de ofertă este 0 Ft pentru comanditar.", "Descrierea poate ajunge la meșterii care lucrează în apropiere; publicarea este în prezent suspendată."],
      details: ["Această informare prezintă funcționarea planificată; publicarea publică a lucrărilor este în prezent suspendată.", "Cei 0 Ft se referă la anunț și la solicitarea de ofertă, iar despre tariful lucrării efectuate trebuie să vă înțelegeți cu meșterul."]
    },
    {
      title: "1. Publici lucrarea – 0 Ft",
      image: "job-steps.svg", alt: "Pașii publicării unei sarcini de muncă",
      takeaways: ["Descrii lucrarea, alegi meseria și localitatea.", "Strada și numărul casei nu sunt publicate."],
      details: ["Te înregistrezi, apoi descrii ce lucrare trebuie efectuată.", "Alegi un nume și un mod de contact: telefon sau e-mail. Publicarea sarcinii și solicitarea de ofertă sunt gratuite; despre tariful lucrării efectuate vă înțelegeți ulterior."]
    },
    {
      title: "2. Meșterii locali află despre ea",
      image: "job-steps.svg", alt: "Ilustrație care prezintă o sarcină ajunsă la meșterii locali",
      takeaways: ["Sistemul planificat caută meșteri în raza de 60 km, în funcție de meserie și de sarcină.", "Meșterii locali primesc prioritate."],
      details: ["Meșterii vizați primesc notificare pe fișa lor și prin e-mail, precum și un link către lucrare.", "Meșterul vede descrierea, numele ales de cel care a publicat și exclusiv contactul telefonic sau prin e-mail permis."]
    },
    {
      title: "3. Primești oferte, iar tu decizi",
      image: "job-steps.svg", alt: "Ilustrație care indică examinarea și selectarea ofertelor",
      takeaways: ["Analizezi înscrierile și tu alegi oferta potrivită.", "Detaliile lucrării și tariful le stabilești împreună cu meșterul ales."],
      details: ["Nu este obligatoriu să accepți oferta nepotrivită. Dintre ofertele sosite în intervalul de prioritate al meșterilor, cel care a publicat alege oferta care corespunde nevoilor sale."]
    },
    {
      title: "Ce se întâmplă dacă nu există o ofertă potrivită?",
      image: "job-privacy.svg", alt: "Ilustrație care simbolizează o afișare extinsă temporizată, condiționată",
      takeaways: ["După 24 de ore, cel care a publicat poate solicita manual afișarea extinsă, dacă nu există o ofertă potrivită.", "După 48 de ore, aceasta poate deveni automată doar în lipsa unei oferte potrivite."],
      details: ["Oferta potrivită acceptată exclude afișarea extinsă automată.", "Această regulă de 24/48 de ore este funcționarea planificată, în prezent nu este activă. Niciun mod de afișare nu poate dezvălui adresa exactă sau datele de contact neautorizate de cel care a publicat."]
    },
    {
      title: "Tu decizi asupra datelor tale",
      image: "job-privacy.svg", alt: "Ilustrație care simbolizează protejarea datelor celui care publică o lucrare",
      takeaways: ["Se văd localitatea și esența lucrării, nu adresa exactă.", "Poate fi partajat doar modul de contact autorizat de tine."],
      details: ["Poți folosi un nume ales și poți indica dacă să fii contactat telefonic sau prin e-mail.", "Înregistrarea și publicarea publică a lucrărilor sunt în prezent suspendate; aceasta este prezentarea funcționării planificate."]
    }
  ];

  const css = `
    .ih-live-guide{box-sizing:border-box;width:min(100% - 32px,1040px);margin:20px auto 30px;color:#102a4a;font-family:inherit}
    .ih-live-guide *,.ih-category-info *{box-sizing:border-box}
    .ih-live-guide__card{overflow:hidden;border:1px solid #d9dfdf;border-top:5px solid #e96b16;border-radius:16px;background:#fbf7ed;box-shadow:0 10px 28px rgba(16,42,74,.09)}
    .ih-live-guide--worker .ih-live-guide__card{background:#102a4a;color:#fff}
    .ih-live-guide__warning{margin:0;padding:10px 16px;border-bottom:1px solid #e7c69e;background:#fff0d9;color:#74350e;font-size:13px;font-weight:800;line-height:1.45}
    .ih-live-guide__body{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:24px;align-items:center;padding:20px 24px 14px}
    .ih-live-guide__copy{min-width:0}
    .ih-live-guide__eyebrow{margin:0 0 8px;color:#a34a13;font-size:10px;font-weight:850;letter-spacing:.13em;text-transform:uppercase}
    .ih-live-guide--worker .ih-live-guide__eyebrow{color:#fbbf24}
    .ih-live-guide__title{margin:0;color:#102a4a;font-size:clamp(20px,2.7vw,28px);font-weight:850;line-height:1.18;letter-spacing:-.02em}
    .ih-live-guide--worker .ih-live-guide__title{color:#fff}
    .ih-live-guide__takeaways{display:grid;gap:7px;margin:12px 0 0;padding:0;list-style:none}
    .ih-live-guide__takeaways li{position:relative;padding-left:16px;color:#263e58;font-size:14px;font-weight:650;line-height:1.45}
    .ih-live-guide--worker .ih-live-guide__takeaways li{color:#f1f5f9}
    .ih-live-guide__takeaways li:before{position:absolute;top:.55em;left:0;width:7px;height:7px;border-radius:50%;background:#e96b16;content:""}
    .ih-live-guide__details{margin-top:12px}
    .ih-live-guide__details summary{width:fit-content;color:#9b4613;font-size:12px;font-weight:800;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
    .ih-live-guide--worker .ih-live-guide__details summary{color:#fbbf24}
    .ih-live-guide__detail-copy{margin-top:9px;padding:10px 13px;border-left:3px solid #e96b16;border-radius:0 8px 8px 0;background:#f3ede2}
    .ih-live-guide--worker .ih-live-guide__detail-copy{background:#1d385b}
    .ih-live-guide__detail-copy p{margin:0 0 7px;color:#334960;font-size:12px;line-height:1.5}
    .ih-live-guide--worker .ih-live-guide__detail-copy p{color:#e2e8f0}
    .ih-live-guide__detail-copy p:last-child{margin-bottom:0}
    .ih-live-guide__art{display:flex;min-height:132px;align-items:center;justify-content:center;padding:12px;border-radius:12px;background:#e9eff0}
    .ih-live-guide--worker .ih-live-guide__art{background:#1d385b}
    .ih-live-guide__art img{display:block;width:100%;height:108px;object-fit:contain}
    .ih-live-guide__controls{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 24px 14px}
    .ih-live-guide__controls button{display:inline-flex;min-width:38px;min-height:38px;align-items:center;justify-content:center;gap:5px;padding:0 11px;border:1px solid #b8c6cd;border-radius:8px;background:#fbf7ed;color:#102a4a;font:inherit;font-size:12px;font-weight:800;cursor:pointer}
    .ih-live-guide--worker .ih-live-guide__controls button{border-color:#64748b;background:#fff}
    .ih-live-guide__controls button:hover:not(:disabled){background:#e6eced}
    .ih-live-guide__controls button:disabled{opacity:.45;cursor:not-allowed}
    .ih-live-guide__controls button[aria-current=step]{border-color:#102a4a;background:#102a4a;color:#fbf7ed}
    .ih-live-guide--worker .ih-live-guide__controls button[aria-current=step]{border-color:#f97316;background:#f97316;color:#102a4a}
    .ih-live-guide__steps{display:flex;justify-content:center;gap:4px}
    .ih-live-guide__sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
    .ih-live-guide :focus-visible,.ih-category-info :focus-visible{outline:3px solid #e96b16;outline-offset:3px}
    .ih-category-info{width:min(100% - 32px,1100px);margin:26px auto;padding:18px 20px;border:1px solid #d9dfdf;border-top:4px solid #e96b16;border-radius:14px;background:#fbf7ed;color:#102a4a;box-shadow:0 8px 24px rgba(16,42,74,.06)}
    .ih-category-info__eyebrow{margin:0 0 5px;color:#a34a13;font-size:10px;font-weight:850;letter-spacing:.13em;text-transform:uppercase}
    .ih-category-info h2{margin:0;color:#102a4a;font-size:clamp(20px,2.5vw,26px);line-height:1.2}
    .ih-category-info__intro{margin:7px 0 14px;color:#52677a;font-size:13px;line-height:1.5}
    .ih-category-info__topics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    .ih-category-info__topic{padding:13px;border:1px solid #dfe5e5;border-radius:10px;background:#fff}
    .ih-category-info__topic h3{margin:0 0 6px;color:#102a4a;font-size:15px}
    .ih-category-info__topic p{margin:0;color:#40576d;font-size:12px;line-height:1.5}
    .ih-category-info__topic a{display:inline-block;margin-top:9px;color:#9b4613;font-size:12px;font-weight:800;text-decoration:underline;text-underline-offset:3px}
    [data-ih-category-detail-hero] .flex.items-center.gap-5{min-width:0}
    @media(max-width:639px){
      [data-ih-category-detail-hero] .flex.items-center.gap-5{align-items:flex-start;flex-direction:column;gap:12px}
      [data-ih-category-detail-hero] .flex.items-center.gap-5>:last-child{width:100%;min-width:0}
      [data-ih-category-detail-hero] h1,
      [data-ih-category-detail-hero] p{overflow-wrap:anywhere}
    }
    @media(max-width:650px){
      .ih-live-guide{width:calc(100% - 24px);margin:14px auto 22px}
      .ih-live-guide__body{grid-template-columns:minmax(0,1fr) 86px;gap:10px;padding:15px 15px 11px}
      .ih-live-guide__art{min-height:82px;padding:5px}.ih-live-guide__art img{height:70px}
      .ih-live-guide__title{font-size:20px}.ih-live-guide__takeaways li{font-size:12px}
      .ih-live-guide__controls{padding:0 12px 12px;gap:4px}.ih-live-guide__steps{gap:2px}
      .ih-live-guide__steps button{min-width:27px;padding:0 4px}.ih-live-guide__arrow-label{display:none}
      .ih-category-info{width:calc(100% - 24px);padding:15px}
      .ih-category-info__topics{grid-template-columns:1fr}
    }
    @media(prefers-reduced-motion:reduce){.ih-live-guide *,.ih-category-info *{scroll-behavior:auto!important;transition:none!important}}
    /* A compact editorial layout, distinct from the old beige information boxes. */
    .ih-live-guide{width:min(100% - 32px,1120px);margin:34px auto 46px}
    .ih-live-guide__card{border:1px solid #ced8e2;border-radius:25px;background:#fffaf2;box-shadow:0 22px 60px rgba(13,35,71,.14)}
    .ih-live-guide--worker .ih-live-guide__card{border-color:#244a73;background:#132c50;color:#fff}
    .ih-live-guide__warning{padding:12px 28px;border:0;background:#102a4a;color:#fff;font-weight:700}
    .ih-worker-fee{display:flex;align-items:center;gap:13px;width:fit-content;max-width:640px;margin:20px 0 0;padding:10px 17px;border:1px solid rgba(255,173,117,.45);border-radius:14px;background:rgba(255,156,91,.15);color:#fff4e8}
    .ih-worker-fee strong{flex:none;color:#ffb376;font-family:"Outfit","DM Sans",sans-serif;font-size:32px;line-height:1}
    .ih-worker-fee span{font-size:12px;font-weight:650;line-height:1.45}
    .ih-live-guide--worker .ih-live-guide__warning{background:#0b1b38;color:#f5ebd8}
    .ih-live-guide__pricing{display:flex;align-items:center;gap:25px;min-height:113px;padding:17px 32px;background:linear-gradient(115deg,#fff0d3 0%,#ffe1b7 62%,#ffd3a2 100%);border-bottom:1px solid rgba(170,102,36,.16)}
    .ih-live-guide--worker .ih-live-guide__pricing{background:linear-gradient(115deg,#f47722 0%,#fa9a4d 100%)}
    .ih-live-guide__price{color:#102a4a;font-family:"Outfit","DM Sans",sans-serif;font-size:clamp(48px,6vw,82px);font-weight:900;line-height:.84;letter-spacing:-.08em;white-space:nowrap}
    .ih-live-guide__pricing-text{display:grid;gap:5px;padding-left:22px;border-left:1px solid rgba(16,42,74,.22);color:#102a4a}
    .ih-live-guide__pricing-text strong{font-size:clamp(15px,1.7vw,21px);line-height:1.2}
    .ih-live-guide__pricing-text span{font-size:13px;line-height:1.4}
    .ih-live-guide__body{grid-template-columns:minmax(0,1fr) minmax(210px,34%);min-height:300px;gap:32px;padding:30px 32px}
    .ih-live-guide__eyebrow{width:fit-content;margin-bottom:14px;padding:7px 12px;border-radius:100px;background:#e9eff4;color:#21446e}
    .ih-live-guide--worker .ih-live-guide__eyebrow{background:#244a73;color:#ffcb88}
    .ih-live-guide__title{max-width:660px;font-family:"Outfit","DM Sans",sans-serif;font-size:clamp(29px,3.4vw,46px);letter-spacing:-.045em;line-height:1.07}
    .ih-live-guide__takeaways{gap:12px;margin-top:20px}
    .ih-live-guide__takeaways li{padding-left:23px;font-size:15px;font-weight:600}
    .ih-live-guide__takeaways li:before{width:10px;height:10px;background:#f27321;box-shadow:0 0 0 4px #fde5d0}
    .ih-live-guide__details{margin-top:24px}
    .ih-live-guide__details summary{font-size:14px}
    .ih-live-guide__art{position:relative;min-height:245px;padding:22px;border-radius:21px;background:radial-gradient(circle at 70% 22%,#fff6e8 0%,transparent 48%),linear-gradient(145deg,#dee9ee,#bed4dd);overflow:hidden}
    .ih-live-guide__art:before{position:absolute;inset:12px;border:1px solid rgba(16,42,74,.12);border-radius:16px;content:"";pointer-events:none}
    .ih-live-guide--worker .ih-live-guide__art{background:radial-gradient(circle at 70% 25%,#386c99,#102643 72%)}
    .ih-live-guide__art img{position:relative;height:230px;filter:drop-shadow(0 12px 14px rgba(16,42,74,.14))}
    .ih-live-guide__controls{min-height:66px;padding:11px 24px 14px;border-top:1px solid rgba(16,42,74,.12);background:#f2f5f4}
    .ih-live-guide--worker .ih-live-guide__controls{background:#e7edef}
    .ih-live-guide__controls button{border-radius:12px}
    .ih-category-info{position:relative;overflow:hidden;width:min(100% - 32px,1120px);margin:26px auto 42px;padding:32px;border:0;border-radius:24px;background:radial-gradient(circle at 95% 0%,#345484 0%,transparent 42%),#132b50;color:white;box-shadow:0 22px 58px rgba(12,33,66,.2)}
    .ih-category-info:before{position:absolute;top:-70px;right:-60px;width:250px;height:250px;border:1px solid rgba(255,255,255,.16);border-radius:50%;content:"";pointer-events:none}
    .ih-category-info__eyebrow{color:#ffad6c;font-size:11px}
    .ih-category-info h2{position:relative;max-width:730px;color:#fff;font-family:"Outfit","DM Sans",sans-serif;font-size:clamp(27px,3.5vw,43px);letter-spacing:-.045em}
    .ih-category-info__intro{max-width:790px;margin:13px 0 25px;color:#d4e1ee;font-size:15px}
    .ih-category-info__topics{gap:14px}
    .ih-category-info__topic{position:relative;display:flex;flex-direction:column;min-height:235px;padding:23px;border:1px solid rgba(255,255,255,.17);border-radius:17px;background:#fffaf2;box-shadow:0 10px 25px rgba(3,15,34,.13);transition:transform .2s,box-shadow .2s}
    .ih-category-info__topic:hover{transform:translateY(-5px);box-shadow:0 18px 32px rgba(3,15,34,.2)}
    .ih-category-info__topic h3{margin:0 0 10px;font-size:21px;letter-spacing:-.02em}
    .ih-category-info__topic p{font-size:13px;line-height:1.55}
    .ih-category-info__topic a{margin-top:auto;padding-top:22px;color:#98410f;font-size:13px}
    .ih-category-info__fee{align-self:flex-start;margin-bottom:22px;padding:6px 11px;border-radius:100px;background:#ffdfbd;color:#703110;font-size:12px;font-weight:900;letter-spacing:.04em}
    .ih-category-info__fee--master{background:#dde7f0;color:#24466b}
    .ih-master-quote{display:flex;align-items:center;gap:18px;margin:26px auto 15px;padding:16px 24px;width:min(100% - 32px,1120px);border-radius:19px;background:linear-gradient(110deg,#142f54,#285484);color:#fff;box-shadow:0 16px 34px rgba(12,33,66,.18)}
    .ih-master-quote strong{flex:none;color:#ffb376;font-family:"Outfit","DM Sans",sans-serif;font-size:clamp(25px,3vw,38px);letter-spacing:-.04em}
    .ih-master-quote span{font-size:14px;font-weight:650;line-height:1.5}
    .master-guide-live:not(.ih-upgraded-master){max-width:1050px;width:min(100% - 32px,1050px);margin:30px auto 24px}
    .master-guide-live:not(.ih-upgraded-master) .master-guide-live__card{padding:30px 34px;border:1px solid #c7d9dc;border-radius:23px;background:linear-gradient(125deg,#fffaf2 50%,#edf3f1);box-shadow:0 25px 60px rgba(12,33,66,.13)}
    .master-guide-live:not(.ih-upgraded-master) .master-guide-live__top{margin-bottom:23px}
    .master-guide-live:not(.ih-upgraded-master) .master-guide-live__eyebrow{padding:8px 12px;border-radius:100px;background:#e8eef0;color:#21446e}
    .master-guide-live:not(.ih-upgraded-master) .master-guide-live__body{grid-template-columns:minmax(0,1fr) minmax(200px,32%);gap:29px}
    .master-guide-live:not(.ih-upgraded-master) .master-guide-live__title{font-family:"Outfit","DM Sans",sans-serif;font-size:clamp(29px,3.4vw,43px);line-height:1.08;letter-spacing:-.045em}
    .master-guide-live:not(.ih-upgraded-master) .master-guide-live__takeaways{gap:11px;margin-top:22px}
    .master-guide-live:not(.ih-upgraded-master) .master-guide-live__takeaways li{font-size:15px}
    .master-guide-live:not(.ih-upgraded-master) .master-guide-live__art{min-height:260px;border-radius:20px;background:radial-gradient(circle at 72% 18%,#faf5e9,#cbdfe0 75%)}
    .master-guide-live:not(.ih-upgraded-master) .master-guide-live__art img{height:225px}
    .ih-upgraded-master{width:min(100% - 32px,1120px);max-width:none;filter:drop-shadow(0 22px 35px rgba(12,33,66,.14))}
    .ih-upgraded-master .master-guide-live__card{padding:30px 32px;border:1px solid #d4dee4;border-radius:24px;background:#fffaf2}
    .ih-upgraded-master .master-guide-live__top{margin-bottom:22px}
    .ih-upgraded-master .master-guide-live__body{grid-template-columns:minmax(0,1fr) minmax(210px,34%);gap:32px}
    .ih-upgraded-master .master-guide-live__eyebrow{padding:8px 12px;border-radius:100px;background:#e9eff4;color:#21446e}
    .ih-upgraded-master .master-guide-live__title{font-family:"Outfit","DM Sans",sans-serif;font-size:clamp(29px,3.4vw,44px);line-height:1.08;letter-spacing:-.045em}
    .ih-upgraded-master .master-guide-live__takeaways{gap:11px;margin-top:22px}
    .ih-upgraded-master .master-guide-live__takeaways li{font-size:15px}
    .ih-upgraded-master .master-guide-live__art{min-height:260px;border-radius:20px;background:radial-gradient(circle at 75% 20%,#f9f3e9,#cfdee4 72%)}
    .ih-upgraded-master .master-guide-live__art img{height:225px}
    .ih-upgraded-master .master-guide-live__controls button{border-radius:11px}
    @media(max-width:650px){
      .ih-live-guide{margin:22px auto 34px}
      .ih-live-guide__card{border-radius:19px}
      .ih-live-guide__warning{padding:11px 17px;font-size:12px}
      .ih-live-guide__pricing{min-height:96px;gap:15px;padding:16px}
      .ih-live-guide__price{font-size:53px}
      .ih-live-guide__pricing-text{gap:2px;padding-left:13px}
      .ih-live-guide__pricing-text strong{font-size:14px}
      .ih-live-guide__pricing-text span{font-size:11px}
      .ih-live-guide__body{grid-template-columns:minmax(0,1fr);gap:20px;padding:22px 18px}
      .ih-live-guide__title{font-size:30px}
      .ih-live-guide__takeaways li{font-size:14px}
      .ih-live-guide__art{min-height:160px}
      .ih-live-guide__art img{height:155px}
      .ih-category-info{padding:23px 18px}
      .ih-category-info__topic{min-height:0;padding:20px}
      .ih-master-quote{align-items:flex-start;flex-direction:column;gap:4px;padding:17px}
      .master-guide-live:not(.ih-upgraded-master) .master-guide-live__card{padding:20px 17px}
      .master-guide-live:not(.ih-upgraded-master) .master-guide-live__body{grid-template-columns:minmax(0,1fr);gap:18px}
      .master-guide-live:not(.ih-upgraded-master) .master-guide-live__title{font-size:29px}
      .master-guide-live:not(.ih-upgraded-master) .master-guide-live__art{min-height:170px}
      .master-guide-live:not(.ih-upgraded-master) .master-guide-live__art img{height:150px}
      .ih-upgraded-master .master-guide-live__card{padding:20px 17px}
      .ih-upgraded-master .master-guide-live__body{grid-template-columns:minmax(0,1fr);gap:18px}
      .ih-upgraded-master .master-guide-live__title{font-size:29px}
      .ih-upgraded-master .master-guide-live__art{min-height:170px}
      .ih-upgraded-master .master-guide-live__art img{height:150px}
    }
  `;

  const mounted = new Map();
  let scheduled = false;
  function routePath() {
    const hashPath = location.hash.split("?")[0];
    return hashPath.startsWith("#/") ? hashPath.slice(1) : __mirrorPath();
  }
  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function ensureStyles() {
    if (document.getElementById("information-hub-live-styles")) return;
    const style = node("style", "");
    style.id = "information-hub-live-styles";
    style.textContent = css;
    document.head.append(style);
  }
  function clearOwned() {
    mounted.forEach((controller, element) => {
      controller.abort();
      if (element.isConnected) element.remove();
    });
    mounted.clear();
  }
  function hasNativeGuide(kind) {
    if (kind === "worker") return !!document.querySelector("[data-worker-seeker-presentation]");
    if (kind === "job") return !!document.querySelector("[data-munkaborze-presentation]");
    return false;
  }
  function buildGuide(kind, slides) {
    const controller = new AbortController();
    const signal = controller.signal;
    const guide = node("section", `ih-live-guide ih-live-guide--${kind}`);
    guide.setAttribute("aria-label", kind === "worker" ? "Informații despre profilul celui care caută de lucru" : "Informație despre funcționarea planificată a Târgului de Muncă");
    const card = node("div", "ih-live-guide__card");
    card.tabIndex = 0;
    card.setAttribute("role", "region");
    card.setAttribute("aria-roledescription", "prezentare răsfoibilă");
    card.setAttribute("aria-label", kind === "worker" ? "Profil de căutător de loc de muncă – informație răsfoibilă" : "Funcționarea Târgului de Lucrări – ghid derulabil");
    const warning = node("p", "ih-live-guide__warning", kind === "worker"
      ? "Important: aceasta este prezentarea profilului de căutător de loc de muncă planificat. Fișa nu creează un cont, iar publicarea publică a sarcinilor de muncă este suspendată."
      : "Important: publicarea publică a sarcinilor de muncă este în prezent suspendată. Afișarea extinsă după 24/48 de ore este doar o funcționare planificată, acum nu este activă.");
    const pricing = node("div", "ih-live-guide__pricing");
    const pricingCopy = node("div", "ih-live-guide__pricing-text");
    pricingCopy.append(
      node("strong", "", kind === "worker" ? "Anunț de căutare a unui loc de muncă și căutare de muncă" : "Anunțarea unei lucrări și solicitarea de oferte"),
      node("span", "", kind === "worker" ? "Ambele sunt gratuite pentru persoana care caută de lucru · afișarea publică este acum în pauză." : "Ambele sunt gratuite pentru beneficiar · efectuarea lucrării nu este gratuită.")
    );
    pricing.append(node("span", "ih-live-guide__price", "0 lei"), pricingCopy);
    const body = node("div", "ih-live-guide__body");
    const copy = node("div", "ih-live-guide__copy");
    const art = node("div", "ih-live-guide__art");
    const image = node("img", "");
    image.decoding = "async";
    art.append(image);
    const controls = node("div", "ih-live-guide__controls");
    const previous = node("button", "ih-live-guide__arrow");
    previous.type = "button";
    previous.setAttribute("aria-label", "Diapozitivul anterior");
    previous.append(node("span", "", "‹"), node("span", "ih-live-guide__arrow-label", "Anterior"));
    const steps = node("div", "ih-live-guide__steps");
    steps.setAttribute("role", "group");
    steps.setAttribute("aria-label", "Selectarea diapozitivului");
    const next = node("button", "ih-live-guide__arrow");
    next.type = "button";
    next.setAttribute("aria-label", "Diapozitivul următor");
    next.append(node("span", "ih-live-guide__arrow-label", "Următorul"), node("span", "", "›"));
    const announce = node("span", "ih-live-guide__sr");
    announce.setAttribute("aria-live", "polite");
    announce.setAttribute("aria-atomic", "true");
    let current = 0;
    function render(index) {
      current = Math.max(0, Math.min(slides.length - 1, index));
      const slide = slides[current];
      const eyebrow = node("p", "ih-live-guide__eyebrow", kind === "worker" ? "MasterBun.ro · Persoane care caută de lucru" : "MasterBun.ro · Târg de muncă");
      const title = node("h2", "ih-live-guide__title", slide.title);
      const list = node("ul", "ih-live-guide__takeaways");
      slide.takeaways.forEach((point) => list.append(node("li", "", point)));
      copy.replaceChildren(eyebrow, title, list);
      if (slide.intro) {
        const intro = node("p", "", slide.intro);
        intro.style.cssText = "margin:10px 0 0;color:inherit;font-size:14px;font-weight:750;line-height:1.45";
        copy.insertBefore(intro, list);
      }
      const details = node("details", "ih-live-guide__details");
      const summary = node("summary", "", "Detalii și condiții");
      const detailCopy = node("div", "ih-live-guide__detail-copy");
      slide.details.forEach((text) => detailCopy.append(node("p", "", text)));
      details.append(summary, detailCopy);
      copy.append(details);
      image.src = `/images/information-hub/${slide.image}`;
      image.alt = slide.alt;
      image.onerror = () => { image.hidden = true; };
      image.onload = () => { image.hidden = false; };
      body.replaceChildren(copy, art);
      card.dataset.slide = String(current);
      previous.disabled = current === 0;
      next.disabled = current === slides.length - 1;
      Array.from(steps.children).forEach((button, position) => {
        if (position === current) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
      announce.textContent = `${current + 1}. diapozitiv, în total ${slides.length} dia. ${slide.title}`;
    }
    slides.forEach((slide, index) => {
      const button = node("button", "", String(index + 1));
      button.type = "button";
      button.setAttribute("aria-label", `${index + 1}. dia: ${slide.title}`);
      button.addEventListener("click", () => render(index), { signal });
      steps.append(button);
    });
    previous.addEventListener("click", () => render(current - 1), { signal });
    next.addEventListener("click", () => render(current + 1), { signal });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      render(current + (event.key === "ArrowRight" ? 1 : -1));
    }, { signal });
    controls.append(previous, steps, next, announce);
    card.append(warning, pricing, body);
    guide.append(card, controls);
    render(0);
    mounted.set(guide, controller);
    return guide;
  }
  function removeByClass(className) {
    document.querySelectorAll(className).forEach((element) => {
      const controller = mounted.get(element);
      if (controller) controller.abort();
      mounted.delete(element);
      element.remove();
    });
  }
  function placeGuide(kind, slides, target, where) {
    if (!target || hasNativeGuide(kind)) return;
    const existing = document.querySelector(`.ih-live-guide--${kind}`);
    if (existing) {
      const desiredParent = where === "before" ? target.parentNode : target.parentNode;
      const desiredNext = where === "before" ? target : target.nextSibling;
      if (desiredParent && (existing.parentNode !== desiredParent || existing.nextSibling !== desiredNext)) {
        desiredParent.insertBefore(existing, desiredNext);
      }
      return;
    }
    const guide = buildGuide(kind, slides);
    if (where === "before") target.parentNode.insertBefore(guide, target);
    else target.parentNode.insertBefore(guide, target.nextSibling);
  }

  function scanMaster(path) {
    const masterRoutes = ["/inregistrare/meserias", MASTER_PATH, "/mesterek", "/szakmesterek"];
    if (!masterRoutes.includes(path) || path === "/inregistrare/meserias") { removeByClass(".ih-master-quote"); return; }
    if (document.querySelector("[data-master-registration-presentation]")) return;
    const guide = document.querySelector(".master-guide-live");
    const availability = document.querySelector(".master-search__availability, .master-live__availability, .master-search__status");
    const panel = document.querySelector(".master-search__panel, .master-live__panel, .master-search-panel, [data-testid='master-search-filters']");
    const destination = availability || panel;
    if (!guide || !destination || !destination.parentNode) return;
    guide.classList.add("ih-upgraded-master");
    const next = destination.nextSibling;
    if (guide.parentNode !== destination.parentNode || guide !== next) {
      destination.parentNode.insertBefore(guide, next);
    }
    if (!destination.parentNode.querySelector(".ih-master-quote")) {
      const quote = node("div", "ih-master-quote");
      quote.append(node("strong", "", "Solicitare de oferte: 0 Ft"), node("span", "", "Pentru beneficiar, solicitarea de oferte este gratuită; prețul lucrării îl stabilește împreună cu meșterul. Profilurile publice ale meșterilor sunt în prezent în pauză."));
      destination.parentNode.insertBefore(quote, guide);
    }
  }
  function scanWorker(path) {
    if (path !== WORKER_PATH) { removeByClass(".ih-live-guide--worker"); return; }
    if (hasNativeGuide("worker")) { removeByClass(".ih-live-guide--worker"); return; }
    const availability = document.querySelector(".worker-search__availability, .worker-live__availability, .job-live__availability");
    const results = document.querySelector(".worker-search__results");
    const panel = document.querySelector(".worker-search__panel, .worker-live__panel, .job-live__panel");
    const hero = document.querySelector(".worker-search__hero, .worker-live__hero, .job-live__hero");
    const target = availability || results || panel || hero;
    const headingSibling = hero?.querySelector("h1")?.nextElementSibling;
    const lead = headingSibling?.tagName === "P" ? headingSibling : hero?.querySelector(".worker-search__lead, .worker-live__lead, p");
    if (lead && !hero.querySelector(".ih-worker-fee")) {
      const fee = node("p", "ih-worker-fee");
      fee.append(node("strong", "", "0 lei"), node("span", "", "Anunțarea și căutarea unui loc de muncă este gratuită. Afișarea publică este în prezent suspendată."));
      lead.after(fee);
    }
    if (target) placeGuide("worker", workerSlides, target, "after");
  }
  function scanJob(path) {
    const jobRoutes = [JOB_PATH, "/munkaborze"];
    if (!jobRoutes.includes(path)) { removeByClass(".ih-live-guide--job"); return; }
    if (hasNativeGuide("job")) { removeByClass(".ih-live-guide--job"); return; }
    const hero = document.querySelector(".job-search__hero, .job-live__hero");
    if (hero) placeGuide("job", jobSlides, hero, "before");
  }
  function childContaining(root, element) {
    let child = element;
    while (child && child.parentElement !== root) child = child.parentElement;
    return child?.parentElement === root ? child : null;
  }
  function categoryContent(host, pageRoot, categorySegments, pageHeading) {
    if (!categorySegments.length) {
      const categoryLink = Array.from(host.querySelectorAll("a[href]")).find((link) => {
        const href = (link.getAttribute("href") || "").split(/[?#]/)[0];
        const segments = href.startsWith(`${CATEGORY_BASE}/`)
          ? href.slice(CATEGORY_BASE.length + 1).split("/").filter(Boolean)
          : [];
        return segments.length === 1;
      });
      if (categoryLink) {
        return categoryLink.closest(".space-y-10") || categoryLink.closest(".py-10") || categoryLink;
      }
      return Array.from(pageRoot.querySelectorAll("div")).find((element) =>
        element.classList.contains("py-10")
      ) || null;
    }

    const subcategories = host.querySelector('section[aria-labelledby="subcategories-heading"]');
    if (subcategories) return subcategories;

    const detailHeading = Array.from(host.querySelectorAll("h2")).find((heading) =>
      heading.textContent?.trim() === "Descriere detaliată"
    );
    if (detailHeading) {
      return detailHeading.closest(".grid.grid-cols-1") ||
        detailHeading.closest(".whitespace-pre-line") ||
        detailHeading;
    }

    const detailCopy = host.querySelector(".whitespace-pre-line");
    if (detailCopy) {
      let content = detailCopy;
      while (content.parentElement && content.parentElement !== pageRoot &&
        !content.classList.contains("py-10")) {
        content = content.parentElement;
      }
      return content;
    }

    return pageHeading.closest('[class*="bg-[#0f1f4a]"]') || pageHeading;
  }
  function scanCategory(path) {
    if (!path.startsWith(CATEGORY_BASE)) { removeByClass(".ih-category-info"); return; }
    const host = document.querySelector("#root") || document.body;
    const guide = host.querySelector(".ih-category-info");
    if (document.querySelector("[data-category-information], [data-category-info], [data-category-info-section], [data-category-contextual-info], .category-information-section, .category-info-section")) {
      removeByClass(".ih-category-info");
      return;
    }
    const pageHeading = host.querySelector("h1");
    if (!pageHeading) {
      guide?.remove();
      return;
    }
    const categorySegments = path.slice(CATEGORY_BASE.length).split("/").filter(Boolean);
    const pageRoot = pageHeading.closest(".min-h-screen, main") || host;
    const categoryHero = pageHeading.closest('[class*="bg-[#0f1f4a]"]');
    if (categorySegments.length && categoryHero &&
      !categoryHero.hasAttribute("data-ih-category-detail-hero")) {
      categoryHero.setAttribute("data-ih-category-detail-hero", "");
    }
    const primaryContent = categoryContent(host, pageRoot, categorySegments, pageHeading);
    const anchor = childContaining(pageRoot, primaryContent) ||
      childContaining(pageRoot, categoryHero) ||
      childContaining(pageRoot, pageHeading);
    if (guide) {
      if (anchor?.parentNode && (guide.parentNode !== anchor.parentNode || anchor.nextElementSibling !== guide)) {
        anchor.parentNode.insertBefore(guide, anchor.nextSibling);
      }
      return;
    }

    const profession = categorySegments.length ? pageHeading?.textContent?.trim() : "";
    const context = profession ? `${profession}: ` : "";
    const categoryQuery = categorySegments.length
      ? `?category=${encodeURIComponent(categorySegments[0])}${categorySegments[1] ? `&subcategory=${encodeURIComponent(categorySegments[1])}` : ""}`
      : "";
    ensureStyles();
    const section = node("section", "ih-category-info");
    section.setAttribute("aria-labelledby", "ih-category-info-title");
    section.setAttribute("data-information-hub-category", "");
    const heading = node("h2", "", profession ? `Trei drumuri către meserie: ${profession}` : "Trei căi către ajutorul profesional potrivit");
    heading.id = "ih-category-info-title";
    section.append(node("p", "ih-category-info__eyebrow", "MasterBun.ro · informații"), heading);
    section.append(node("p", "ih-category-info__intro", "Categoriile te ajută să te orientezi printre meserii. Paginile de mai jos oferă informații în scopuri diferite; pauzele și condițiile actuale merită luate în considerare în toate cazurile."));
    const topics = node("div", "ih-category-info__topics");
    const items = [
      ["Szakemberek", `${context}în căutătorul de specialiști, cererea de ofertă a clientului este 0 Ft; pachetele maeștrilor se plătesc separat de aceasta. Profilurile publice ale maeștrilor și înregistrarea nouă sunt momentan suspendate.`, "Informații pentru meșteri", `${MASTER_PATH}${categoryQuery}`],
      ["Cei care caută de muncă", `${context}anunțul de căutare de loc de muncă este 0 Ft, căutarea de loc de muncă este 0 Ft. Fișa de înscriere nu creează momentan un cont de autentificare, afișarea publică este suspendată.`, "Pagina de căutare pentru cei care caută de lucru", `${WORKER_PATH}${categoryQuery}`],
      ["Târg de locuri de muncă", `${context}publicarea lucrării este 0 Ft, cererea de ofertă este 0 Ft pentru client; tariful lucrării se stabilește separat. Publicarea publică a sarcinilor este acum suspendată.`, "Informații despre târgul de muncă", `${JOB_PATH}${categoryQuery}`]
    ];
    items.forEach(([title, text, label, href], index) => {
      const topic = node("article", "ih-category-info__topic");
      topic.append(node("span", `ih-category-info__fee${index === 0 ? "  ih-category-info__fee--master" : ""}`, index === 0 ? "SOLICITARE OFERTĂ · 0 Ft" : index === 1 ? "ANUNȚ · 0 Ft" : "PUBLICARE + OFERTĂ · 0 Ft"));
      topic.append(node("h3", "", title), node("p", "", text));
      const link = node("a", "", label);
      link.href = href;
      topic.append(link);
      topics.append(topic);
    });
    section.append(topics);
    if (anchor?.parentNode) anchor.parentNode.insertBefore(section, anchor.nextSibling);
  }
  function scan() {
    mounted.forEach((controller, element) => {
      if (!element.isConnected) { controller.abort(); mounted.delete(element); }
    });
    ensureStyles();
    const path = routePath();
    scanMaster(path);
    scanWorker(path);
    scanJob(path);
    scanCategory(path);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; scan(); });
  }
  const root = document.getElementById("root") || document.body;
  const observer = new MutationObserver(schedule);
  observer.observe(root, { childList: true, subtree: true });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  schedule();
})();
})();