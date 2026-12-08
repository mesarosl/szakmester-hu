/* Compact, progressive information guides for the older Szakmester.hu bundle. */
(() => {
  "use strict";

  const CATEGORY_BASE = "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
  const MASTER_PATH = "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
  const WORKER_PATH = "/allasborze-allashirdetesek-allas-kereses";
  const JOB_PATH = "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok";
  const workerSlides = [
    {
      title: "Munkát keresel? Mutasd meg, mit tudsz.",
      intro: "Rövid útmutató a munkakeresői profil tervezett működéséhez.",
      notice: "Jelenleg a jelentkezési űrlap csak adminisztrátori ellenőrzésre küld adatlapot; nem hoz létre belépési fiókot. A külföldi társoldali megjelenés fejlesztés alatt áll, a nyilvános munkafeladat-feladás pedig szünetel.",
      image: "worker-profile.svg",
      alt: "Munkakeresői profil szemléltető illusztrációja",
      takeaways: ["A munkakeresői hirdetés 0 Ft; a munkakeresés 0 Ft.", "Az adatlap még nem hoz létre belépési fiókot; a nyilvános megjelenés szünetel."],
      details: ["A külföldi társoldali megjelenés fejlesztés alatt áll. A nyilvános munkafeladat-feladás jelenleg szünetel."]
    },
    {
      title: "1. A hirdetésed 0 Ft – valódi adatokkal",
      image: "worker-profile.svg", alt: "Munkakeresői profil szemléltető illusztrációja",
      takeaways: ["A munkakeresés, a tervezett fiók és a munkakeresői hirdetés egyaránt 0 Ft.", "A nyilvános profil lehet anonim vagy névvel megjelenő."],
      details: ["A regisztrációhoz valós személyes adatokat adsz meg; ezek nem kerülnek automatikusan a nyilvános profilra.", "Névvel is megjelenhetsz keresztnévvel vagy becenévvel, vezetéknév nélkül – például: Ilona 26."]
    },
    {
      title: "2. Csak biztonságos adatot tegyél közzé",
      image: "worker-profile.svg", alt: "Adatvédelemre figyelmeztető profilillusztráció",
      takeaways: ["Ne tölts fel önéletrajzot, és ne írj ki elérhetőséget.", "Az elérhetőségedet te döntöd el, kivel osztod meg."],
      details: ["Ne írj telefonszámot, e-mail-címet, pontos lakcímet vagy más azonosító adatot a bemutatkozásba.", "A tervek szerint egy fényképet vagy a rendszer 20 választható ikonjának egyikét használhatod."]
    },
    {
      title: "3. Írd le, milyen munkát keresel",
      image: "worker-path.svg", alt: "Munkakeresési irányokat bemutató illusztráció",
      takeaways: ["Jelöld a tapasztalatod, a keresett területet és a munkarendet.", "A bemutatkozás tervezett hossza 200–800 karakter."],
      details: ["Külön jelölheted, milyen szakmákban dolgoztál korábban, és milyen területen keresel munkát.", "Válaszd ki, alkalmi, teljes vagy részmunkaidős munkát keresel-e. Jelöld a helyzetedet – például tanuló vagy nyugdíjas –, és azt is, ha új munkaterületre váltanál."]
    },
    {
      title: "4. Külföldi munkánál válaszd ki a nyelvet",
      image: "worker-path.svg", alt: "Ország- és nyelvválasztást jelképező illusztráció",
      takeaways: ["Minden célországhoz az ott használt nyelven add meg a bemutatkozást.", "A megfelelő nyelvű szöveg nélkül a profil nem jelenik meg az adott ország listáján."],
      details: ["Jelöld meg, melyik országban keresel munkát, például Magyarországon, Ausztriában vagy Németországban.", "Ausztriában és Németországban német nyelvű bemutatkozás szükséges; a fordítás is 200–800 karakteres legyen, és pontosan tükrözze a magyar változatot."]
    },
    {
      title: "5. Te döntesz a nyilvános megjelenésről",
      image: "worker-profile.svg", alt: "Nyilvános profil adatvédelmi beállításait jelképező illusztráció",
      takeaways: ["A profilod névvel vagy anonim módon jelenhet meg.", "Csak engedélyezett és adminisztrátor által jóváhagyott profil kerülhet listára."],
      details: ["A hirdetés keretén belül látható lesz, melyik országból adtad fel – például: Magyarországról keres munkát.", "Személyes kapcsolati adatokat a nyilvános lista nem jelenít meg."]
    },
    {
      title: "6. A munkaadóval közvetlenül egyeztetsz",
      image: "worker-path.svg", alt: "Munkakereső és munkaadó közvetlen egyeztetését jelképező illusztráció",
      takeaways: ["A munkáról és a bérről közvetlenül a munkáltatóval beszélsz.", "A munkakeresés ingyenes; a platform nem közvetít szerződést."],
      details: ["A munkáltatóval való megállapodás nem a Szakmester.hu-n keresztül történik.", "A munkakeresés ingyenes; a platform felől nem terhel jutalék, fizetési vagy szerződéskötési kötelezettség. A platform feladata a hirdetés nyilvánossá tétele, nem a felek közötti tárgyalás."]
    }
  ];

  const jobSlides = [
    {
      title: "Munka feladása – 3 egyszerű lépésben",
      intro: "Így jut el a feladatod a közeledben dolgozó mesterekhez.",
      notice: "Jelenleg tájékoztató: a nyilvános feladatfeladás átmenetileg szünetel.",
      image: "job-steps.svg", alt: "Munkafeladat útja a feladástól az ajánlatig",
      takeaways: ["A munka meghirdetése 0 Ft, az ajánlatkérés 0 Ft a megrendelőnek.", "A leírás a közelben dolgozó mesterekhez juthat el; a feladás jelenleg szünetel."],
      details: ["Ez a tájékoztató a tervezett működést mutatja be; a nyilvános feladatfeladás jelenleg szünetel.", "A 0 Ft a hirdetésre és az ajánlatkérésre vonatkozik, az elvégzett munka díjáról a mesterrel kell megállapodni."]
    },
    {
      title: "1. Meghirdeted a munkát – 0 Ft",
      image: "job-steps.svg", alt: "Munkafeladat feladásának lépései",
      takeaways: ["Leírod a munkát, kiválasztod a szakmát és a települést.", "Az utca és a házszám nem kerül közzétételre."],
      details: ["Regisztrálsz, majd leírod, milyen munkát kell elvégezni.", "Választasz nevet és kapcsolattartást: telefon vagy e-mail. A feladat feladása és az ajánlatkérés ingyenes; az elvégzett munka díjáról később egyeztek meg."]
    },
    {
      title: "2. A helyi mesterek értesülnek róla",
      image: "job-steps.svg", alt: "Helyi mesterekhez eljutó feladatot szemléltető illusztráció",
      takeaways: ["A tervezett rendszer a szakma és a feladat alapján 60 km-en belül keres mestereket.", "A helyi mesterek elsőbbséget kapnak."],
      details: ["Az érintett mesterek adatlapjukon és e-mailben értesítést, valamint a feladatra mutató linket kapnak.", "A mester a leírást, a feladó választott nevét és kizárólag az engedélyezett telefonos vagy e-mailes kapcsolatot látja."]
    },
    {
      title: "3. Ajánlatokat kapsz, és te döntesz",
      image: "job-steps.svg", alt: "Ajánlatok áttekintését és kiválasztását jelző illusztráció",
      takeaways: ["Átnézed a jelentkezéseket, és te választod ki a megfelelő ajánlatot.", "A munka részleteit és díját a választott mesterrel egyezteted."],
      details: ["Nem kötelező elfogadnod a nem megfelelő ajánlatot. A mesterek elsőbbségi időablakában érkezett ajánlatok közül a feladó választja ki az igényeinek megfelelőt."]
    },
    {
      title: "Mi történik, ha nincs megfelelő ajánlat?",
      image: "job-privacy.svg", alt: "Időzített, feltételekhez kötött szélesebb megjelenést jelképező illusztráció",
      takeaways: ["24 óra után a feladó kézzel kérheti a szélesebb megjelenést, ha nincs megfelelő ajánlat.", "48 óra után csak megfelelő ajánlat hiányában válhat automatikussá."],
      details: ["Az elfogadott, megfelelő ajánlat kizárja az automatikus szélesebb megjelenést.", "Ez a 24, 48 vagy 72 órás szabály tervezett működés, jelenleg nem aktív. Egyik megjelenési mód sem fedheti fel a pontos címet vagy a feladó által nem engedélyezett elérhetőséget."]
    },
    {
      title: "Te döntesz az adataidról",
      image: "job-privacy.svg", alt: "A munkafeladó adatainak védelmét jelképező illusztráció",
      takeaways: ["A település és a feladat lényege látható, pontos cím nem.", "Csak az általad engedélyezett kapcsolati mód osztható meg."],
      details: ["Használhatsz választott nevet, és megadhatod, hogy telefonon vagy e-mailben keressenek.", "A regisztráció és a nyilvános feladatfeladás jelenleg szünetel; ez a tervezett működés bemutatása."]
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
    return hashPath.startsWith("#/") ? hashPath.slice(1) : location.pathname;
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
    guide.setAttribute("aria-label", kind === "worker" ? "Tájékoztató a munkakeresői profilról" : "Tájékoztató a Munkabörze tervezett működéséről");
    const card = node("div", "ih-live-guide__card");
    card.tabIndex = 0;
    card.setAttribute("role", "region");
    card.setAttribute("aria-roledescription", "lapozható bemutató");
    card.setAttribute("aria-label", kind === "worker" ? "Munkakeresői profil – lapozható tájékoztató" : "A Munkabörze működése – lapozható tájékoztató");
    const warning = node("p", "ih-live-guide__warning", kind === "worker"
      ? "Fontos: ez a tervezett munkakeresői profil bemutatója. Az adatlap nem hoz létre fiókot, a nyilvános munkafeladat-feladás pedig szünetel."
      : "Fontos: a nyilvános munkafeladat-feladás jelenleg szünetel. A 24, 48 vagy 72 órás szélesebb megjelenés csak tervezett működés, most nem aktív.");
    const pricing = node("div", "ih-live-guide__pricing");
    const pricingCopy = node("div", "ih-live-guide__pricing-text");
    pricingCopy.append(
      node("strong", "", kind === "worker" ? "Munkakeresői hirdetés és munkakeresés" : "Munka meghirdetése és ajánlatkérés"),
      node("span", "", kind === "worker" ? "Mindkettő díjmentes a munkát keresőnek · a nyilvános megjelenés most szünetel." : "Mindkettő díjmentes a megrendelőnek · a munka elvégzése nem ingyenes.")
    );
    pricing.append(node("span", "ih-live-guide__price", "0 Ft"), pricingCopy);
    const body = node("div", "ih-live-guide__body");
    const copy = node("div", "ih-live-guide__copy");
    const art = node("div", "ih-live-guide__art");
    const image = node("img", "");
    image.decoding = "async";
    art.append(image);
    const controls = node("div", "ih-live-guide__controls");
    const previous = node("button", "ih-live-guide__arrow");
    previous.type = "button";
    previous.setAttribute("aria-label", "Előző dia");
    previous.append(node("span", "", "‹"), node("span", "ih-live-guide__arrow-label", "Előző"));
    const steps = node("div", "ih-live-guide__steps");
    steps.setAttribute("role", "group");
    steps.setAttribute("aria-label", "Dia kiválasztása");
    const next = node("button", "ih-live-guide__arrow");
    next.type = "button";
    next.setAttribute("aria-label", "Következő dia");
    next.append(node("span", "ih-live-guide__arrow-label", "Következő"), node("span", "", "›"));
    const announce = node("span", "ih-live-guide__sr");
    announce.setAttribute("aria-live", "polite");
    announce.setAttribute("aria-atomic", "true");
    let current = 0;
    function render(index) {
      current = Math.max(0, Math.min(slides.length - 1, index));
      const slide = slides[current];
      const eyebrow = node("p", "ih-live-guide__eyebrow", kind === "worker" ? "Szakmester.hu · Állásbörze" : "Szakmester.hu · Munkabörze");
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
      const summary = node("summary", "", "Részletek és feltételek");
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
      announce.textContent = `${current + 1}. dia, összesen ${slides.length} dia. ${slide.title}`;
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
    const masterRoutes = ["/regisztracio/mester", MASTER_PATH, "/mesterek", "/szakmesterek"];
    if (!masterRoutes.includes(path) || path === "/regisztracio/mester") { removeByClass(".ih-master-quote"); return; }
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
      quote.append(node("strong", "", "Ajánlatkérés: 0 Ft"), node("span", "", "A megrendelőnek az ajánlatkérés díjmentes; a munka díját a mesterrel egyezteti. A nyilvános mesterprofilok jelenleg szünetelnek."));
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
      fee.append(node("strong", "", "0 Ft"), node("span", "", "A munkát kereső hirdetése és munkakeresése díjmentes. A nyilvános megjelenés jelenleg szünetel."));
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
      heading.textContent?.trim() === "Részletes leírás"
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
    const heading = node("h2", "", profession ? `Három út a szakmához: ${profession}` : "Három út a megfelelő szakmai segítséghez");
    heading.id = "ih-category-info-title";
    section.append(node("p", "ih-category-info__eyebrow", "Szakmester.hu · tájékoztató"), heading);
    section.append(node("p", "ih-category-info__intro", "A kategóriák segítenek eligazodni a szakmák között. Az alábbi oldalak különböző célokra adnak tájékoztatást; a jelenlegi szüneteltetéseket és feltételeket minden esetben érdemes figyelembe venni."));
    const topics = node("div", "ih-category-info__topics");
    const items = [
      ["Szakemberek", `${context}a szakemberkeresőben a megrendelő ajánlatkérése 0 Ft; a mesterek csomagjai ettől külön fizetősek. A nyilvános mesterprofilok és az új regisztráció jelenleg szünetelnek.`, "Mesterek tájékoztatója", `${MASTER_PATH}${categoryQuery}`],
      ["Állásbörze", `${context}a munkakeresői hirdetés 0 Ft, a munkakeresés 0 Ft. A jelentkezési adatlap jelenleg nem hoz létre belépési fiókot, a nyilvános megjelenés szünetel.`, "Munkakeresők keresőoldala", `${WORKER_PATH}${categoryQuery}`],
      ["Munkabörze", `${context}a munka meghirdetése 0 Ft, az ajánlatkérés 0 Ft a megrendelőnek; a munka díja külön megállapodás. A nyilvános feladatfeladás most szünetel.`, "Munkabörze tájékoztató", `${JOB_PATH}${categoryQuery}`]
    ];
    items.forEach(([title, text, label, href], index) => {
      const topic = node("article", "ih-category-info__topic");
      topic.append(node("span", `ih-category-info__fee${index === 0 ? " ih-category-info__fee--master" : ""}`, index === 0 ? "AJÁNLATKÉRÉS · 0 Ft" : index === 1 ? "HIRDETÉS · 0 Ft" : "FELADÁS + AJÁNLAT · 0 Ft"));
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