/* Unified map search; preserves country ownership and all existing navigation. */
(function(){var s=document.createElement('style');s.dataset.networkMapFinder='true';s.textContent="[data-nmf-master-native] { display: none !important; }\nhtml[data-nmf-search-stable] { overflow-anchor: none; }\nhtml:has([data-independent-master-filter]) { overflow-anchor: none; }\n[data-nmf-owned] .nmf-child-query { box-sizing:border-box; width:100%; min-height:40px; padding:8px 12px; border:1px solid #cbd5e1; border-radius:6px; margin-bottom:6px; font:inherit; background:white; color:#12233e; }\n[data-nmf-owned] .nmf-master-status { min-height:2.7em; margin:6px 0; font-size:.8rem; line-height:1.35; }\n[data-nmf-owned] .nmf-submit { min-height:40px; margin-top:4px; }\n.master-search h1 { min-height:2.3em; }\n.master-search__fields > :nth-child(2) { min-height:178px; }\n.network-map-finder .nmf-status { min-height:3em; overflow-anchor:none; }\n.network-map-finder .nmf-results { overflow-anchor:none; }\n.nmf-master-balkan { box-sizing:border-box; width:min(100% - 32px, 920px); margin:18px auto 30px; background:#fff; border:1px solid #dce3eb; border-radius:16px; box-shadow:0 8px 25px #0b1f4019; }\n.nmf-master-balkan .network-map-finder { padding:22px; }\n.nmf-map-credit { display: block; max-width: 1504px; margin: 8px auto 20px; padding: 0 16px; font-size: 11px; color: #64748b; }\n.nmf-map-credit a { text-decoration: underline; }\n.nmf-compact-home .fach-map-category-picker { display: none !important; }\n.nmf-compact-home {\n  box-sizing: border-box;\n  width: min(calc(100% - 32px), 1504px);\n  margin-inline: auto;\n}\n.nmf-compact-home .fach-home-browse__map .grid[class~=\"lg:grid-cols-2\"],\n.nmf-compact-home .netherlands-map__layout {\n  grid-template-columns: minmax(0, 1fr);\n}\n.nmf-compact-home .netherlands-map__svg,\n.nmf-compact-home .fach-home-browse__map svg,\n.nmf-compact-home.country-home-map-slot .country-home-map svg { max-height: 320px !important; }\n.nmf-region-disclosure {\n  display: block;\n  width: 100%;\n  min-height: 44px;\n  margin: 10px 0;\n  border: 1px solid #d6dfeb;\n  border-radius: 8px;\n  padding: 10px 12px;\n  background: #f8fafc;\n  color: #0f1f4a;\n  font: inherit;\n  font-size: .86rem;\n  font-weight: 750;\n  text-align: left;\n  cursor: pointer;\n}\n.nmf-region-disclosure::after { content: \"+\"; float: right; color: #1e3a8a; font-size: 1.1rem; }\n.nmf-region-disclosure[aria-expanded=\"true\"]::after { content: \"−\"; }\n.nmf-region-disclosure:focus-visible { outline: 3px solid rgba(249,115,22,.42); outline-offset: 2px; }\n[data-nmf-disclosure-ready][hidden] { display: none !important; }\n.nmf-compact-home.fach-home-browse--compact,\n.nmf-compact-home.home-category-map-browser,\n.nmf-compact-home.country-home-map-slot {\n  box-sizing: border-box;\n  display: grid;\n  grid-template-columns: repeat(2,minmax(0,1fr));\n  gap: 24px;\n  width: min(calc(100% - 32px),1504px);\n  max-width: 1504px;\n  margin: 36px auto 48px;\n  padding: 0;\n  border: 0;\n  background: transparent;\n  box-shadow: none;\n}\n.nmf-compact-home .fach-home-browse__map,\n.nmf-compact-home .home-category-map-browser__map,\n.nmf-compact-home .country-home-map-panel {\n  position: static;\n  min-width: 0;\n  padding: 0;\n  background: transparent;\n  box-shadow: none;\n}\n.nmf-compact-home .fach-home-browse__catalog,\n.nmf-compact-home .home-category-map-browser__catalog,\n.nmf-compact-home .country-home-category-browser {\n  min-width: 0;\n  padding: 0;\n  border: 0;\n  background: transparent;\n  box-shadow: none;\n}\n.nmf-compact-home .fach-home-browse__map .py-16.bg-white {\n  padding-block: 0 !important;\n  background: transparent !important;\n}\n.nmf-compact-home .fach-home-browse__map .py-16.bg-white > .container {\n  width: 100%;\n  max-width: none;\n  padding-inline: 0;\n}\n.nmf-compact-home .fach-home-browse__map .py-16.bg-white > .container > .text-center { display: none; }\n.nmf-compact-home .fach-home-browse__map .grid[class~=\"lg:grid-cols-2\"] > div:last-child { display: none; }\n.nmf-compact-home .home-category-map-browser__map-content > .netherlands-map { padding: 0; }\n.nmf-compact-home .home-category-map-browser__map-content .netherlands-map__container { width: 100%; max-width: none; padding: 0; }\n.nmf-compact-home .home-category-map-browser__map-content .netherlands-map__intro { display: none; }\n.nmf-compact-home .home-category-map-browser__map-content .netherlands-map__layout { grid-template-columns: minmax(0,1fr); }\n.nmf-compact-home .home-category-map-browser__map-content .netherlands-map__visual { min-height: 320px; }\n.nmf-compact-home .home-category-map-browser__map-content .netherlands-map__svg { width: min(100%,708px); max-height: 320px; }\n.nmf-compact-home .country-home-map { padding: 8px 16px 12px; }\n.nmf-compact-home .country-home-map { background: linear-gradient(135deg,#dbeafe 0%,#eff6ff 60%,#bfdbfe 100%); }\n.nmf-compact-home .country-home-map-copy { padding: 0; }\n.nmf-compact-home .country-home-map svg { max-height: 320px; }\n.nmf-compact-home .fach-home-browse__map-head h2,\n.nmf-compact-home .home-category-map-browser__map-copy h2,\n.nmf-compact-home .country-home-map-copy h2 { color: #0f1f4a; }\n.nmf-compact-home .fach-home-browse__map-head p,\n.nmf-compact-home .home-category-map-browser__map-copy p,\n.nmf-compact-home .country-home-map-copy p { color: #475569; }\n.nmf-compact-home .fach-home-browse__map-head > span,\n.nmf-compact-home .home-category-map-browser__map-copy > span,\n.nmf-compact-home .country-home-map-copy > span,\n.nmf-compact-home .country-home-map-copy > a { color: #a85221; }\n@media (max-width: 900px) {\n  .nmf-compact-home.fach-home-browse--compact,\n  .nmf-compact-home.home-category-map-browser,\n  .nmf-compact-home.country-home-map-slot { grid-template-columns: minmax(0,1fr); }\n}\n[data-unified-map-search]:not([data-unified-map-search=\"hu\"]) {\n  box-sizing: border-box;\n  width: min(calc(100% - 32px), 1504px);\n  max-width: 1504px;\n  margin-inline: auto;\n  padding: 20px 0;\n}\n@media (min-width: 1024px) {\n  .nmf-compact-home {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .nmf-compact-home .netherlands-map__layout { grid-template-columns: minmax(0, 1fr); }\n}\n.nmf-compact-catalog [data-nmf-compact-hidden][hidden] { display: none !important; }\n.nmf-compact-catalog .fach-home-browse__heading > div > p,\n.nmf-compact-catalog .fach-home-browse__search,\n.nmf-compact-catalog .fach-home-browse__results,\n.nmf-compact-catalog .fach-home-browse__card-top small,\n.nmf-compact-catalog .fach-home-browse__description,\n.nmf-compact-catalog .fach-home-browse__details,\n.nmf-compact-catalog .home-category-map-browser__heading > div > p,\n.nmf-compact-catalog .home-category-map-browser__search,\n.nmf-compact-catalog .home-category-map-browser__result-count,\n.nmf-compact-catalog .home-category-map-browser__card-top small,\n.nmf-compact-catalog .home-category-map-browser__description,\n.nmf-compact-catalog .home-category-map-browser__details,\n.nmf-compact-catalog .country-home-category-browser__header > div > p,\n.nmf-compact-catalog .country-home-category-browser__search,\n.nmf-compact-catalog .country-home-category-browser__count,\n.nmf-compact-catalog .country-home-category-card__meta,\n.nmf-compact-catalog .country-home-category-card__description,\n.nmf-compact-catalog .country-home-category-card__details { display: none !important; }\n.nmf-compact-catalog .fach-home-browse__grid,\n.nmf-compact-catalog .home-category-map-browser__grid,\n.nmf-compact-catalog .country-home-category-browser__grid {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 7px;\n}\n.nmf-compact-catalog .fach-home-browse__card,\n.nmf-compact-catalog .home-category-map-browser__card,\n.nmf-compact-catalog .country-home-category-card {\n  min-width: 0;\n  padding: 7px;\n}\n.nmf-compact-catalog .fach-home-browse__card-top,\n.nmf-compact-catalog .home-category-map-browser__card-top,\n.nmf-compact-catalog .country-home-category-card__top {\n  min-height: 0;\n  grid-template-columns: 28px minmax(0, 1fr);\n  align-items: center;\n  gap: 0 7px;\n  margin: 0;\n}\n.nmf-compact-catalog .fach-home-browse__icon,\n.nmf-compact-catalog .home-category-map-browser__card-top > span,\n.nmf-compact-catalog .country-home-category-card__icon {\n  width: 28px;\n  height: 28px;\n  grid-row: 1;\n}\n.nmf-compact-catalog .fach-home-browse__icon svg,\n.nmf-compact-catalog .home-category-map-browser__card-top > span svg,\n.nmf-compact-catalog .country-home-category-card__icon svg { width: 20px; height: 20px; }\n.nmf-compact-catalog .fach-home-browse__title,\n.nmf-compact-catalog .home-category-map-browser__title,\n.nmf-compact-catalog .country-home-category-card__title {\n  min-width: 0;\n  align-items: center;\n  justify-content: flex-start;\n  gap: 3px;\n  font-size: 11px;\n  line-height: 1.25;\n  overflow-wrap: anywhere;\n}\n.nmf-compact-catalog .nmf-show-all {\n  display: block;\n  min-height: 38px;\n  margin: 12px auto 0;\n  padding: 7px 14px;\n  border: 1px solid #bd5d2b;\n  background: transparent;\n  color: #192d4a;\n  font: inherit;\n  font-size: .86rem;\n  font-weight: 750;\n  cursor: pointer;\n}\n.nmf-compact-catalog .nmf-show-all:hover { background: #f7ece2; }\n.network-map-finder {\n  --nmf-navy: #0f1f4a;\n  --nmf-blue: #1e3a8a;\n  --nmf-orange: #f97316;\n  --nmf-ink: #18233b;\n  --nmf-muted: #596579;\n  --nmf-line: #d6dfeb;\n  box-sizing: border-box;\n  width: 100%;\n  max-width: 100%;\n  color: var(--nmf-ink);\n  font-family: inherit;\n}\n.network-map-finder *,\n.network-map-finder *::before,\n.network-map-finder *::after { box-sizing: border-box; }\n.network-map-finder .nmf-title {\n  margin: 0 0 1rem;\n  color: var(--nmf-navy);\n  font-size: clamp(1.35rem, 3vw, 1.8rem);\n  font-weight: 850;\n  line-height: 1.18;\n}\n.network-map-finder .nmf-form {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  gap: .8rem;\n  align-items: end;\n  width: 100%;\n}\n.network-map-finder .nmf-field { display: grid; gap: .38rem; min-width: 0; }\n.network-map-finder .nmf-label {\n  color: var(--nmf-navy);\n  font-size: .84rem;\n  font-weight: 750;\n}\n.network-map-finder .nmf-select {\n  display: block;\n  width: 100%;\n  min-width: 0;\n  min-height: 46px;\n  padding: .65rem 2.3rem .65rem .8rem;\n  border: 1px solid var(--nmf-line);\n  border-radius: .65rem;\n  background-color: #fff;\n  color: var(--nmf-ink);\n  font: inherit;\n  font-size: .95rem;\n}\n.network-map-finder .nmf-select:focus-visible,\n.network-map-finder .nmf-submit:focus-visible,\n.network-map-finder .nmf-retry:focus-visible,\n.network-map-finder .nmf-profile-link:focus-visible {\n  outline: 3px solid rgba(249, 115, 22, .42);\n  outline-offset: 2px;\n}\n.network-map-finder .nmf-submit,\n.network-map-finder .nmf-retry {\n  min-height: 46px;\n  border: 0;\n  border-radius: .65rem;\n  padding: .7rem 1.15rem;\n  background: var(--nmf-orange);\n  color: #fff;\n  font: inherit;\n  font-weight: 800;\n  cursor: pointer;\n  transition: background-color .15s ease, transform .15s ease;\n}\n.network-map-finder .nmf-submit:hover:not(:disabled),\n.network-map-finder .nmf-retry:hover { background: #e9670c; transform: translateY(-1px); }\n.network-map-finder .nmf-submit:disabled {\n  background: #b8c3d3;\n  color: #fff;\n  cursor: not-allowed;\n}\n.network-map-finder .nmf-map-area {\n  margin-top: 1rem;\n  overflow: hidden;\n  border: 1px solid #dbe7f5;\n  border-radius: .9rem;\n  padding: .6rem;\n  background: linear-gradient(135deg, #dbeafe, #f4f8ff 65%, #bfdbfe);\n}\n.network-map-finder .nmf-map { display: block; width: 100%; max-height: 320px; }\n.network-map-finder .nmf-map-region {\n  fill: #1e3a8a;\n  stroke: #fff;\n  stroke-width: 1.4;\n  stroke-linejoin: round;\n  cursor: pointer;\n  transition: fill .15s ease;\n}\n.network-map-finder .nmf-map-region:hover,\n.network-map-finder .nmf-map-region:focus { fill: #fde68a; outline: none; }\n.network-map-finder .nmf-map-region.is-selected { fill: #f59e0b; }\n.network-map-finder .nmf-map-region:focus-visible { stroke: var(--nmf-navy); stroke-width: 3; }\n.network-map-finder .nmf-status {\n  min-height: 1.4rem;\n  margin-top: 1rem;\n  color: var(--nmf-blue);\n  font-size: .92rem;\n  font-weight: 700;\n}\n.network-map-finder .nmf-results {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  gap: .75rem;\n  min-width: 0;\n}\n.network-map-finder .nmf-subcategory-error { color: #b91c1c; font-size: .8rem; }\n.network-map-finder .nmf-subcategory-error[hidden],\n.network-map-finder .nmf-retry[hidden] { display: none !important; }\n.network-map-finder .nmf-card {\n  min-width: 0;\n  border: 1px solid #e0e6ef;\n  border-left: 4px solid var(--nmf-orange);\n  border-radius: .7rem;\n  padding: .9rem 1rem;\n  background: #fff;\n  box-shadow: 0 3px 12px rgba(15, 31, 74, .06);\n}\n.network-map-finder .nmf-card-title {\n  margin: 0;\n  color: var(--nmf-navy);\n  font-size: 1.05rem;\n  font-weight: 800;\n  overflow-wrap: anywhere;\n}\n.network-map-finder .nmf-profile-link { color: inherit; text-decoration: none; }\n.network-map-finder .nmf-profile-link:hover { text-decoration: underline; text-decoration-color: var(--nmf-orange); }\n.network-map-finder .nmf-card-meta,\n.network-map-finder .nmf-card-summary {\n  margin: .45rem 0 0;\n  color: var(--nmf-muted);\n  font-size: .9rem;\n  line-height: 1.5;\n  overflow-wrap: anywhere;\n}\n@media (min-width: 700px) {\n  .network-map-finder .nmf-form { grid-template-columns: repeat(3, minmax(0, 1fr)) auto; gap: .7rem; }\n  .network-map-finder .nmf-submit { min-width: 138px; }\n}\n@media (max-width: 699px) {\n  .nmf-compact-home .netherlands-map__svg,\n  .nmf-compact-home .fach-home-browse__map svg,\n  .nmf-compact-home.country-home-map-slot .country-home-map svg,\n  .network-map-finder .nmf-map { max-height: 320px !important; }\n}\n.hu-map-activity{width:min(calc(100% - 32px),1504px);margin:18px auto 28px;color:#0f1f4a}\n.hu-map-activity .network-map-finder{display:block;max-width:none;padding:22px;background:#fff;border:1px solid #dce3eb}\n.hu-map-activity__overview{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(250px,1fr);gap:24px;align-items:center}\n.hu-map-activity .nmf-map-area{grid-area:auto;margin:0;min-width:0}\n.hu-map-activity .nmf-map{width:100%;height:320px;max-height:320px;display:block}\n.hu-map-activity__table{width:100%;border-collapse:collapse;font-size:15px}\n.hu-map-activity__table caption{text-align:left;font-size:18px;font-weight:800;padding:0 0 14px}\n.hu-map-activity__table th,.hu-map-activity__table td{padding:17px 12px;border-bottom:1px solid #dce3eb}\n.hu-map-activity__table th{text-align:left;font-weight:700}.hu-map-activity__table td{text-align:right;font-weight:900;font-size:24px;color:#1e3a8a}\n.hu-map-activity__table a{color:inherit;text-decoration:none}.hu-map-activity__table a:hover{text-decoration:underline;color:#ea580c}\n.hu-map-activity__status{font-size:13px;color:#64748b;margin:10px 0}.hu-map-activity__clear{border:1px solid #cbd5e1;background:#f8fafc;padding:8px 12px;font-weight:700;cursor:pointer}\n.hu-map-activity__quick-title{font-size:17px;font-weight:800;margin:18px 0 12px}\n.hu-map-activity .nmf-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) auto;gap:12px;margin:0;align-items:end}\n.hu-map-activity .nmf-status:empty,.hu-map-activity .nmf-results:empty{display:none}\n.hu-map-activity--compact{max-width:1100px}.hu-map-activity--compact .network-map-finder{padding:16px}.hu-map-activity--compact .nmf-map{height:190px;max-height:190px}\n.hu-map-activity--compact .hu-map-activity__table th,.hu-map-activity--compact .hu-map-activity__table td{padding:9px 10px}.hu-map-activity--compact .hu-map-activity__table td{font-size:21px}\n.hu-map-activity [hidden]{display:none!important}\n@media(max-width:720px){.hu-map-activity .network-map-finder{padding:14px}.hu-map-activity__overview{grid-template-columns:1fr;gap:12px}.hu-map-activity .nmf-map{height:auto;max-height:260px;aspect-ratio:1.8}.hu-map-activity .nmf-form{grid-template-columns:1fr 1fr}.hu-map-activity .nmf-submit{min-height:42px}.hu-map-activity__table th,.hu-map-activity__table td{padding:12px 8px}.hu-map-activity--compact .nmf-map{max-height:190px}}\n@media(max-width:420px){.hu-map-activity .nmf-form{grid-template-columns:1fr}}\n";document.head.appendChild(s);})();
window.NetworkMapFinderSubcategories={"de":[{"id":"1","parentId":"895","name":"Austausch und Montage von Aluminiumfenstern und -türen","aliases":["aluminium-ablakok-ajtok-beepitese-csereje-szervizelese"]},{"id":"2","parentId":"895","name":"Fensteraustausch und Fenstermontage","aliases":["ablak-csere-beepites"]},{"id":"5","parentId":"901","name":"Montage, Reparatur und Reinigung von Dachrinnen","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok"]},{"id":"6","parentId":"901","name":"Metalldachdeckung und Stehfalzdächer","aliases":["fem-lemez-teto"]},{"id":"7","parentId":"901","name":"Notdienst und Reparatur von Sturmschäden","aliases":["hibaelharitas-vihrkarok-javitas"]},{"id":"8","parentId":"901","name":"Individuelle Spenglerarbeiten und Zierelemente","aliases":["egyedi-badogos-munkak-diszek"]},{"id":"9","parentId":"901","name":"Spenglerarbeiten an Kaminen und Lüftungen","aliases":["kemenyek-szellozok-badogos-munkak"]},{"id":"10","parentId":"10","name":"Maßmöbelbau","aliases":["egyedi-butor-keszites"]},{"id":"11","parentId":"10","name":"Küchen- und Esszimmermöbel","aliases":["konyhabutor-etkezo-egyedi-butorok"]},{"id":"12","parentId":"10","name":"Einbauschränke und begehbare Kleiderschränke","aliases":["beepitett-szekrenyek-gardobok"]},{"id":"13","parentId":"10","name":"Büromöbel","aliases":["irodabutorok"]},{"id":"14","parentId":"10","name":"Wohn- und Schlafzimmermöbel","aliases":["nappali-es-haloszoba-butor"]},{"id":"15","parentId":"10","name":"Badezimmermöbel","aliases":["furdoszoba-butor"]},{"id":"16","parentId":"10","name":"Türen und Fenster","aliases":["ajtok-ablakok"]},{"id":"17","parentId":"10","name":"Treppen und Geländer","aliases":["lepcsok-es-korlatok"]},{"id":"18","parentId":"10","name":"Parkett- und elastische Bodenbeläge","aliases":["parkettazas-es-melegburkolas"]},{"id":"19","parentId":"10","name":"Terrassen, Carports und Vordächer","aliases":["terasz-autobeallo-es-eloteto"]},{"id":"20","parentId":"10","name":"Zäune und Gartenmöbel","aliases":["kerites-es-kerti-butor"]},{"id":"21","parentId":"10","name":"Möbelreparatur","aliases":["butorjavitas"]},{"id":"22","parentId":"10","name":"Möbelmontage","aliases":["butor-osszeszereles"]},{"id":"23","parentId":"901","name":"Dachfenstermontage und Eindeckrahmen","aliases":["tetoablak-beepites-es-szegelyezes"]},{"id":"24","parentId":"901","name":"Fensterbänke und Mauerabdeckungen","aliases":["ablakparkany-es-falfedes-keszitese"]},{"id":"25","parentId":"831","name":"Neubau von Dachstühlen","aliases":["uj-tetoszerkezet-epitese"]},{"id":"26","parentId":"831","name":"Dachsanierung und Dacherneuerung","aliases":["tetofelujitas-es-csere"]},{"id":"27","parentId":"831","name":"Carports und Garagen","aliases":["kocsibeallok-es-garazsok"]},{"id":"28","parentId":"831","name":"Pergolen, Terrassen und Vordächer","aliases":["pergolak-teraszok-es-elotetok"]},{"id":"29","parentId":"831","name":"Holzrahmenbau und Gartenhäuser","aliases":["konnyuszerkezetes-epites-es-fahazak"]},{"id":"30","parentId":"831","name":"Dachgeschossausbau und Dämmung","aliases":["tetoter-beepites-es-szigeteles"]},{"id":"31","parentId":"109","name":"Ganzheitliche Wohnraum- und Hausplanung","aliases":["teljes-koru-lakas-es-haztervezes"]},{"id":"32","parentId":"109","name":"Küchen- und Badplanung","aliases":["konyha-es-furdoszoba-tervezes"]},{"id":"33","parentId":"109","name":"3D-Visualisierung und fotorealistische Renderings","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek"]},{"id":"34","parentId":"109","name":"Ausführungs- und Gebäudetechnikplanung","aliases":["kiviteli-es-gepeszeti-tervdokumentacio"]},{"id":"35","parentId":"109","name":"Planungsbegleitung und Projektmanagement","aliases":["tervezoi-muvezetes-es-projektmenedzsment"]},{"id":"36","parentId":"109","name":"Materialauswahl und Ausschreibung","aliases":["anyagkivalasztas-es-konszignacio"]},{"id":"37","parentId":"906","name":"Fliesenarbeiten in Bad und Nassräumen","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas"]},{"id":"38","parentId":"906","name":"Fliesenarbeiten auf Terrassen und im Außenbereich","aliases":["terasz-es-kulteri-hidegburkolas"]},{"id":"39","parentId":"906","name":"Verlegung großformatiger Fliesen und Platten","aliases":["nagymeregu-lapok-burkolasa"]},{"id":"40","parentId":"906","name":"Elastische und schwimmende Bodenbeläge (Laminat, Vinyl, LVT)","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt"]},{"id":"41","parentId":"906","name":"Verlegung und Sanierung von Massivparkett","aliases":["hagyomanyos-parketta-lerakas-es-felujitas"]},{"id":"42","parentId":"906","name":"Untergrundausgleich und Untergrundvorbereitung","aliases":["aljzatkiegyenlites-es-felulet-elokeszites"]},{"id":"43","parentId":"3","name":"Innenanstrich und Renovierungsanstrich","aliases":["belso-falfestes-es-tisztasagi-festes"]},{"id":"44","parentId":"3","name":"Spachtelarbeiten und Wandreparatur","aliases":["gletteles-es-faljavitas"]},{"id":"45","parentId":"3","name":"Tapezieren (Papier-, Vinyl- und Fototapeten)","aliases":["tapetazas-papir-vinyl-es-posztertapeta"]},{"id":"46","parentId":"3","name":"Lackierarbeiten (Türen, Fenster, Heizkörper und Zäune)","aliases":["mazolas-ajto-ablak-radiator-es-kerites"]},{"id":"47","parentId":"3","name":"Dekorative Malerarbeiten und Stuckarbeiten","aliases":["diszitofestes-es-stukkozas"]},{"id":"48","parentId":"3","name":"Fassadenanstrich und Außenwände","aliases":["homlokzatfestes-es-kulteri-falak"]},{"id":"49","parentId":"20","name":"Trennwandbau und Raumaufteilung","aliases":["valaszfal-epites-es-terelvalasztas"]},{"id":"50","parentId":"20","name":"Abgehängte Decken und Deckenabhängungen","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes"]},{"id":"51","parentId":"20","name":"Dachgeschossausbau und Beplankung","aliases":["tetoter-beepites-es-burkolas"]},{"id":"52","parentId":"20","name":"Kästen für indirekte Beleuchtung und LED-Deckenfelder","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek"]},{"id":"53","parentId":"20","name":"Rohrverkleidungen und Installationsschachtverkleidungen","aliases":["csodobozolas-es-strang-burkolas"]},{"id":"54","parentId":"20","name":"Trockenputz mit Gipskarton (Ankleben an Wänden)","aliases":["gipszkarton-szarazvakolas-fali-ragasztas"]},{"id":"55","parentId":"906","name":"Pflasterarbeiten und Außenbeläge","aliases":["terkovezes-es-kulteri-burkolas"]},{"id":"56","parentId":"4","name":"Mauerarbeiten und Trennwände","aliases":["falazas-es-valaszfal-epites"]},{"id":"57","parentId":"4","name":"Verputz- und Glättarbeiten (von Hand und maschinell)","aliases":["vakolas-es-falelsimitas"]},{"id":"58","parentId":"4","name":"Betonarbeiten, Untergrund und Estrich","aliases":["betonozas-aljzatkeszites-es-esztrich"]},{"id":"59","parentId":"4","name":"Zaunbau und Sockelarbeiten","aliases":["keritesepites-es-labazati-munkak"]},{"id":"60","parentId":"4","name":"Kleinere Maurer- und Abbrucharbeiten","aliases":["kisebb-komuves-javitasok-es-bontas"]},{"id":"61","parentId":"1049","name":"Kunstharzböden für Garagen und Werkstätten","aliases":["garazs-es-muhely-mugyantazas"]},{"id":"62","parentId":"1049","name":"Design-Kunstharzböden für Wohnbereiche","aliases":["design-es-lakossagi-ontott-mugyantapadlo"]},{"id":"63","parentId":"1049","name":"Chemikalienbeständige und ESD-Kunstharzböden","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo"]},{"id":"64","parentId":"905","name":"Streifen- und Plattenfundamente, Konstruktionsbeton","aliases":["savalap-lemezalap-es-szerkezetbetonozas"]},{"id":"65","parentId":"905","name":"Betonarbeiten im Garten, Gehwege und Zufahrten","aliases":["kerti-betonozas-jardak-es-kocsibeallok"]},{"id":"66","parentId":"905","name":"Sichtbeton und Design-Betonoberflächen","aliases":["latszobeton-es-design-betonburkolatok"]},{"id":"67","parentId":"905","name":"Wasserundurchlässiger Beton und Spezialbeton","aliases":["vizzaro-es-specialis-betontechnologiak"]},{"id":"68","parentId":"905","name":"Kernbohrungen, Betonsägen und Diamanttechnik","aliases":["betonfuras-betonvagas-es-gyemanttechnologia"]},{"id":"69","parentId":"905","name":"Betoninstandsetzung, Injektionen und Spritzbeton","aliases":["betonszerkezet-javitas-injektalas-es-torkret"]},{"id":"70","parentId":"905","name":"Transportbetonherstellung und Betonwerke","aliases":["transzportbeton-gyartas-es-betonuzemek"]},{"id":"71","parentId":"905","name":"Transport von Frisch- und erdfeuchtem Beton","aliases":["betonmixeres-szallitas"]},{"id":"72","parentId":"905","name":"Betonpumpen und Betonpumpendienst","aliases":["betonpumpalas-es-pumi-szolgaltatas"]},{"id":"73","parentId":"905","name":"Schalungsarbeiten, Gerüstbau und Schalungsvermietung","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles"]},{"id":"74","parentId":"905","name":"Betonstahlbearbeitung, Bewehrungsbiegen und Bewehrungsherstellung","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas"]},{"id":"75","parentId":"905","name":"Betonfertigteile und Fördertechnik","aliases":["eloregyartott-betonelemek-es-transzporterek"]},{"id":"76","parentId":"1","name":"Komplette Erneuerung der Elektroinstallation und Rohinstallation","aliases":["lakas-villanyszereles-es-vezetekcsere"]},{"id":"77","parentId":"1","name":"Störungsdienst, Elektro-Notdienst und Kurzschlusssuche","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas"]},{"id":"78","parentId":"1","name":"Anschluss von Steckdosen, Leuchten und Elektroherden","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak"]},{"id":"79","parentId":"1","name":"Eingetragener Elektroinstallateur und Leistungserhöhung","aliases":["regisztralt-villanyszerelo-amperbovites"]},{"id":"80","parentId":"1","name":"Smart-Home-Systeme und Gebäudeautomation","aliases":["okosotthon-rendszerek-es-automatizalas"]},{"id":"81","parentId":"1","name":"Schwachstromanlagen, Kameras und Gegensprechanlagen","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok"]},{"id":"82","parentId":"1","name":"Photovoltaikanlagen: Installation und Wartung","aliases":["napelem-rendszer-telepites"]},{"id":"83","parentId":"1","name":"Installation von Ladestationen für Elektroautos","aliases":["elektromos-auto-tolto-telepites"]},{"id":"84","parentId":"1","name":"Prüfungen zu elektrischem Schutz, Normenkonformität und Brandschutz","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat"]},{"id":"85","parentId":"1","name":"Blitzschutz und Überspannungsschutz","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese"]},{"id":"86","parentId":"1","name":"Messung und Abschirmung elektromagnetischer Felder","aliases":["elektroszmog-meres-es-arnyekolas"]},{"id":"87","parentId":"1","name":"Garten- und Poolbeleuchtung, Beleuchtung von Pflasterflächen und Fassaden","aliases":["kertvilagitas-es-diszvilagitas-szereles"]},{"id":"88","parentId":"1","name":"Industrieelektrik, Hallenbeleuchtung und Blindleistungskompensation (B2B)","aliases":["ipari-villanyszereles-es-csarnokvilagitas"]},{"id":"89","parentId":"1050","name":"Rohrbruch-Notdienst und Leckortung","aliases":["sos-csotores-elharitas-es-csorepedes-kereses"]},{"id":"90","parentId":"1050","name":"Rohrreinigung und Kanalinspektion mit Kamera","aliases":["dugulaselharitas-es-kameras-csovizsgalat"]},{"id":"91","parentId":"1050","name":"Sanitärinstallation und Austausch von Armaturen, WC und Badewanne","aliases":["vizvezetek-szereles-es-szaniter-csere"]},{"id":"92","parentId":"1050","name":"Reparatur und Wartung von Gasgeräten","aliases":["gazkeszulek-javitas-es-gazszerviz"]},{"id":"93","parentId":"1050","name":"Planung und Genehmigung von Gasinstallationen, Abnahme","aliases":["gazhalozat-tervezes-es-meo-ugyintezes"]},{"id":"94","parentId":"1050","name":"Heizkörper- und Fußbodenheizung, Anlagenreinigung","aliases":["futes-szerele-es-padlofutes-tisztitas"]},{"id":"95","parentId":"1050","name":"Heizsysteme mit Wärmepumpe und Klimagerät","aliases":["hoszivattyu-es-megujulo-energia-rendszerek"]},{"id":"96","parentId":"1050","name":"Boilerinstallation, Entkalkung und Austausch (Gas und Elektro)","aliases":["bojler-szereles-es-vizkotelenites"]},{"id":"97","parentId":"1050","name":"Installation von Wasserenthärtungs- und Trinkwasseraufbereitungsanlagen","aliases":["vizlagyito-es-ivoviz-tisztito-telepites"]},{"id":"98","parentId":"1050","name":"Industrielle Gebäudetechnik, Fernwärme und Rohrleitungsbau (B2B)","aliases":["ipari-gepeszet-es-csorandszerek"]},{"id":"99","parentId":"936","name":"Installation von Split- und Multi-Split-Klimaanlagen","aliases":["lakossagi-klima-telepites-es-beuzemeles"]},{"id":"100","parentId":"936","name":"Klimaanlagenreinigung, Wartung und hygienische Desinfektion","aliases":["klimatisztitas-karbantartas-es-fertotlenites"]},{"id":"101","parentId":"936","name":"Klimaanlagenreparatur, Fehlerdiagnose und Kältemittelservice","aliases":["klimajavitas-es-hutoanyag-toltes"]},{"id":"102","parentId":"936","name":"Industrielle Lüftungsanlagen und VRV-/VRF-Klimatechnik (B2B)","aliases":["ipari-legtechnika-es-szellozorendszerek"]},{"id":"103","parentId":"1050","name":"Kaminsanierung, Abgassysteme für Brennwertgeräte und Kamerainspektion","aliases":["kemenybeleles-kondenzacios-kemeny-szereles"]},{"id":"104","parentId":"1050","name":"Entlüftung, hydraulischer Abgleich und Zonierung von Fußboden- und Wandheizungen","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas"]},{"id":"105","parentId":"1050","name":"Anschluss von Haushaltsgeräten (Waschmaschine, Geschirrspüler)","aliases":["mosogep-es-mosogatogep-bekotes"]}],"at":[{"id":"1","parentId":"895","name":"Austausch und Montage von Aluminiumfenstern und -türen","aliases":["aluminium-ablakok-ajtok-beepitese-csereje-szervizelese"]},{"id":"2","parentId":"895","name":"Fenstertausch und Fenstermontage","aliases":["ablak-csere-beepites"]},{"id":"5","parentId":"901","name":"Montage, Reparatur und Reinigung von Dachrinnen","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok"]},{"id":"6","parentId":"901","name":"Metalldachdeckung und Stehfalzdächer","aliases":["fem-lemez-teto"]},{"id":"7","parentId":"901","name":"Notdienst und Reparatur von Sturmschäden","aliases":["hibaelharitas-vihrkarok-javitas"]},{"id":"8","parentId":"901","name":"Individuelle Spenglerarbeiten und Zierelemente","aliases":["egyedi-badogos-munkak-diszek"]},{"id":"9","parentId":"901","name":"Spenglerarbeiten an Kaminen und Lüftungen","aliases":["kemenyek-szellozok-badogos-munkak"]},{"id":"10","parentId":"10","name":"Maßmöbelbau","aliases":["egyedi-butor-keszites"]},{"id":"11","parentId":"10","name":"Küchen- und Esszimmermöbel","aliases":["konyhabutor-etkezo-egyedi-butorok"]},{"id":"12","parentId":"10","name":"Einbauschränke und begehbare Kleiderschränke","aliases":["beepitett-szekrenyek-gardobok"]},{"id":"13","parentId":"10","name":"Büromöbel","aliases":["irodabutorok"]},{"id":"14","parentId":"10","name":"Wohn- und Schlafzimmermöbel","aliases":["nappali-es-haloszoba-butor"]},{"id":"15","parentId":"10","name":"Badezimmermöbel","aliases":["furdoszoba-butor"]},{"id":"16","parentId":"10","name":"Türen und Fenster","aliases":["ajtok-ablakok"]},{"id":"17","parentId":"10","name":"Treppen und Geländer","aliases":["lepcsok-es-korlatok"]},{"id":"18","parentId":"10","name":"Parkett- und elastische Bodenbeläge","aliases":["parkettazas-es-melegburkolas"]},{"id":"19","parentId":"10","name":"Terrassen, Carports und Vordächer","aliases":["terasz-autobeallo-es-eloteto"]},{"id":"20","parentId":"10","name":"Zäune und Gartenmöbel","aliases":["kerites-es-kerti-butor"]},{"id":"21","parentId":"10","name":"Möbelreparatur","aliases":["butorjavitas"]},{"id":"22","parentId":"10","name":"Möbelmontage","aliases":["butor-osszeszereles"]},{"id":"23","parentId":"901","name":"Dachfenstermontage und Eindeckrahmen","aliases":["tetoablak-beepites-es-szegelyezes"]},{"id":"24","parentId":"901","name":"Fensterbänke und Mauerabdeckungen","aliases":["ablakparkany-es-falfedes-keszitese"]},{"id":"25","parentId":"831","name":"Neubau von Dachstühlen","aliases":["uj-tetoszerkezet-epitese"]},{"id":"26","parentId":"831","name":"Dachsanierung und Dacherneuerung","aliases":["tetofelujitas-es-csere"]},{"id":"27","parentId":"831","name":"Carports und Garagen","aliases":["kocsibeallok-es-garazsok"]},{"id":"28","parentId":"831","name":"Pergolen, Terrassen und Vordächer","aliases":["pergolak-teraszok-es-elotetok"]},{"id":"29","parentId":"831","name":"Holzrahmenbau und Gartenhäuser","aliases":["konnyuszerkezetes-epites-es-fahazak"]},{"id":"30","parentId":"831","name":"Dachgeschossausbau und Dämmung","aliases":["tetoter-beepites-es-szigeteles"]},{"id":"31","parentId":"109","name":"Ganzheitliche Wohnraum- und Hausplanung","aliases":["teljes-koru-lakas-es-haztervezes"]},{"id":"32","parentId":"109","name":"Küchen- und Badplanung","aliases":["konyha-es-furdoszoba-tervezes"]},{"id":"33","parentId":"109","name":"3D-Visualisierung und fotorealistische Renderings","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek"]},{"id":"34","parentId":"109","name":"Ausführungs- und Gebäudetechnikplanung","aliases":["kiviteli-es-gepeszeti-tervdokumentacio"]},{"id":"35","parentId":"109","name":"Planungsbegleitung und Projektmanagement","aliases":["tervezoi-muvezetes-es-projektmenedzsment"]},{"id":"36","parentId":"109","name":"Materialauswahl und Ausschreibung","aliases":["anyagkivalasztas-es-konszignacio"]},{"id":"37","parentId":"906","name":"Fliesenarbeiten in Bad und Nassräumen","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas"]},{"id":"38","parentId":"906","name":"Fliesenarbeiten auf Terrassen und im Außenbereich","aliases":["terasz-es-kulteri-hidegburkolas"]},{"id":"39","parentId":"906","name":"Verlegung großformatiger Fliesen und Platten","aliases":["nagymeregu-lapok-burkolasa"]},{"id":"40","parentId":"906","name":"Elastische und schwimmende Bodenbeläge (Laminat, Vinyl, LVT)","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt"]},{"id":"41","parentId":"906","name":"Verlegung und Sanierung von Massivparkett","aliases":["hagyomanyos-parketta-lerakas-es-felujitas"]},{"id":"42","parentId":"906","name":"Untergrundausgleich und Untergrundvorbereitung","aliases":["aljzatkiegyenlites-es-felulet-elokeszites"]},{"id":"43","parentId":"3","name":"Innenanstrich und Renovierungsanstrich","aliases":["belso-falfestes-es-tisztasagi-festes"]},{"id":"44","parentId":"3","name":"Spachtelarbeiten und Wandreparatur","aliases":["gletteles-es-faljavitas"]},{"id":"45","parentId":"3","name":"Tapezieren (Papier-, Vinyl- und Fototapeten)","aliases":["tapetazas-papir-vinyl-es-posztertapeta"]},{"id":"46","parentId":"3","name":"Anstreicherarbeiten (Türen, Fenster, Heizkörper und Zäune)","aliases":["mazolas-ajto-ablak-radiator-es-kerites"]},{"id":"47","parentId":"3","name":"Dekorative Malerarbeiten und Stuckarbeiten","aliases":["diszitofestes-es-stukkozas"]},{"id":"48","parentId":"3","name":"Fassadenanstrich und Außenwände","aliases":["homlokzatfestes-es-kulteri-falak"]},{"id":"49","parentId":"20","name":"Trennwandbau und Raumaufteilung","aliases":["valaszfal-epites-es-terelvalasztas"]},{"id":"50","parentId":"20","name":"Abgehängte Decken und Deckenabhängungen","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes"]},{"id":"51","parentId":"20","name":"Dachgeschossausbau und Beplankung","aliases":["tetoter-beepites-es-burkolas"]},{"id":"52","parentId":"20","name":"Kästen für indirekte Beleuchtung und LED-Deckenfelder","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek"]},{"id":"53","parentId":"20","name":"Rohrverkleidungen und Installationsschachtverkleidungen","aliases":["csodobozolas-es-strang-burkolas"]},{"id":"54","parentId":"20","name":"Trockenputz mit Gipskarton (Ankleben an Wänden)","aliases":["gipszkarton-szarazvakolas-fali-ragasztas"]},{"id":"55","parentId":"906","name":"Pflasterarbeiten und Außenbeläge","aliases":["terkovezes-es-kulteri-burkolas"]},{"id":"56","parentId":"4","name":"Mauerarbeiten und Trennwände","aliases":["falazas-es-valaszfal-epites"]},{"id":"57","parentId":"4","name":"Verputz- und Glättarbeiten (von Hand und maschinell)","aliases":["vakolas-es-falelsimitas"]},{"id":"58","parentId":"4","name":"Betonarbeiten, Untergrund und Estrich","aliases":["betonozas-aljzatkeszites-es-esztrich"]},{"id":"59","parentId":"4","name":"Zaunbau und Sockelarbeiten","aliases":["keritesepites-es-labazati-munkak"]},{"id":"60","parentId":"4","name":"Kleinere Maurer- und Abbrucharbeiten","aliases":["kisebb-komuves-javitasok-es-bontas"]},{"id":"61","parentId":"1049","name":"Kunstharzböden für Garagen und Werkstätten","aliases":["garazs-es-muhely-mugyantazas"]},{"id":"62","parentId":"1049","name":"Design-Kunstharzböden für Wohnbereiche","aliases":["design-es-lakossagi-ontott-mugyantapadlo"]},{"id":"63","parentId":"1049","name":"Chemikalienbeständige und ESD-Kunstharzböden","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo"]},{"id":"64","parentId":"905","name":"Streifen- und Plattenfundamente, Konstruktionsbeton","aliases":["savalap-lemezalap-es-szerkezetbetonozas"]},{"id":"65","parentId":"905","name":"Betonarbeiten im Garten, Gehwege und Zufahrten","aliases":["kerti-betonozas-jardak-es-kocsibeallok"]},{"id":"66","parentId":"905","name":"Sichtbeton und Design-Betonoberflächen","aliases":["latszobeton-es-design-betonburkolatok"]},{"id":"67","parentId":"905","name":"Wasserundurchlässiger Beton und Spezialbeton","aliases":["vizzaro-es-specialis-betontechnologiak"]},{"id":"68","parentId":"905","name":"Kernbohrungen, Betonsägen und Diamanttechnik","aliases":["betonfuras-betonvagas-es-gyemanttechnologia"]},{"id":"69","parentId":"905","name":"Betoninstandsetzung, Injektionen und Spritzbeton","aliases":["betonszerkezet-javitas-injektalas-es-torkret"]},{"id":"70","parentId":"905","name":"Transportbetonherstellung und Betonwerke","aliases":["transzportbeton-gyartas-es-betonuzemek"]},{"id":"71","parentId":"905","name":"Transport von Frisch- und erdfeuchtem Beton","aliases":["betonmixeres-szallitas"]},{"id":"72","parentId":"905","name":"Betonpumpen und Betonpumpendienst","aliases":["betonpumpalas-es-pumi-szolgaltatas"]},{"id":"73","parentId":"905","name":"Schalungsarbeiten, Gerüstbau und Schalungsvermietung","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles"]},{"id":"74","parentId":"905","name":"Betonstahlbearbeitung, Bewehrungsbiegen und Bewehrungsherstellung","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas"]},{"id":"75","parentId":"905","name":"Betonfertigteile und Fördertechnik","aliases":["eloregyartott-betonelemek-es-transzporterek"]},{"id":"76","parentId":"1","name":"Komplette Erneuerung der Elektroinstallation und Rohinstallation","aliases":["lakas-villanyszereles-es-vezetekcsere"]},{"id":"77","parentId":"1","name":"Störungsdienst, Elektro-Notdienst und Kurzschlusssuche","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas"]},{"id":"78","parentId":"1","name":"Anschluss von Steckdosen, Leuchten und Elektroherden","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak"]},{"id":"79","parentId":"1","name":"Eingetragener Elektroinstallateur und Leistungserhöhung","aliases":["regisztralt-villanyszerelo-amperbovites"]},{"id":"80","parentId":"1","name":"Smart-Home-Systeme und Gebäudeautomation","aliases":["okosotthon-rendszerek-es-automatizalas"]},{"id":"81","parentId":"1","name":"Schwachstromanlagen, Kameras und Gegensprechanlagen","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok"]},{"id":"82","parentId":"1","name":"Photovoltaikanlagen: Installation und Wartung","aliases":["napelem-rendszer-telepites"]},{"id":"83","parentId":"1","name":"Installation von Ladestationen für Elektroautos","aliases":["elektromos-auto-tolto-telepites"]},{"id":"84","parentId":"1","name":"Prüfungen zu elektrischem Schutz, Normenkonformität und Brandschutz","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat"]},{"id":"85","parentId":"1","name":"Blitzschutz und Überspannungsschutz","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese"]},{"id":"86","parentId":"1","name":"Messung und Abschirmung elektromagnetischer Felder","aliases":["elektroszmog-meres-es-arnyekolas"]},{"id":"87","parentId":"1","name":"Garten- und Poolbeleuchtung, Beleuchtung von Pflasterflächen und Fassaden","aliases":["kertvilagitas-es-diszvilagitas-szereles"]},{"id":"88","parentId":"1","name":"Industrieelektrik, Hallenbeleuchtung und Blindleistungskompensation (B2B)","aliases":["ipari-villanyszereles-es-csarnokvilagitas"]},{"id":"89","parentId":"1050","name":"Rohrbruch-Notdienst und Leckortung","aliases":["sos-csotores-elharitas-es-csorepedes-kereses"]},{"id":"90","parentId":"1050","name":"Rohrreinigung und Kanalinspektion mit Kamera","aliases":["dugulaselharitas-es-kameras-csovizsgalat"]},{"id":"91","parentId":"1050","name":"Sanitärinstallation und Austausch von Armaturen, WC und Badewanne","aliases":["vizvezetek-szereles-es-szaniter-csere"]},{"id":"92","parentId":"1050","name":"Reparatur und Wartung von Gasgeräten","aliases":["gazkeszulek-javitas-es-gazszerviz"]},{"id":"93","parentId":"1050","name":"Planung und Genehmigung von Gasinstallationen, Abnahme","aliases":["gazhalozat-tervezes-es-meo-ugyintezes"]},{"id":"94","parentId":"1050","name":"Heizkörper- und Fußbodenheizung, Anlagenreinigung","aliases":["futes-szerele-es-padlofutes-tisztitas"]},{"id":"95","parentId":"1050","name":"Heizsysteme mit Wärmepumpe und Klimagerät","aliases":["hoszivattyu-es-megujulo-energia-rendszerek"]},{"id":"96","parentId":"1050","name":"Boilerinstallation, Entkalkung und Austausch (Gas und Elektro)","aliases":["bojler-szereles-es-vizkotelenites"]},{"id":"97","parentId":"1050","name":"Installation von Wasserenthärtungs- und Trinkwasseraufbereitungsanlagen","aliases":["vizlagyito-es-ivoviz-tisztito-telepites"]},{"id":"98","parentId":"1050","name":"Industrielle Gebäudetechnik, Fernwärme und Rohrleitungsbau (B2B)","aliases":["ipari-gepeszet-es-csorandszerek"]},{"id":"99","parentId":"936","name":"Installation von Split- und Multi-Split-Klimaanlagen","aliases":["lakossagi-klima-telepites-es-beuzemeles"]},{"id":"100","parentId":"936","name":"Klimaanlagenreinigung, Wartung und hygienische Desinfektion","aliases":["klimatisztitas-karbantartas-es-fertotlenites"]},{"id":"101","parentId":"936","name":"Klimaanlagenreparatur, Fehlerdiagnose und Kältemittelservice","aliases":["klimajavitas-es-hutoanyag-toltes"]},{"id":"102","parentId":"936","name":"Industrielle Lüftungsanlagen und VRV-/VRF-Klimatechnik (B2B)","aliases":["ipari-legtechnika-es-szellozorendszerek"]},{"id":"103","parentId":"1050","name":"Kaminsanierung, Abgassysteme für Brennwertgeräte und Kamerainspektion","aliases":["kemenybeleles-kondenzacios-kemeny-szereles"]},{"id":"104","parentId":"1050","name":"Entlüftung, hydraulischer Abgleich und Zonierung von Fußboden- und Wandheizungen","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas"]},{"id":"105","parentId":"1050","name":"Anschluss von Haushaltsgeräten (Waschmaschine, Geschirrspüler)","aliases":["mosogep-es-mosogatogep-bekotes"]}],"si":[{"id":"89","parentId":"1050","name":"Nujno odpravljanje počene cevi in iskanje puščanja z instrumenti","aliases":["sos-csotores-elharitas-es-csorepedes-kereses"]},{"id":"90","parentId":"1050","name":"Odmaševanje in pregled cevi s kamero","aliases":["dugulaselharitas-es-kameras-csovizsgalat"]},{"id":"91","parentId":"1050","name":"Vodovodne instalacije in zamenjava sanitarne opreme (armature, WC, kadi)","aliases":["vizvezetek-szereles-es-szaniter-csere"]},{"id":"92","parentId":"1050","name":"Popravilo in vzdrževanje plinskih naprav","aliases":["gazkeszulek-javitas-es-gazszerviz"]},{"id":"93","parentId":"1050","name":"Načrtovanje plinske napeljave, dovoljenja in tehnični pregled","aliases":["gazhalozat-tervezes-es-meo-ugyintezes"]},{"id":"94","parentId":"1050","name":"Montaža radiatorjev in talnega ogrevanja ter izpiranje sistema","aliases":["futes-szerele-es-padlofutes-tisztitas"]},{"id":"95","parentId":"1050","name":"Sistemi ogrevanja s toplotnimi črpalkami in klimatskimi napravami","aliases":["hoszivattyu-es-megujulo-energia-rendszerek"]},{"id":"96","parentId":"1050","name":"Montaža, odstranjevanje vodnega kamna in menjava grelnikov vode (plinskih in električnih)","aliases":["bojler-szereles-es-vizkotelenites"]},{"id":"97","parentId":"1050","name":"Vgradnja sistemov za mehčanje in čiščenje pitne vode","aliases":["vizlagyito-es-ivoviz-tisztito-telepites"]},{"id":"98","parentId":"1050","name":"Industrijske strojne instalacije, daljinsko ogrevanje in cevovodi (B2B)","aliases":["ipari-gepeszet-es-csorandszerek"]},{"id":"103","parentId":"1050","name":"Obnova dimnikov z vložkom, kondenzacijski dimniki in pregled s kamero","aliases":["kemenybeleles-kondenzacios-kemeny-szereles"]},{"id":"104","parentId":"1050","name":"Odzračevanje in hidravlično uravnoteženje ogrevanja ter consko talno/stensko ogrevanje","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas"]},{"id":"105","parentId":"1050","name":"Priklop gospodinjskih aparatov (pralni in pomivalni stroji)","aliases":["mosogep-es-mosogatogep-bekotes"]},{"id":"10","parentId":"10","name":"Izdelava pohištva po meri","aliases":["egyedi-butor-keszites"]},{"id":"11","parentId":"10","name":"Kuhinjsko in jedilniško pohištvo po meri","aliases":["konyhabutor-etkezo-egyedi-butorok"]},{"id":"12","parentId":"10","name":"Vgradne omare in garderobe","aliases":["beepitett-szekrenyek-gardobok"]},{"id":"13","parentId":"10","name":"Pisarniško pohištvo","aliases":["irodabutorok"]},{"id":"14","parentId":"10","name":"Pohištvo za dnevno sobo in spalnico","aliases":["nappali-es-haloszoba-butor"]},{"id":"15","parentId":"10","name":"Kopalniško pohištvo","aliases":["furdoszoba-butor"]},{"id":"16","parentId":"10","name":"Vrata in okna","aliases":["ajtok-ablakok"]},{"id":"17","parentId":"10","name":"Stopnice in ograje","aliases":["lepcsok-es-korlatok"]},{"id":"18","parentId":"10","name":"Polaganje parketa in toplih talnih oblog","aliases":["parkettazas-es-melegburkolas"]},{"id":"19","parentId":"10","name":"Terase, nadstreški za avtomobile in predstreški","aliases":["terasz-autobeallo-es-eloteto"]},{"id":"20","parentId":"10","name":"Ograje in vrtno pohištvo","aliases":["kerites-es-kerti-butor"]},{"id":"21","parentId":"10","name":"Popravilo pohištva","aliases":["butorjavitas"]},{"id":"22","parentId":"10","name":"Sestavljanje pohištva","aliases":["butor-osszeszereles"]},{"id":"25","parentId":"831","name":"Izdelava novega ostrešja","aliases":["uj-tetoszerkezet-epitese"]},{"id":"26","parentId":"831","name":"Obnova in zamenjava strehe","aliases":["tetofelujitas-es-csere"]},{"id":"27","parentId":"831","name":"Nadstreški za avtomobile in garaže","aliases":["kocsibeallok-es-garazsok"]},{"id":"28","parentId":"831","name":"Pergole, terase in nadstreški","aliases":["pergolak-teraszok-es-elotetok"]},{"id":"29","parentId":"831","name":"Lesena montažna gradnja in lesene hiše","aliases":["konnyuszerkezetes-epites-es-fahazak"]},{"id":"30","parentId":"831","name":"Ureditev in izolacija mansarde","aliases":["tetoter-beepites-es-szigeteles"]},{"id":"5","parentId":"901","name":"Montaža, popravilo in čiščenje žlebov","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok"]},{"id":"6","parentId":"901","name":"Pločevinaste in kovinsko šivane kritine","aliases":["fem-lemez-teto"]},{"id":"7","parentId":"901","name":"Nujna popravila in sanacija škode po neurju","aliases":["hibaelharitas-vihrkarok-javitas"]},{"id":"8","parentId":"901","name":"Kleparska dela po meri in okrasni elementi","aliases":["egyedi-badogos-munkak-diszek"]},{"id":"9","parentId":"901","name":"Kleparska dela na dimnikih in prezračevalnih kanalih","aliases":["kemenyek-szellozok-badogos-munkak"]},{"id":"23","parentId":"901","name":"Vgradnja strešnih oken in obroba","aliases":["tetoablak-beepites-es-szegelyezes"]},{"id":"24","parentId":"901","name":"Izdelava okenskih polic in zaključnih zidnih oblog","aliases":["ablakparkany-es-falfedes-keszitese"]},{"id":"31","parentId":"109","name":"Celostno načrtovanje stanovanj in hiš","aliases":["teljes-koru-lakas-es-haztervezes"]},{"id":"32","parentId":"109","name":"Načrtovanje kuhinj in kopalnic","aliases":["konyha-es-furdoszoba-tervezes"]},{"id":"33","parentId":"109","name":"3D-vizualizacije in fotorealistični prikazi","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek"]},{"id":"34","parentId":"109","name":"Izvedbena dokumentacija in načrti instalacij","aliases":["kiviteli-es-gepeszeti-tervdokumentacio"]},{"id":"35","parentId":"109","name":"Avtorski nadzor in vodenje projekta","aliases":["tervezoi-muvezetes-es-projektmenedzsment"]},{"id":"36","parentId":"109","name":"Izbor materialov in specifikacija opreme","aliases":["anyagkivalasztas-es-konszignacio"]},{"id":"64","parentId":"905","name":"Pasovni in temeljni ploščni temelji ter betoniranje konstrukcij","aliases":["savalap-lemezalap-es-szerkezetbetonozas"]},{"id":"65","parentId":"905","name":"Betoniranje na vrtu, poti in dovozi","aliases":["kerti-betonozas-jardak-es-kocsibeallok"]},{"id":"66","parentId":"905","name":"Vidni beton in oblikovane betonske obloge","aliases":["latszobeton-es-design-betonburkolatok"]},{"id":"67","parentId":"905","name":"Vodotesni beton in posebne betonske tehnologije","aliases":["vizzaro-es-specialis-betontechnologiak"]},{"id":"68","parentId":"905","name":"Vrtanje in rezanje betona z diamantno tehnologijo","aliases":["betonfuras-betonvagas-es-gyemanttechnologia"]},{"id":"69","parentId":"905","name":"Sanacija betonskih konstrukcij, injektiranje in brizgani beton","aliases":["betonszerkezet-javitas-injektalas-es-torkret"]},{"id":"70","parentId":"905","name":"Proizvodnja transportnega betona in betonarni","aliases":["transzportbeton-gyartas-es-betonuzemek"]},{"id":"71","parentId":"905","name":"Prevoz betona z mešalnikom (sveži in zemeljsko vlažen beton)","aliases":["betonmixeres-szallitas"]},{"id":"72","parentId":"905","name":"Črpanje betona in dostava z manjšo črpalko","aliases":["betonpumpalas-es-pumi-szolgaltatas"]},{"id":"73","parentId":"905","name":"Opažanje, postavljanje odrov in najem opažnih sistemov","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles"]},{"id":"74","parentId":"905","name":"Obdelava armaturnega jekla, krivljenje in izdelava armature","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas"]},{"id":"75","parentId":"905","name":"Montažni betonski elementi in transporterji","aliases":["eloregyartott-betonelemek-es-transzporterek"]},{"id":"37","parentId":"906","name":"Polaganje keramičnih oblog v kopalnicah in mokrih prostorih","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas"]},{"id":"38","parentId":"906","name":"Polaganje zunanjih oblog na terasah","aliases":["terasz-es-kulteri-hidegburkolas"]},{"id":"39","parentId":"906","name":"Polaganje plošč velikega formata","aliases":["nagymeregu-lapok-burkolasa"]},{"id":"40","parentId":"906","name":"Polaganje laminata, vinila in LVT-oblog","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt"]},{"id":"41","parentId":"906","name":"Polaganje in obnova klasičnega parketa","aliases":["hagyomanyos-parketta-lerakas-es-felujitas"]},{"id":"42","parentId":"906","name":"Izravnava podlage in priprava površine","aliases":["aljzatkiegyenlites-es-felulet-elokeszites"]},{"id":"55","parentId":"906","name":"Polaganje tlakovcev in zunanjih oblog","aliases":["terkovezes-es-kulteri-burkolas"]},{"id":"43","parentId":"3","name":"Notranje pleskanje in osvežitveno beljenje","aliases":["belso-falfestes-es-tisztasagi-festes"]},{"id":"44","parentId":"3","name":"Kitanje in popravilo sten","aliases":["gletteles-es-faljavitas"]},{"id":"45","parentId":"3","name":"Polaganje tapet (papirnatih, vinilnih in stenskih fototapet)","aliases":["tapetazas-papir-vinyl-es-posztertapeta"]},{"id":"46","parentId":"3","name":"Barvanje vrat, oken, radiatorjev in ograj","aliases":["mazolas-ajto-ablak-radiator-es-kerites"]},{"id":"47","parentId":"3","name":"Dekorativno pleskanje in štukature","aliases":["diszitofestes-es-stukkozas"]},{"id":"48","parentId":"3","name":"Barvanje fasad in zunanjih sten","aliases":["homlokzatfestes-es-kulteri-falak"]},{"id":"49","parentId":"20","name":"Izdelava predelnih sten in pregrad","aliases":["valaszfal-epites-es-terelvalasztas"]},{"id":"50","parentId":"20","name":"Izdelava spuščenih stropov","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes"]},{"id":"51","parentId":"20","name":"Ureditev in oblaganje mansarde","aliases":["tetoter-beepites-es-burkolas"]},{"id":"52","parentId":"20","name":"Obdelava za skrito razsvetljavo in LED-niše","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek"]},{"id":"53","parentId":"20","name":"Obdelava in zapiranje cevi ter instalacijskih jaškov","aliases":["csodobozolas-es-strang-burkolas"]},{"id":"54","parentId":"20","name":"Suho oblaganje sten z mavčnimi ploščami (lepljenje)","aliases":["gipszkarton-szarazvakolas-fali-ragasztas"]},{"id":"99","parentId":"936","name":"Vgradnja in zagon klimatskih naprav split in multi-split","aliases":["lakossagi-klima-telepites-es-beuzemeles"]},{"id":"100","parentId":"936","name":"Čiščenje, vzdrževanje in dezinfekcija klimatskih naprav","aliases":["klimatisztitas-karbantartas-es-fertotlenites"]},{"id":"101","parentId":"936","name":"Popravilo klimatskih naprav, odčitavanje napak in polnjenje hladiva","aliases":["klimajavitas-es-hutoanyag-toltes"]},{"id":"102","parentId":"936","name":"Industrijski prezračevalni sistemi in VRV/VRF (B2B)","aliases":["ipari-legtechnika-es-szellozorendszerek"]},{"id":"56","parentId":"4","name":"Zidanje in gradnja predelnih sten","aliases":["falazas-es-valaszfal-epites"]},{"id":"57","parentId":"4","name":"Ometavanje in glajenje sten (ročno in strojno)","aliases":["vakolas-es-falelsimitas"]},{"id":"58","parentId":"4","name":"Betoniranje, izdelava podlage in estriha","aliases":["betonozas-aljzatkeszites-es-esztrich"]},{"id":"59","parentId":"4","name":"Gradnja ograj in izdelava podstavkov","aliases":["keritesepites-es-labazati-munkak"]},{"id":"60","parentId":"4","name":"Manjša zidarska popravila in rušitvena dela","aliases":["kisebb-komuves-javitasok-es-bontas"]},{"id":"61","parentId":"1049","name":"Epoksidni tlak za garaže in delavnice","aliases":["garazs-es-muhely-mugyantazas"]},{"id":"62","parentId":"1049","name":"Dekorativni in livani smolnati tlaki za domove","aliases":["design-es-lakossagi-ontott-mugyantapadlo"]},{"id":"63","parentId":"1049","name":"Kemično odporni in ESD-antistatični smolnati tlaki","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo"]},{"id":"1","parentId":"895","name":"Zamenjava in vgradnja aluminijastih oken in vrat","aliases":["aluminium-ablakok-ajtok-beepitese-csereje-szervizelese"]},{"id":"2","parentId":"895","name":"Menjava in vgradnja oken","aliases":["ablak-csere-beepites"]},{"id":"76","parentId":"1","name":"Celovita prenova električnih napeljav in groba instalacija","aliases":["lakas-villanyszereles-es-vezetekcsere"]},{"id":"77","parentId":"1","name":"Odprava okvar, hitni servis in iskanje kratkega stika","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas"]},{"id":"78","parentId":"1","name":"Montaža električne opreme (vtičnice, svetila, štedilniki)","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak"]},{"id":"79","parentId":"1","name":"Pooblaščeni električar in povečanje priključne moči","aliases":["regisztralt-villanyszerelo-amperbovites"]},{"id":"80","parentId":"1","name":"Sistemi pametnega doma in avtomatizacija","aliases":["okosotthon-rendszerek-es-automatizalas"]},{"id":"81","parentId":"1","name":"Šibkotočne napeljave, kamere in domofoni","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok"]},{"id":"82","parentId":"1","name":"Montaža in vzdrževanje sončnih elektrarn","aliases":["napelem-rendszer-telepites"]},{"id":"83","parentId":"1","name":"Vgradnja polnilnic za električna vozila","aliases":["elektromos-auto-tolto-telepites"]},{"id":"84","parentId":"1","name":"Pregledi električne varnosti, skladnosti in požarne varnosti","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat"]},{"id":"85","parentId":"1","name":"Izvedba strelovodne in prenapetostne zaščite","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese"]},{"id":"86","parentId":"1","name":"Meritve in zaščita pred elektromagnetnim sevanjem","aliases":["elektroszmog-meres-es-arnyekolas"]},{"id":"87","parentId":"1","name":"Vrtna in bazenska razsvetljava ter dekorativna osvetlitev tlakovcev in fasad","aliases":["kertvilagitas-es-diszvilagitas-szereles"]},{"id":"88","parentId":"1","name":"Industrijska električna dela, razsvetljava hal in kompenzacija jalove moči (B2B)","aliases":["ipari-villanyszereles-es-csarnokvilagitas"]}],"hr":[{"id":"89","parentId":"1050","name":"Hitna sanacija puknuća cijevi i instrumentalno otkrivanje curenja","aliases":["sos-csotores-elharitas-es-csorepedes-kereses"]},{"id":"90","parentId":"1050","name":"Odštopavanje i pregled cijevi kamerom","aliases":["dugulaselharitas-es-kameras-csovizsgalat"]},{"id":"91","parentId":"1050","name":"Vodoinstalaterski radovi i zamjena sanitarija (slavine, WC školjke, kade)","aliases":["vizvezetek-szereles-es-szaniter-csere"]},{"id":"92","parentId":"1050","name":"Popravak i održavanje plinskih uređaja","aliases":["gazkeszulek-javitas-es-gazszerviz"]},{"id":"93","parentId":"1050","name":"Projektovanje plinske instalacije, dozvole i tehnički pregled","aliases":["gazhalozat-tervezes-es-meo-ugyintezes"]},{"id":"94","parentId":"1050","name":"Ugradnja radijatorskog i podnog grijanja te ispiranje sistema","aliases":["futes-szerele-es-padlofutes-tisztitas"]},{"id":"95","parentId":"1050","name":"Sistemi grijanja toplotnim pumpama i klima-uređajima","aliases":["hoszivattyu-es-megujulo-energia-rendszerek"]},{"id":"96","parentId":"1050","name":"Ugradnja, uklanjanje kamenca i zamjena bojlera (plinskih i električnih)","aliases":["bojler-szereles-es-vizkotelenites"]},{"id":"97","parentId":"1050","name":"Ugradnja sistema za omekšavanje i prečišćavanje vode za piće","aliases":["vizlagyito-es-ivoviz-tisztito-telepites"]},{"id":"98","parentId":"1050","name":"Industrijske instalacije, daljinsko grijanje i cjevovodi (B2B)","aliases":["ipari-gepeszet-es-csorandszerek"]},{"id":"103","parentId":"1050","name":"Sanacija dimnjaka, kondenzacijski dimnjaci i pregled kamerom","aliases":["kemenybeleles-kondenzacios-kemeny-szereles"]},{"id":"104","parentId":"1050","name":"Odzračivanje i hidrauličko balansiranje grijanja te zonsko podno/zidno grijanje","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas"]},{"id":"105","parentId":"1050","name":"Priključivanje kućanskih aparata (veš-mašine i mašine za suđe)","aliases":["mosogep-es-mosogatogep-bekotes"]},{"id":"10","parentId":"10","name":"Izrada namještaja po mjeri","aliases":["egyedi-butor-keszites"]},{"id":"11","parentId":"10","name":"Kuhinjski i blagovaonski namještaj po mjeri","aliases":["konyhabutor-etkezo-egyedi-butorok"]},{"id":"12","parentId":"10","name":"Ugradbeni ormari i garderobe","aliases":["beepitett-szekrenyek-gardobok"]},{"id":"13","parentId":"10","name":"Uredski namještaj","aliases":["irodabutorok"]},{"id":"14","parentId":"10","name":"Namještaj za dnevni boravak i spavaću sobu","aliases":["nappali-es-haloszoba-butor"]},{"id":"15","parentId":"10","name":"Kupaonski namještaj","aliases":["furdoszoba-butor"]},{"id":"16","parentId":"10","name":"Vrata i prozori","aliases":["ajtok-ablakok"]},{"id":"17","parentId":"10","name":"Stepenice i ograde","aliases":["lepcsok-es-korlatok"]},{"id":"18","parentId":"10","name":"Postavljanje parketa i toplih podnih obloga","aliases":["parkettazas-es-melegburkolas"]},{"id":"19","parentId":"10","name":"Terase, nadstrešnice za automobile i nadstrešnice","aliases":["terasz-autobeallo-es-eloteto"]},{"id":"20","parentId":"10","name":"Ograde i vrtni namještaj","aliases":["kerites-es-kerti-butor"]},{"id":"21","parentId":"10","name":"Popravak namještaja","aliases":["butorjavitas"]},{"id":"22","parentId":"10","name":"Sastavljanje namještaja","aliases":["butor-osszeszereles"]},{"id":"25","parentId":"831","name":"Izrada nove krovne konstrukcije","aliases":["uj-tetoszerkezet-epitese"]},{"id":"26","parentId":"831","name":"Obnova i zamjena krova","aliases":["tetofelujitas-es-csere"]},{"id":"27","parentId":"831","name":"Nadstrešnice za automobile i garaže","aliases":["kocsibeallok-es-garazsok"]},{"id":"28","parentId":"831","name":"Pergole, terase i nadstrešnice","aliases":["pergolak-teraszok-es-elotetok"]},{"id":"29","parentId":"831","name":"Montažna gradnja i drvene kuće","aliases":["konnyuszerkezetes-epites-es-fahazak"]},{"id":"30","parentId":"831","name":"Uređenje i izolacija potkrovlja","aliases":["tetoter-beepites-es-szigeteles"]},{"id":"5","parentId":"901","name":"Ugradnja, popravak i čišćenje oluka","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok"]},{"id":"6","parentId":"901","name":"Limeni i falcani metalni krovovi","aliases":["fem-lemez-teto"]},{"id":"7","parentId":"901","name":"Hitni popravci i sanacija štete od nevremena","aliases":["hibaelharitas-vihrkarok-javitas"]},{"id":"8","parentId":"901","name":"Limarski radovi po mjeri i ukrasni elementi","aliases":["egyedi-badogos-munkak-diszek"]},{"id":"9","parentId":"901","name":"Limarski radovi na dimnjacima i ventilacijskim kanalima","aliases":["kemenyek-szellozok-badogos-munkak"]},{"id":"23","parentId":"901","name":"Ugradnja krovnih prozora i opšav","aliases":["tetoablak-beepites-es-szegelyezes"]},{"id":"24","parentId":"901","name":"Izrada prozorskih klupčica i zidnih kapa","aliases":["ablakparkany-es-falfedes-keszitese"]},{"id":"31","parentId":"109","name":"Cjelovito uređenje stanova i kuća","aliases":["teljes-koru-lakas-es-haztervezes"]},{"id":"32","parentId":"109","name":"Dizajn kuhinja i kupaonica","aliases":["konyha-es-furdoszoba-tervezes"]},{"id":"33","parentId":"109","name":"3D vizualizacije i fotorealistični prikazi","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek"]},{"id":"34","parentId":"109","name":"Izvedbena dokumentacija i planovi instalacija","aliases":["kiviteli-es-gepeszeti-tervdokumentacio"]},{"id":"35","parentId":"109","name":"Autorski nadzor i upravljanje projektom","aliases":["tervezoi-muvezetes-es-projektmenedzsment"]},{"id":"36","parentId":"109","name":"Odabir materijala i specifikacija opreme","aliases":["anyagkivalasztas-es-konszignacio"]},{"id":"64","parentId":"905","name":"Temelji u trakama i temeljne ploče te betoniranje konstrukcija","aliases":["savalap-lemezalap-es-szerkezetbetonozas"]},{"id":"65","parentId":"905","name":"Betoniranje u dvorištu, staze i prilazi","aliases":["kerti-betonozas-jardak-es-kocsibeallok"]},{"id":"66","parentId":"905","name":"Vidljivi beton i dekorativne betonske obloge","aliases":["latszobeton-es-design-betonburkolatok"]},{"id":"67","parentId":"905","name":"Vodonepropusni beton i posebne tehnologije betona","aliases":["vizzaro-es-specialis-betontechnologiak"]},{"id":"68","parentId":"905","name":"Bušenje i rezanje betona dijamantnom tehnologijom","aliases":["betonfuras-betonvagas-es-gyemanttechnologia"]},{"id":"69","parentId":"905","name":"Sanacija betonskih konstrukcija, injektiranje i prskani beton","aliases":["betonszerkezet-javitas-injektalas-es-torkret"]},{"id":"70","parentId":"905","name":"Proizvodnja transportnog betona i betonare","aliases":["transzportbeton-gyartas-es-betonuzemek"]},{"id":"71","parentId":"905","name":"Prijevoz betona mikserom (svježi i zemljano-vlažni beton)","aliases":["betonmixeres-szallitas"]},{"id":"72","parentId":"905","name":"Pumpanje betona i usluga miksera s pumpom","aliases":["betonpumpalas-es-pumi-szolgaltatas"]},{"id":"73","parentId":"905","name":"Oplata, postavljanje skela i najam oplatnih sistema","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles"]},{"id":"74","parentId":"905","name":"Obrada armature, savijanje čelika i izrada armaturnih elemenata","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas"]},{"id":"75","parentId":"905","name":"Predgotovljeni betonski elementi i transporteri","aliases":["eloregyartott-betonelemek-es-transzporterek"]},{"id":"37","parentId":"906","name":"Postavljanje keramičkih obloga u kupaonicama i vlažnim prostorima","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas"]},{"id":"38","parentId":"906","name":"Postavljanje vanjskih obloga na terasama","aliases":["terasz-es-kulteri-hidegburkolas"]},{"id":"39","parentId":"906","name":"Postavljanje pločica velikog formata","aliases":["nagymeregu-lapok-burkolasa"]},{"id":"40","parentId":"906","name":"Postavljanje laminata, vinila i LVT podova","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt"]},{"id":"41","parentId":"906","name":"Postavljanje i obnova klasičnog parketa","aliases":["hagyomanyos-parketta-lerakas-es-felujitas"]},{"id":"42","parentId":"906","name":"Niveliranje podloge i priprema površine","aliases":["aljzatkiegyenlites-es-felulet-elokeszites"]},{"id":"55","parentId":"906","name":"Popločavanje i postavljanje vanjskih obloga","aliases":["terkovezes-es-kulteri-burkolas"]},{"id":"43","parentId":"3","name":"Unutrašnje krečenje i osvježavajuće bojanje","aliases":["belso-falfestes-es-tisztasagi-festes"]},{"id":"44","parentId":"3","name":"Gletovanje i popravak zidova","aliases":["gletteles-es-faljavitas"]},{"id":"45","parentId":"3","name":"Lijepljenje tapeta (papirnih, vinilnih i foto-tapeta)","aliases":["tapetazas-papir-vinyl-es-posztertapeta"]},{"id":"46","parentId":"3","name":"Bojanje vrata, prozora, radijatora i ograda","aliases":["mazolas-ajto-ablak-radiator-es-kerites"]},{"id":"47","parentId":"3","name":"Dekorativno bojenje i štukature","aliases":["diszitofestes-es-stukkozas"]},{"id":"48","parentId":"3","name":"Bojanje fasada i vanjskih zidova","aliases":["homlokzatfestes-es-kulteri-falak"]},{"id":"49","parentId":"20","name":"Izrada pregradnih zidova i pregrada","aliases":["valaszfal-epites-es-terelvalasztas"]},{"id":"50","parentId":"20","name":"Izrada spuštenih stropova","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes"]},{"id":"51","parentId":"20","name":"Uređenje i oblaganje potkrovlja","aliases":["tetoter-beepites-es-burkolas"]},{"id":"52","parentId":"20","name":"Izrada obloga za skrivenu rasvjetu i LED-niše","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek"]},{"id":"53","parentId":"20","name":"Oblaganje cijevi i instalacijskih vertikala","aliases":["csodobozolas-es-strang-burkolas"]},{"id":"54","parentId":"20","name":"Suho oblaganje zidova gips-kartonskim pločama (lijepljenje)","aliases":["gipszkarton-szarazvakolas-fali-ragasztas"]},{"id":"99","parentId":"936","name":"Ugradnja i puštanje u rad split i multi-split klima-uređaja","aliases":["lakossagi-klima-telepites-es-beuzemeles"]},{"id":"100","parentId":"936","name":"Čišćenje, održavanje i dezinfekcija klima-uređaja","aliases":["klimatisztitas-karbantartas-es-fertotlenites"]},{"id":"101","parentId":"936","name":"Popravak klima-uređaja, očitavanje grešaka i punjenje rashladnog sredstva","aliases":["klimajavitas-es-hutoanyag-toltes"]},{"id":"102","parentId":"936","name":"Industrijski ventilacijski sistemi i VRV/VRF (B2B)","aliases":["ipari-legtechnika-es-szellozorendszerek"]},{"id":"56","parentId":"4","name":"Zidanje i izgradnja pregradnih zidova","aliases":["falazas-es-valaszfal-epites"]},{"id":"57","parentId":"4","name":"Žbukanje i zaglađivanje zidova (ručno i mašinski)","aliases":["vakolas-es-falelsimitas"]},{"id":"58","parentId":"4","name":"Betoniranje, izrada podloge i estriha","aliases":["betonozas-aljzatkeszites-es-esztrich"]},{"id":"59","parentId":"4","name":"Izgradnja ograda i izrada soklova","aliases":["keritesepites-es-labazati-munkak"]},{"id":"60","parentId":"4","name":"Manji zidarski popravci i rušenje","aliases":["kisebb-komuves-javitasok-es-bontas"]},{"id":"61","parentId":"1049","name":"Epoksidni podovi za garaže i radionice","aliases":["garazs-es-muhely-mugyantazas"]},{"id":"62","parentId":"1049","name":"Dekorativni i lijevani podovi od smole za domove","aliases":["design-es-lakossagi-ontott-mugyantapadlo"]},{"id":"63","parentId":"1049","name":"Hemijski otporni i ESD-antistatični podovi od smole","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo"]},{"id":"1","parentId":"895","name":"Zamjena i ugradnja aluminijskih prozora i vrata","aliases":["aluminium-ablakok-ajtok-beepitese-csereje-szervizelese"]},{"id":"2","parentId":"895","name":"Zamjena i ugradnja prozora","aliases":["ablak-csere-beepites"]},{"id":"76","parentId":"1","name":"Kompletna obnova električnih instalacija i gruba instalacija","aliases":["lakas-villanyszereles-es-vezetekcsere"]},{"id":"77","parentId":"1","name":"Otklanjanje kvarova, hitni servis i pronalazak kratkog spoja","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas"]},{"id":"78","parentId":"1","name":"Ugradnja električne opreme (utičnice, rasvjeta, štednjaci)","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak"]},{"id":"79","parentId":"1","name":"Ovlašteni električar i povećanje priključne snage","aliases":["regisztralt-villanyszerelo-amperbovites"]},{"id":"80","parentId":"1","name":"Sistemi pametne kuće i automatizacija","aliases":["okosotthon-rendszerek-es-automatizalas"]},{"id":"81","parentId":"1","name":"Slabostrujne instalacije, kamere i portafoni","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok"]},{"id":"82","parentId":"1","name":"Ugradnja i održavanje solarnih elektrana","aliases":["napelem-rendszer-telepites"]},{"id":"83","parentId":"1","name":"Ugradnja punjača za električna vozila","aliases":["elektromos-auto-tolto-telepites"]},{"id":"84","parentId":"1","name":"Ispitivanje električne sigurnosti, usklađenosti i zaštite od požara","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat"]},{"id":"85","parentId":"1","name":"Ugradnja gromobranske i prenaponske zaštite","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese"]},{"id":"86","parentId":"1","name":"Mjerenje i zaštita od elektromagnetnog zračenja","aliases":["elektroszmog-meres-es-arnyekolas"]},{"id":"87","parentId":"1","name":"Vrtna i bazenska rasvjeta te dekorativna rasvjeta popločanih površina i fasada","aliases":["kertvilagitas-es-diszvilagitas-szereles"]},{"id":"88","parentId":"1","name":"Industrijski elektroinstalaterski radovi, rasvjeta hala i kompenzacija jalove snage (B2B)","aliases":["ipari-villanyszereles-es-csarnokvilagitas"]}],"ba":[{"id":"89","parentId":"1050","name":"Hitna sanacija puknuća cijevi i instrumentalno otkrivanje curenja","aliases":["sos-csotores-elharitas-es-csorepedes-kereses"]},{"id":"90","parentId":"1050","name":"Odštopavanje i pregled cijevi kamerom","aliases":["dugulaselharitas-es-kameras-csovizsgalat"]},{"id":"91","parentId":"1050","name":"Vodoinstalaterski radovi i zamjena sanitarija (slavine, WC školjke, kade)","aliases":["vizvezetek-szereles-es-szaniter-csere"]},{"id":"92","parentId":"1050","name":"Popravak i održavanje plinskih uređaja","aliases":["gazkeszulek-javitas-es-gazszerviz"]},{"id":"93","parentId":"1050","name":"Projektovanje plinske instalacije, dozvole i tehnički pregled","aliases":["gazhalozat-tervezes-es-meo-ugyintezes"]},{"id":"94","parentId":"1050","name":"Ugradnja radijatorskog i podnog grijanja te ispiranje sistema","aliases":["futes-szerele-es-padlofutes-tisztitas"]},{"id":"95","parentId":"1050","name":"Sistemi grijanja toplotnim pumpama i klima-uređajima","aliases":["hoszivattyu-es-megujulo-energia-rendszerek"]},{"id":"96","parentId":"1050","name":"Ugradnja, uklanjanje kamenca i zamjena bojlera (plinskih i električnih)","aliases":["bojler-szereles-es-vizkotelenites"]},{"id":"97","parentId":"1050","name":"Ugradnja sistema za omekšavanje i prečišćavanje vode za piće","aliases":["vizlagyito-es-ivoviz-tisztito-telepites"]},{"id":"98","parentId":"1050","name":"Industrijske instalacije, daljinsko grijanje i cjevovodi (B2B)","aliases":["ipari-gepeszet-es-csorandszerek"]},{"id":"103","parentId":"1050","name":"Sanacija dimnjaka, kondenzacijski dimnjaci i pregled kamerom","aliases":["kemenybeleles-kondenzacios-kemeny-szereles"]},{"id":"104","parentId":"1050","name":"Odzračivanje i hidrauličko balansiranje grijanja te zonsko podno/zidno grijanje","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas"]},{"id":"105","parentId":"1050","name":"Priključivanje kućanskih aparata (veš-mašine i mašine za suđe)","aliases":["mosogep-es-mosogatogep-bekotes"]},{"id":"10","parentId":"10","name":"Izrada namještaja po mjeri","aliases":["egyedi-butor-keszites"]},{"id":"11","parentId":"10","name":"Kuhinjski i trpezarijski namještaj po mjeri","aliases":["konyhabutor-etkezo-egyedi-butorok"]},{"id":"12","parentId":"10","name":"Ugradbeni ormari i garderoberi","aliases":["beepitett-szekrenyek-gardobok"]},{"id":"13","parentId":"10","name":"Uredski namještaj","aliases":["irodabutorok"]},{"id":"14","parentId":"10","name":"Namještaj za dnevni boravak i spavaću sobu","aliases":["nappali-es-haloszoba-butor"]},{"id":"15","parentId":"10","name":"Kupatilski namještaj","aliases":["furdoszoba-butor"]},{"id":"16","parentId":"10","name":"Vrata i prozori","aliases":["ajtok-ablakok"]},{"id":"17","parentId":"10","name":"Stepenice i ograde","aliases":["lepcsok-es-korlatok"]},{"id":"18","parentId":"10","name":"Postavljanje parketa i toplih podnih obloga","aliases":["parkettazas-es-melegburkolas"]},{"id":"19","parentId":"10","name":"Terase, nadstrešnice za automobile i nadstrešnice","aliases":["terasz-autobeallo-es-eloteto"]},{"id":"20","parentId":"10","name":"Ograde i vrtni namještaj","aliases":["kerites-es-kerti-butor"]},{"id":"21","parentId":"10","name":"Popravak namještaja","aliases":["butorjavitas"]},{"id":"22","parentId":"10","name":"Sastavljanje namještaja","aliases":["butor-osszeszereles"]},{"id":"25","parentId":"831","name":"Izrada nove krovne konstrukcije","aliases":["uj-tetoszerkezet-epitese"]},{"id":"26","parentId":"831","name":"Obnova i zamjena krova","aliases":["tetofelujitas-es-csere"]},{"id":"27","parentId":"831","name":"Nadstrešnice za automobile i garaže","aliases":["kocsibeallok-es-garazsok"]},{"id":"28","parentId":"831","name":"Pergole, terase i nadstrešnice","aliases":["pergolak-teraszok-es-elotetok"]},{"id":"29","parentId":"831","name":"Montažna gradnja i drvene kuće","aliases":["konnyuszerkezetes-epites-es-fahazak"]},{"id":"30","parentId":"831","name":"Uređenje i izolacija potkrovlja","aliases":["tetoter-beepites-es-szigeteles"]},{"id":"5","parentId":"901","name":"Ugradnja, popravka i čišćenje oluka","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok"]},{"id":"6","parentId":"901","name":"Limeni i falcovani metalni krovovi","aliases":["fem-lemez-teto"]},{"id":"7","parentId":"901","name":"Hitne popravke i sanacija štete od nevremena","aliases":["hibaelharitas-vihrkarok-javitas"]},{"id":"8","parentId":"901","name":"Limarski radovi po mjeri i ukrasni elementi","aliases":["egyedi-badogos-munkak-diszek"]},{"id":"9","parentId":"901","name":"Limarski radovi na dimnjacima i ventilacijskim kanalima","aliases":["kemenyek-szellozok-badogos-munkak"]},{"id":"23","parentId":"901","name":"Ugradnja krovnih prozora i opšav","aliases":["tetoablak-beepites-es-szegelyezes"]},{"id":"24","parentId":"901","name":"Izrada prozorskih klupica i zidnih kapa","aliases":["ablakparkany-es-falfedes-keszitese"]},{"id":"31","parentId":"109","name":"Cjelovito uređenje stanova i kuća","aliases":["teljes-koru-lakas-es-haztervezes"]},{"id":"32","parentId":"109","name":"Dizajn kuhinja i kupatila","aliases":["konyha-es-furdoszoba-tervezes"]},{"id":"33","parentId":"109","name":"3D vizualizacije i fotorealistični prikazi","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek"]},{"id":"34","parentId":"109","name":"Izvedbena dokumentacija i planovi instalacija","aliases":["kiviteli-es-gepeszeti-tervdokumentacio"]},{"id":"35","parentId":"109","name":"Autorski nadzor i upravljanje projektom","aliases":["tervezoi-muvezetes-es-projektmenedzsment"]},{"id":"36","parentId":"109","name":"Odabir materijala i specifikacija opreme","aliases":["anyagkivalasztas-es-konszignacio"]},{"id":"64","parentId":"905","name":"Temelji u trakama i temeljne ploče te betoniranje konstrukcija","aliases":["savalap-lemezalap-es-szerkezetbetonozas"]},{"id":"65","parentId":"905","name":"Betoniranje u dvorištu, staze i prilazi","aliases":["kerti-betonozas-jardak-es-kocsibeallok"]},{"id":"66","parentId":"905","name":"Vidljivi beton i dekorativne betonske obloge","aliases":["latszobeton-es-design-betonburkolatok"]},{"id":"67","parentId":"905","name":"Vodonepropusni beton i posebne tehnologije betona","aliases":["vizzaro-es-specialis-betontechnologiak"]},{"id":"68","parentId":"905","name":"Bušenje i rezanje betona dijamantskom tehnologijom","aliases":["betonfuras-betonvagas-es-gyemanttechnologia"]},{"id":"69","parentId":"905","name":"Sanacija betonskih konstrukcija, injektiranje i prskani beton","aliases":["betonszerkezet-javitas-injektalas-es-torkret"]},{"id":"70","parentId":"905","name":"Proizvodnja transportnog betona i betonare","aliases":["transzportbeton-gyartas-es-betonuzemek"]},{"id":"71","parentId":"905","name":"Prijevoz betona mikserom (svježi i zemljano-vlažni beton)","aliases":["betonmixeres-szallitas"]},{"id":"72","parentId":"905","name":"Pumpanje betona i usluga miksera s pumpom","aliases":["betonpumpalas-es-pumi-szolgaltatas"]},{"id":"73","parentId":"905","name":"Oplata, postavljanje skela i najam oplatnih sistema","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles"]},{"id":"74","parentId":"905","name":"Obrada armature, savijanje čelika i izrada armaturnih elemenata","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas"]},{"id":"75","parentId":"905","name":"Predgotovljeni betonski elementi i transporteri","aliases":["eloregyartott-betonelemek-es-transzporterek"]},{"id":"37","parentId":"906","name":"Postavljanje keramičkih obloga u kupatilima i vlažnim prostorima","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas"]},{"id":"38","parentId":"906","name":"Postavljanje vanjskih obloga na terasama","aliases":["terasz-es-kulteri-hidegburkolas"]},{"id":"39","parentId":"906","name":"Postavljanje pločica velikog formata","aliases":["nagymeregu-lapok-burkolasa"]},{"id":"40","parentId":"906","name":"Postavljanje laminata, vinila i LVT podova","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt"]},{"id":"41","parentId":"906","name":"Postavljanje i obnova klasičnog parketa","aliases":["hagyomanyos-parketta-lerakas-es-felujitas"]},{"id":"42","parentId":"906","name":"Niveliranje podloge i priprema površine","aliases":["aljzatkiegyenlites-es-felulet-elokeszites"]},{"id":"55","parentId":"906","name":"Popločavanje i postavljanje vanjskih obloga","aliases":["terkovezes-es-kulteri-burkolas"]},{"id":"43","parentId":"3","name":"Unutrašnje krečenje i osvježavajuće bojenje","aliases":["belso-falfestes-es-tisztasagi-festes"]},{"id":"44","parentId":"3","name":"Gletovanje i popravka zidova","aliases":["gletteles-es-faljavitas"]},{"id":"45","parentId":"3","name":"Lijepljenje tapeta (papirnih, vinilnih i foto-tapeta)","aliases":["tapetazas-papir-vinyl-es-posztertapeta"]},{"id":"46","parentId":"3","name":"Bojenje vrata, prozora, radijatora i ograda","aliases":["mazolas-ajto-ablak-radiator-es-kerites"]},{"id":"47","parentId":"3","name":"Dekorativno bojenje i štukature","aliases":["diszitofestes-es-stukkozas"]},{"id":"48","parentId":"3","name":"Bojenje fasada i vanjskih zidova","aliases":["homlokzatfestes-es-kulteri-falak"]},{"id":"49","parentId":"20","name":"Izrada pregradnih zidova i pregrada","aliases":["valaszfal-epites-es-terelvalasztas"]},{"id":"50","parentId":"20","name":"Izrada spuštenih plafona","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes"]},{"id":"51","parentId":"20","name":"Uređenje i oblaganje potkrovlja","aliases":["tetoter-beepites-es-burkolas"]},{"id":"52","parentId":"20","name":"Izrada obloga za skrivenu rasvjetu i LED-niše","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek"]},{"id":"53","parentId":"20","name":"Oblaganje cijevi i instalacijskih vertikala","aliases":["csodobozolas-es-strang-burkolas"]},{"id":"54","parentId":"20","name":"Suho oblaganje zidova gips-kartonskim pločama (lijepljenje)","aliases":["gipszkarton-szarazvakolas-fali-ragasztas"]},{"id":"99","parentId":"936","name":"Ugradnja i puštanje u rad split i multi-split klima-uređaja","aliases":["lakossagi-klima-telepites-es-beuzemeles"]},{"id":"100","parentId":"936","name":"Čišćenje, održavanje i dezinfekcija klima-uređaja","aliases":["klimatisztitas-karbantartas-es-fertotlenites"]},{"id":"101","parentId":"936","name":"Popravak klima-uređaja, očitavanje grešaka i punjenje rashladnog sredstva","aliases":["klimajavitas-es-hutoanyag-toltes"]},{"id":"102","parentId":"936","name":"Industrijski ventilacioni sistemi i VRV/VRF (B2B)","aliases":["ipari-legtechnika-es-szellozorendszerek"]},{"id":"56","parentId":"4","name":"Zidanje i izgradnja pregradnih zidova","aliases":["falazas-es-valaszfal-epites"]},{"id":"57","parentId":"4","name":"Malterisanje i zaglađivanje zidova (ručno i mašinski)","aliases":["vakolas-es-falelsimitas"]},{"id":"58","parentId":"4","name":"Betoniranje, izrada podloge i estriha","aliases":["betonozas-aljzatkeszites-es-esztrich"]},{"id":"59","parentId":"4","name":"Izgradnja ograda i izrada soklova","aliases":["keritesepites-es-labazati-munkak"]},{"id":"60","parentId":"4","name":"Manji zidarski popravci i rušenje","aliases":["kisebb-komuves-javitasok-es-bontas"]},{"id":"61","parentId":"1049","name":"Epoksidni podovi za garaže i radionice","aliases":["garazs-es-muhely-mugyantazas"]},{"id":"62","parentId":"1049","name":"Dekorativni i lijevani podovi od smole za domove","aliases":["design-es-lakossagi-ontott-mugyantapadlo"]},{"id":"63","parentId":"1049","name":"Hemijski otporni i ESD-antistatični podovi od smole","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo"]},{"id":"1","parentId":"895","name":"Zamjena i ugradnja aluminijskih prozora i vrata","aliases":["aluminium-ablakok-ajtok-beepitese-csereje-szervizelese"]},{"id":"2","parentId":"895","name":"Zamjena i ugradnja prozora","aliases":["ablak-csere-beepites"]},{"id":"76","parentId":"1","name":"Kompletna obnova električnih instalacija i gruba instalacija","aliases":["lakas-villanyszereles-es-vezetekcsere"]},{"id":"77","parentId":"1","name":"Otklanjanje kvarova, hitni servis i pronalazak kratkog spoja","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas"]},{"id":"78","parentId":"1","name":"Ugradnja električne opreme (utičnice, rasvjeta, štednjaci)","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak"]},{"id":"79","parentId":"1","name":"Ovlašteni električar i povećanje priključne snage","aliases":["regisztralt-villanyszerelo-amperbovites"]},{"id":"80","parentId":"1","name":"Sistemi pametne kuće i automatizacija","aliases":["okosotthon-rendszerek-es-automatizalas"]},{"id":"81","parentId":"1","name":"Slabostrujne instalacije, kamere i interfoni","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok"]},{"id":"82","parentId":"1","name":"Ugradnja i održavanje solarnih elektrana","aliases":["napelem-rendszer-telepites"]},{"id":"83","parentId":"1","name":"Ugradnja punjača za električna vozila","aliases":["elektromos-auto-tolto-telepites"]},{"id":"84","parentId":"1","name":"Ispitivanje električne sigurnosti, usklađenosti i zaštite od požara","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat"]},{"id":"85","parentId":"1","name":"Ugradnja gromobranske i prenaponske zaštite","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese"]},{"id":"86","parentId":"1","name":"Mjerenje i zaštita od elektromagnetnog zračenja","aliases":["elektroszmog-meres-es-arnyekolas"]},{"id":"87","parentId":"1","name":"Vrtna i bazenska rasvjeta te dekorativna rasvjeta popločanih površina i fasada","aliases":["kertvilagitas-es-diszvilagitas-szereles"]},{"id":"88","parentId":"1","name":"Industrijski elektroinstalaterski radovi, rasvjeta hala i kompenzacija jalove snage (B2B)","aliases":["ipari-villanyszereles-es-csarnokvilagitas"]}],"me":[{"id":"89","parentId":"1050","name":"Hitna sanacija pucanja cijevi i lociranje curenja uređajima","aliases":["sos-csotores-elharitas-es-csorepedes-kereses"]},{"id":"90","parentId":"1050","name":"Odgušenje odvoda i pregled cijevi kamerom","aliases":["dugulaselharitas-es-kameras-csovizsgalat"]},{"id":"91","parentId":"1050","name":"Vodovodne instalacije i zamjena sanitarija (slavine, WC šolje, kade)","aliases":["vizvezetek-szereles-es-szaniter-csere"]},{"id":"92","parentId":"1050","name":"Popravka i održavanje gasnih uređaja","aliases":["gazkeszulek-javitas-es-gazszerviz"]},{"id":"93","parentId":"1050","name":"Projektovanje gasne mreže i pribavljanje odobrenja","aliases":["gazhalozat-tervezes-es-meo-ugyintezes"]},{"id":"94","parentId":"1050","name":"Ugradnja radijatorskog i podnog grijanja i ispiranje sistema","aliases":["futes-szerele-es-padlofutes-tisztitas"]},{"id":"95","parentId":"1050","name":"Sistemi grijanja sa toplotnim pumpama i klima-uređajima","aliases":["hoszivattyu-es-megujulo-energia-rendszerek"]},{"id":"96","parentId":"1050","name":"Ugradnja, uklanjanje kamenca i zamjena bojlera (gasnih i električnih)","aliases":["bojler-szereles-es-vizkotelenites"]},{"id":"97","parentId":"1050","name":"Ugradnja omekšivača i sistema za prečišćavanje vode za piće","aliases":["vizlagyito-es-ivoviz-tisztito-telepites"]},{"id":"98","parentId":"1050","name":"Industrijske instalacije, daljinsko grijanje i cjevovodi za poslovne sisteme","aliases":["ipari-gepeszet-es-csorandszerek"]},{"id":"103","parentId":"1050","name":"Ulaganje dimnjaka, dimnjaci za kondenzacione kotlove i pregled kamerom","aliases":["kemenybeleles-kondenzacios-kemeny-szereles"]},{"id":"104","parentId":"1050","name":"Odzračivanje, hidrauličko balansiranje i zonska regulacija podnog i zidnog grijanja","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas"]},{"id":"105","parentId":"1050","name":"Priključenje kućnih aparata (mašina za veš i sudova)","aliases":["mosogep-es-mosogatogep-bekotes"]},{"id":"10","parentId":"10","name":"Izrada namještaja po mjeri","aliases":["egyedi-butor-keszites"]},{"id":"11","parentId":"10","name":"Kuhinjski i trpezarijski namještaj","aliases":["konyhabutor-etkezo-egyedi-butorok"]},{"id":"12","parentId":"10","name":"Ugradni plakari i garderoberi","aliases":["beepitett-szekrenyek-gardobok"]},{"id":"13","parentId":"10","name":"Kancelarijski namještaj","aliases":["irodabutorok"]},{"id":"14","parentId":"10","name":"Namještaj za dnevnu i spavaću sobu","aliases":["nappali-es-haloszoba-butor"]},{"id":"15","parentId":"10","name":"Kupatilski namještaj","aliases":["furdoszoba-butor"]},{"id":"16","parentId":"10","name":"Vrata i prozori","aliases":["ajtok-ablakok"]},{"id":"17","parentId":"10","name":"Stepeništa i ograde","aliases":["lepcsok-es-korlatok"]},{"id":"18","parentId":"10","name":"Postavljanje parketa i podnih obloga","aliases":["parkettazas-es-melegburkolas"]},{"id":"19","parentId":"10","name":"Terase, nadstrešnice i nadstrešnice za automobile","aliases":["terasz-autobeallo-es-eloteto"]},{"id":"20","parentId":"10","name":"Ograde i baštenski namještaj","aliases":["kerites-es-kerti-butor"]},{"id":"21","parentId":"10","name":"Popravka namještaja","aliases":["butorjavitas"]},{"id":"22","parentId":"10","name":"Montaža namještaja","aliases":["butor-osszeszereles"]},{"id":"25","parentId":"831","name":"Izrada nove krovne konstrukcije","aliases":["uj-tetoszerkezet-epitese"]},{"id":"26","parentId":"831","name":"Obnova i zamjena krova","aliases":["tetofelujitas-es-csere"]},{"id":"27","parentId":"831","name":"Nadstrešnice za automobile i garaže","aliases":["kocsibeallok-es-garazsok"]},{"id":"28","parentId":"831","name":"Pergole, terase i nadstrešnice","aliases":["pergolak-teraszok-es-elotetok"]},{"id":"29","parentId":"831","name":"Gradnja lakih konstrukcija i drvenih kuća","aliases":["konnyuszerkezetes-epites-es-fahazak"]},{"id":"30","parentId":"831","name":"Uređenje i izolacija potkrovlja","aliases":["tetoter-beepites-es-szigeteles"]},{"id":"5","parentId":"901","name":"Ugradnja, popravka i čišćenje oluka","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok"]},{"id":"6","parentId":"901","name":"Limeni krovovi i falcovani krovni pokrivači","aliases":["fem-lemez-teto"]},{"id":"7","parentId":"901","name":"Hitne intervencije i sanacija štete od oluje","aliases":["hibaelharitas-vihrkarok-javitas"]},{"id":"8","parentId":"901","name":"Unikatni limarski radovi i ukrasi","aliases":["egyedi-badogos-munkak-diszek"]},{"id":"9","parentId":"901","name":"Limarski radovi na dimnjacima i ventilacionim kanalima","aliases":["kemenyek-szellozok-badogos-munkak"]},{"id":"23","parentId":"901","name":"Ugradnja krovnih prozora i opšivanje","aliases":["tetoablak-beepites-es-szegelyezes"]},{"id":"24","parentId":"901","name":"Izrada prozorskih klupica i zidnih kapa","aliases":["ablakparkany-es-falfedes-keszitese"]},{"id":"31","parentId":"109","name":"Kompletno projektovanje stanova i kuća","aliases":["teljes-koru-lakas-es-haztervezes"]},{"id":"32","parentId":"109","name":"Projektovanje kuhinja i kupatila","aliases":["konyha-es-furdoszoba-tervezes"]},{"id":"33","parentId":"109","name":"3D vizualizacija i fotorealistični prikazi","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek"]},{"id":"34","parentId":"109","name":"Izvođačka i instalaciona projektna dokumentacija","aliases":["kiviteli-es-gepeszeti-tervdokumentacio"]},{"id":"35","parentId":"109","name":"Autorski nadzor i upravljanje projektom","aliases":["tervezoi-muvezetes-es-projektmenedzsment"]},{"id":"36","parentId":"109","name":"Izbor materijala i specifikacija","aliases":["anyagkivalasztas-es-konszignacio"]},{"id":"64","parentId":"905","name":"Temeljne trake, ploče i konstrukcijsko betoniranje","aliases":["savalap-lemezalap-es-szerkezetbetonozas"]},{"id":"65","parentId":"905","name":"Betoniranje dvorišta, staza i prilaza","aliases":["kerti-betonozas-jardak-es-kocsibeallok"]},{"id":"66","parentId":"905","name":"Vidljivi beton i dekorativne betonske obloge","aliases":["latszobeton-es-design-betonburkolatok"]},{"id":"67","parentId":"905","name":"Vodonepropusni beton i posebne tehnologije","aliases":["vizzaro-es-specialis-betontechnologiak"]},{"id":"68","parentId":"905","name":"Bušenje i sječenje betona dijamantskom tehnologijom","aliases":["betonfuras-betonvagas-es-gyemanttechnologia"]},{"id":"69","parentId":"905","name":"Sanacija betonskih konstrukcija, injektiranje i torkretiranje","aliases":["betonszerkezet-javitas-injektalas-es-torkret"]},{"id":"70","parentId":"905","name":"Proizvodnja transportnog betona i betonare","aliases":["transzportbeton-gyartas-es-betonuzemek"]},{"id":"71","parentId":"905","name":"Prevoz mikserom (gotovi i zemljovlažni beton)","aliases":["betonmixeres-szallitas"]},{"id":"72","parentId":"905","name":"Pumpanje betona i usluge pumpe za beton","aliases":["betonpumpalas-es-pumi-szolgaltatas"]},{"id":"73","parentId":"905","name":"Oplata, skele i iznajmljivanje oplatnih sistema","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles"]},{"id":"74","parentId":"905","name":"Obrada armature, savijanje čelika i izrada armaturnih sklopova","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas"]},{"id":"75","parentId":"905","name":"Prefabrikovani betonski elementi i transporteri","aliases":["eloregyartott-betonelemek-es-transzporterek"]},{"id":"37","parentId":"906","name":"Keramičarske obloge u kupatilima i mokrim prostorijama","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas"]},{"id":"38","parentId":"906","name":"Keramičarske obloge terasa i spoljašnjih površina","aliases":["terasz-es-kulteri-hidegburkolas"]},{"id":"39","parentId":"906","name":"Postavljanje ploča velikog formata","aliases":["nagymeregu-lapok-burkolasa"]},{"id":"40","parentId":"906","name":"Postavljanje laminata, vinila i LVT podova","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt"]},{"id":"41","parentId":"906","name":"Postavljanje i obnova klasičnog parketa","aliases":["hagyomanyos-parketta-lerakas-es-felujitas"]},{"id":"42","parentId":"906","name":"Nivelisanje podloge i priprema površine","aliases":["aljzatkiegyenlites-es-felulet-elokeszites"]},{"id":"55","parentId":"906","name":"Popločavanje i oblaganje spoljašnjih površina","aliases":["terkovezes-es-kulteri-burkolas"]},{"id":"43","parentId":"3","name":"Unutrašnje krečenje i osvježavanje zidova","aliases":["belso-falfestes-es-tisztasagi-festes"]},{"id":"44","parentId":"3","name":"Gletovanje i popravka zidova","aliases":["gletteles-es-faljavitas"]},{"id":"45","parentId":"3","name":"Postavljanje tapeta (papirnih, vinilnih i foto-tapeta)","aliases":["tapetazas-papir-vinyl-es-posztertapeta"]},{"id":"46","parentId":"3","name":"Farbanje vrata, prozora, radijatora i ograda","aliases":["mazolas-ajto-ablak-radiator-es-kerites"]},{"id":"47","parentId":"3","name":"Dekorativno bojenje i štukatura","aliases":["diszitofestes-es-stukkozas"]},{"id":"48","parentId":"3","name":"Farbanje fasada i spoljašnjih zidova","aliases":["homlokzatfestes-es-kulteri-falak"]},{"id":"49","parentId":"20","name":"Izrada pregradnih zidova i pregrada","aliases":["valaszfal-epites-es-terelvalasztas"]},{"id":"50","parentId":"20","name":"Izrada spuštenih plafona","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes"]},{"id":"51","parentId":"20","name":"Uređenje potkrovlja i oblaganje","aliases":["tetoter-beepites-es-burkolas"]},{"id":"52","parentId":"20","name":"Izrada kanala za skrivenu rasvjetu i LED plafonskih niša","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek"]},{"id":"53","parentId":"20","name":"Maskiranje cijevi i instalacionih vertikala","aliases":["csodobozolas-es-strang-burkolas"]},{"id":"54","parentId":"20","name":"Suva obloga zidova gips-kartonom (lijepljenje ploča)","aliases":["gipszkarton-szarazvakolas-fali-ragasztas"]},{"id":"99","parentId":"936","name":"Ugradnja i puštanje u rad kućnih split i multi-split klima","aliases":["lakossagi-klima-telepites-es-beuzemeles"]},{"id":"100","parentId":"936","name":"Čišćenje, održavanje i dezinfekcija klima-uređaja","aliases":["klimatisztitas-karbantartas-es-fertotlenites"]},{"id":"101","parentId":"936","name":"Popravka klima-uređaja, dijagnostika i dopuna rashladnog sredstva","aliases":["klimajavitas-es-hutoanyag-toltes"]},{"id":"102","parentId":"936","name":"Industrijska klimatizacija, ventilacija i VRV/VRF sistemi","aliases":["ipari-legtechnika-es-szellozorendszerek"]},{"id":"56","parentId":"4","name":"Zidanje i izrada pregradnih zidova","aliases":["falazas-es-valaszfal-epites"]},{"id":"57","parentId":"4","name":"Malterisanje i izravnavanje zidova (ručno i mašinski)","aliases":["vakolas-es-falelsimitas"]},{"id":"58","parentId":"4","name":"Betoniranje, izrada podloge i estriha","aliases":["betonozas-aljzatkeszites-es-esztrich"]},{"id":"59","parentId":"4","name":"Izrada ograda i sokla","aliases":["keritesepites-es-labazati-munkak"]},{"id":"60","parentId":"4","name":"Manji zidarski radovi i rušenje","aliases":["kisebb-komuves-javitasok-es-bontas"]},{"id":"61","parentId":"1049","name":"Epoksidni podovi za garaže i radionice","aliases":["garazs-es-muhely-mugyantazas"]},{"id":"62","parentId":"1049","name":"Dekorativni liveni smolasti podovi za domaćinstva","aliases":["design-es-lakossagi-ontott-mugyantapadlo"]},{"id":"63","parentId":"1049","name":"Hemijski otporni i ESD antistatički podovi od smole","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo"]},{"id":"1","parentId":"895","name":"Zamjena i ugradnja aluminijumskih prozora i vrata","aliases":["aluminium-ablakok-ajtok-beepitese-csereje-szervizelese"]},{"id":"2","parentId":"895","name":"Zamjena i ugradnja prozora","aliases":["ablak-csere-beepites"]},{"id":"76","parentId":"1","name":"Kompletna obnova električne instalacije i gruba montaža","aliases":["lakas-villanyszereles-es-vezetekcsere"]},{"id":"77","parentId":"1","name":"Hitne intervencije, brzi servis i pronalaženje kratkog spoja","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas"]},{"id":"78","parentId":"1","name":"Ugradnja prekidača, utičnica i priključenje uređaja (šporet, rasvjeta)","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak"]},{"id":"79","parentId":"1","name":"Ovlašćeni električar i povećanje priključne snage","aliases":["regisztralt-villanyszerelo-amperbovites"]},{"id":"80","parentId":"1","name":"Pametne kuće i automatizacija","aliases":["okosotthon-rendszerek-es-automatizalas"]},{"id":"81","parentId":"1","name":"Slabostrujne instalacije, kamere i interfoni","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok"]},{"id":"82","parentId":"1","name":"Ugradnja i održavanje solarnih sistema","aliases":["napelem-rendszer-telepites"]},{"id":"83","parentId":"1","name":"Ugradnja punjača za električna vozila","aliases":["elektromos-auto-tolto-telepites"]},{"id":"84","parentId":"1","name":"Ispitivanje električne bezbjednosti, usklađenosti i zaštite od požara","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat"]},{"id":"85","parentId":"1","name":"Ugradnja gromobranske i prenaponske zaštite","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese"]},{"id":"86","parentId":"1","name":"Mjerenje elektromagnetnih polja i zaštita od zračenja","aliases":["elektroszmog-meres-es-arnyekolas"]},{"id":"87","parentId":"1","name":"Baštenska i bazenska rasvjeta, dekorativno osvjetljenje staza i fasada","aliases":["kertvilagitas-es-diszvilagitas-szereles"]},{"id":"88","parentId":"1","name":"Industrijske elektroinstalacije, rasvjeta hala i kompenzacija reaktivne snage","aliases":["ipari-villanyszereles-es-csarnokvilagitas"]}],"mk":[{"id":"89","parentId":"1050","name":"Итна санација на пукнати цевки и откривање истекување со уреди","aliases":["sos-csotores-elharitas-es-csorepedes-kereses"]},{"id":"90","parentId":"1050","name":"Отпушување одводи и видео-преглед на цевки","aliases":["dugulaselharitas-es-kameras-csovizsgalat"]},{"id":"91","parentId":"1050","name":"Водоводни инсталации и замена на санитарии (чешми, тоалетни школки, кади)","aliases":["vizvezetek-szereles-es-szaniter-csere"]},{"id":"92","parentId":"1050","name":"Поправка и одржување гасни уреди","aliases":["gazkeszulek-javitas-es-gazszerviz"]},{"id":"93","parentId":"1050","name":"Проектирање гасоводна мрежа и добивање одобренија","aliases":["gazhalozat-tervezes-es-meo-ugyintezes"]},{"id":"94","parentId":"1050","name":"Монтажа на радијаторско и подно греење и плакнење на систем","aliases":["futes-szerele-es-padlofutes-tisztitas"]},{"id":"95","parentId":"1050","name":"Системи за греење со топлински пумпи и клима-уреди","aliases":["hoszivattyu-es-megujulo-energia-rendszerek"]},{"id":"96","parentId":"1050","name":"Монтажа, отстранување бигор и замена на бојлери (гасни и електрични)","aliases":["bojler-szereles-es-vizkotelenites"]},{"id":"97","parentId":"1050","name":"Монтажа на омекнувачи и системи за прочистување вода за пиење","aliases":["vizlagyito-es-ivoviz-tisztito-telepites"]},{"id":"98","parentId":"1050","name":"Индустриски инсталации, централно греење и цевководи за деловни системи","aliases":["ipari-gepeszet-es-csorandszerek"]},{"id":"103","parentId":"1050","name":"Обложување оџаци, оџаци за кондензациски котли и преглед со камера","aliases":["kemenybeleles-kondenzacios-kemeny-szereles"]},{"id":"104","parentId":"1050","name":"Проветрување, хидраулично балансирање и зонска регулација на подно и ѕидно греење","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas"]},{"id":"105","parentId":"1050","name":"Приклучување апарати за домаќинство (машина за перење и садови)","aliases":["mosogep-es-mosogatogep-bekotes"]},{"id":"10","parentId":"10","name":"Изработка на мебел по мерка","aliases":["egyedi-butor-keszites"]},{"id":"11","parentId":"10","name":"Кујнски и трпезариски мебел","aliases":["konyhabutor-etkezo-egyedi-butorok"]},{"id":"12","parentId":"10","name":"Вградени плакари и гардеробери","aliases":["beepitett-szekrenyek-gardobok"]},{"id":"13","parentId":"10","name":"Канцелариски мебел","aliases":["irodabutorok"]},{"id":"14","parentId":"10","name":"Мебел за дневна и спална соба","aliases":["nappali-es-haloszoba-butor"]},{"id":"15","parentId":"10","name":"Мебел за бања","aliases":["furdoszoba-butor"]},{"id":"16","parentId":"10","name":"Врати и прозорци","aliases":["ajtok-ablakok"]},{"id":"17","parentId":"10","name":"Скалишта и огради","aliases":["lepcsok-es-korlatok"]},{"id":"18","parentId":"10","name":"Поставување паркет и подни облоги","aliases":["parkettazas-es-melegburkolas"]},{"id":"19","parentId":"10","name":"Тераси, настрешници и настрешници за возила","aliases":["terasz-autobeallo-es-eloteto"]},{"id":"20","parentId":"10","name":"Огради и градинарски мебел","aliases":["kerites-es-kerti-butor"]},{"id":"21","parentId":"10","name":"Поправка на мебел","aliases":["butorjavitas"]},{"id":"22","parentId":"10","name":"Монтажа на мебел","aliases":["butor-osszeszereles"]},{"id":"25","parentId":"831","name":"Изградба на нова покривна конструкција","aliases":["uj-tetoszerkezet-epitese"]},{"id":"26","parentId":"831","name":"Обнова и замена на покрив","aliases":["tetofelujitas-es-csere"]},{"id":"27","parentId":"831","name":"Настрешници за возила и гаражи","aliases":["kocsibeallok-es-garazsok"]},{"id":"28","parentId":"831","name":"Перголи, тераси и настрешници","aliases":["pergolak-teraszok-es-elotetok"]},{"id":"29","parentId":"831","name":"Изградба на лесни конструкции и дрвени куќи","aliases":["konnyuszerkezetes-epites-es-fahazak"]},{"id":"30","parentId":"831","name":"Уредување и изолација на поткровје","aliases":["tetoter-beepites-es-szigeteles"]},{"id":"5","parentId":"901","name":"Монтажа, поправка и чистење олуци","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok"]},{"id":"6","parentId":"901","name":"Лимени покриви и покриви со двоен фалц","aliases":["fem-lemez-teto"]},{"id":"7","parentId":"901","name":"Итни интервенции и санација на штета од невреме","aliases":["hibaelharitas-vihrkarok-javitas"]},{"id":"8","parentId":"901","name":"Специјални лимарски работи и украси","aliases":["egyedi-badogos-munkak-diszek"]},{"id":"9","parentId":"901","name":"Лимарски работи на оџаци и вентилациски канали","aliases":["kemenyek-szellozok-badogos-munkak"]},{"id":"23","parentId":"901","name":"Монтажа на покривни прозорци и обрабување","aliases":["tetoablak-beepites-es-szegelyezes"]},{"id":"24","parentId":"901","name":"Изработка на прозорски прагови и ѕидни капаци","aliases":["ablakparkany-es-falfedes-keszitese"]},{"id":"31","parentId":"109","name":"Целосно проектирање станови и куќи","aliases":["teljes-koru-lakas-es-haztervezes"]},{"id":"32","parentId":"109","name":"Проектирање кујни и бањи","aliases":["konyha-es-furdoszoba-tervezes"]},{"id":"33","parentId":"109","name":"3Д-визуелизација и фотореалистични прикази","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek"]},{"id":"34","parentId":"109","name":"Изведбена и инсталациска проектна документација","aliases":["kiviteli-es-gepeszeti-tervdokumentacio"]},{"id":"35","parentId":"109","name":"Авторски надзор и управување со проект","aliases":["tervezoi-muvezetes-es-projektmenedzsment"]},{"id":"36","parentId":"109","name":"Избор на материјали и спецификација","aliases":["anyagkivalasztas-es-konszignacio"]},{"id":"64","parentId":"905","name":"Темелни ленти, плочи и конструктивно бетонирање","aliases":["savalap-lemezalap-es-szerkezetbetonozas"]},{"id":"65","parentId":"905","name":"Бетонирање дворови, патеки и пристапи","aliases":["kerti-betonozas-jardak-es-kocsibeallok"]},{"id":"66","parentId":"905","name":"Видлив бетон и декоративни бетонски облоги","aliases":["latszobeton-es-design-betonburkolatok"]},{"id":"67","parentId":"905","name":"Водонепропустлив бетон и специјални технологии","aliases":["vizzaro-es-specialis-betontechnologiak"]},{"id":"68","parentId":"905","name":"Дупчење и сечење бетон со дијамантска технологија","aliases":["betonfuras-betonvagas-es-gyemanttechnologia"]},{"id":"69","parentId":"905","name":"Санација на бетонски конструкции, инјектирање и торкретирање","aliases":["betonszerkezet-javitas-injektalas-es-torkret"]},{"id":"70","parentId":"905","name":"Производство на транспортен бетон и бетонски бази","aliases":["transzportbeton-gyartas-es-betonuzemek"]},{"id":"71","parentId":"905","name":"Превоз со миксер (готов и земјено-влажен бетон)","aliases":["betonmixeres-szallitas"]},{"id":"72","parentId":"905","name":"Пумпање бетон и услуги со бетонска пумпа","aliases":["betonpumpalas-es-pumi-szolgaltatas"]},{"id":"73","parentId":"905","name":"Кофраж, скелиња и изнајмување кофражни системи","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles"]},{"id":"74","parentId":"905","name":"Обработка арматура, свиткување челик и изработка арматурни склопови","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas"]},{"id":"75","parentId":"905","name":"Префабрикувани бетонски елементи и транспортери","aliases":["eloregyartott-betonelemek-es-transzporterek"]},{"id":"37","parentId":"906","name":"Керамичарски облоги во бањи и влажни простории","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas"]},{"id":"38","parentId":"906","name":"Керамичарски облоги на тераси и надворешни површини","aliases":["terasz-es-kulteri-hidegburkolas"]},{"id":"39","parentId":"906","name":"Поставување плочи со голем формат","aliases":["nagymeregu-lapok-burkolasa"]},{"id":"40","parentId":"906","name":"Поставување ламинат, винил и ЛВТ подови","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt"]},{"id":"41","parentId":"906","name":"Поставување и обновување класичен паркет","aliases":["hagyomanyos-parketta-lerakas-es-felujitas"]},{"id":"42","parentId":"906","name":"Нивелирање подлога и подготовка на површина","aliases":["aljzatkiegyenlites-es-felulet-elokeszites"]},{"id":"55","parentId":"906","name":"Поплочување и обложување надворешни површини","aliases":["terkovezes-es-kulteri-burkolas"]},{"id":"43","parentId":"3","name":"Внатрешно бојадисување и освежување ѕидови","aliases":["belso-falfestes-es-tisztasagi-festes"]},{"id":"44","parentId":"3","name":"Глетување и поправка на ѕидови","aliases":["gletteles-es-faljavitas"]},{"id":"45","parentId":"3","name":"Поставување тапети (хартиени, винилни и фото-тапети)","aliases":["tapetazas-papir-vinyl-es-posztertapeta"]},{"id":"46","parentId":"3","name":"Боење врати, прозорци, радијатори и огради","aliases":["mazolas-ajto-ablak-radiator-es-kerites"]},{"id":"47","parentId":"3","name":"Декоративно бојадисување и штукатура","aliases":["diszitofestes-es-stukkozas"]},{"id":"48","parentId":"3","name":"Боење фасади и надворешни ѕидови","aliases":["homlokzatfestes-es-kulteri-falak"]},{"id":"49","parentId":"20","name":"Изградба на преградни ѕидови и прегради","aliases":["valaszfal-epites-es-terelvalasztas"]},{"id":"50","parentId":"20","name":"Изработка на спуштени тавани","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes"]},{"id":"51","parentId":"20","name":"Уредување на поткровје и обложување","aliases":["tetoter-beepites-es-burkolas"]},{"id":"52","parentId":"20","name":"Изработка на канали за скриено осветлување и ЛЕД тавански ниши","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek"]},{"id":"53","parentId":"20","name":"Маскирање цевки и инсталациски вертикали","aliases":["csodobozolas-es-strang-burkolas"]},{"id":"54","parentId":"20","name":"Сува облога на ѕидови со гипс-картон (лепење плочи)","aliases":["gipszkarton-szarazvakolas-fali-ragasztas"]},{"id":"99","parentId":"936","name":"Монтажа и пуштање во работа на домашни сплит и мулти-сплит клима-уреди","aliases":["lakossagi-klima-telepites-es-beuzemeles"]},{"id":"100","parentId":"936","name":"Чистење, одржување и дезинфекција на клима-уреди","aliases":["klimatisztitas-karbantartas-es-fertotlenites"]},{"id":"101","parentId":"936","name":"Поправка на клима-уреди, дијагностика и дополнување разладно средство","aliases":["klimajavitas-es-hutoanyag-toltes"]},{"id":"102","parentId":"936","name":"Индустриска климатизација и вентилациски системи","aliases":["ipari-legtechnika-es-szellozorendszerek"]},{"id":"56","parentId":"4","name":"Ѕидање и изградба на преградни ѕидови","aliases":["falazas-es-valaszfal-epites"]},{"id":"57","parentId":"4","name":"Малтерисување и израмнување ѕидови (рачно и машински)","aliases":["vakolas-es-falelsimitas"]},{"id":"58","parentId":"4","name":"Бетонирање, изработка на подлога и естрих","aliases":["betonozas-aljzatkeszites-es-esztrich"]},{"id":"59","parentId":"4","name":"Изградба на огради и цокле","aliases":["keritesepites-es-labazati-munkak"]},{"id":"60","parentId":"4","name":"Помали ѕидарски поправки и уривање","aliases":["kisebb-komuves-javitasok-es-bontas"]},{"id":"61","parentId":"1049","name":"Епоксидни подови за гаражи и работилници","aliases":["garazs-es-muhely-mugyantazas"]},{"id":"62","parentId":"1049","name":"Декоративни лиени смолести подови за домаќинства","aliases":["design-es-lakossagi-ontott-mugyantapadlo"]},{"id":"63","parentId":"1049","name":"Хемиски отпорни и ЕСР антистатички смолести подови","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo"]},{"id":"1","parentId":"895","name":"Замена и монтажа на алуминиумски прозорци и врати","aliases":["aluminium-ablakok-ajtok-beepitese-csereje-szervizelese"]},{"id":"2","parentId":"895","name":"Замена и монтажа на прозорци","aliases":["ablak-csere-beepites"]},{"id":"76","parentId":"1","name":"Целосна обнова на електрична инсталација и основна монтажа","aliases":["lakas-villanyszereles-es-vezetekcsere"]},{"id":"77","parentId":"1","name":"Итни интервенции, брз сервис и откривање краток спој","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas"]},{"id":"78","parentId":"1","name":"Монтажа на прекинувачи, приклучници и уреди (шпорет, светилки)","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak"]},{"id":"79","parentId":"1","name":"Овластен електричар и зголемување на приклучна моќност","aliases":["regisztralt-villanyszerelo-amperbovites"]},{"id":"80","parentId":"1","name":"Паметни домови и автоматизација","aliases":["okosotthon-rendszerek-es-automatizalas"]},{"id":"81","parentId":"1","name":"Слаботочни инсталации, камери и домофони","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok"]},{"id":"82","parentId":"1","name":"Монтажа и одржување соларни системи","aliases":["napelem-rendszer-telepites"]},{"id":"83","parentId":"1","name":"Монтажа на полначи за електрични возила","aliases":["elektromos-auto-tolto-telepites"]},{"id":"84","parentId":"1","name":"Испитување електрична безбедност, усогласеност и противпожарна заштита","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat"]},{"id":"85","parentId":"1","name":"Монтажа на громобранска и пренапонска заштита","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese"]},{"id":"86","parentId":"1","name":"Мерење електромагнетни полиња и заштита од зрачење","aliases":["elektroszmog-meres-es-arnyekolas"]},{"id":"87","parentId":"1","name":"Градинарско и базенско осветлување, декоративно осветлување патеки и фасади","aliases":["kertvilagitas-es-diszvilagitas-szereles"]},{"id":"88","parentId":"1","name":"Индустриски електрични инсталации, осветлување хали и компензација на реактивна моќност","aliases":["ipari-villanyszereles-es-csarnokvilagitas"]}],"rs-lat":[{"id":"89","parentId":"1050","name":"Hitna sanacija pucanja cevi i lociranje curenja uređajima","aliases":["sos-csotores-elharitas-es-csorepedes-kereses","Hitna sanacija pucanja cevi i lociranje curenja uređajima","Хитна санација пуцања цеви и лоцирање цурења уређајима"]},{"id":"90","parentId":"1050","name":"Odgušenje odvoda i pregled cevi kamerom","aliases":["dugulaselharitas-es-kameras-csovizsgalat","Odgušenje odvoda i pregled cevi kamerom","Одгушење одвода и преглед цеви камером"]},{"id":"91","parentId":"1050","name":"Vodovodne instalacije i zamena sanitarija (slavine, WC šolje, kade)","aliases":["vizvezetek-szereles-es-szaniter-csere","Vodovodne instalacije i zamena sanitarija (slavine, WC šolje, kade)","Водоводне инсталације и замена санитарија (славине, тоалетне шоље, каде)"]},{"id":"92","parentId":"1050","name":"Popravka i održavanje gasnih uređaja","aliases":["gazkeszulek-javitas-es-gazszerviz","Popravka i održavanje gasnih uređaja","Поправка и одржавање гасних уређаја"]},{"id":"93","parentId":"1050","name":"Projektovanje gasne mreže i pribavljanje odobrenja","aliases":["gazhalozat-tervezes-es-meo-ugyintezes","Projektovanje gasne mreže i pribavljanje odobrenja","Пројектовање гасне мреже и прибављање одобрења"]},{"id":"94","parentId":"1050","name":"Ugradnja radijatorskog i podnog grejanja i ispiranje sistema","aliases":["futes-szerele-es-padlofutes-tisztitas","Ugradnja radijatorskog i podnog grejanja i ispiranje sistema","Уградња радијаторског и подног грејања и испирање система"]},{"id":"95","parentId":"1050","name":"Sistemi grejanja sa toplotnim pumpama i klima-uređajima","aliases":["hoszivattyu-es-megujulo-energia-rendszerek","Sistemi grejanja sa toplotnim pumpama i klima-uređajima","Системи грејања са топлотним пумпама и клима-уређајима"]},{"id":"96","parentId":"1050","name":"Ugradnja, uklanjanje kamenca i zamena bojlera (gasnih i električnih)","aliases":["bojler-szereles-es-vizkotelenites","Ugradnja, uklanjanje kamenca i zamena bojlera (gasnih i električnih)","Уградња, уклањање каменца и замена бојлера (гасних и електричних)"]},{"id":"97","parentId":"1050","name":"Ugradnja omekšivača i sistema za prečišćavanje vode za piće","aliases":["vizlagyito-es-ivoviz-tisztito-telepites","Ugradnja omekšivača i sistema za prečišćavanje vode za piće","Уградња омекшивача и система за пречишћавање воде за пиће"]},{"id":"98","parentId":"1050","name":"Industrijske instalacije, daljinsko grejanje i cevovodi za poslovne sisteme","aliases":["ipari-gepeszet-es-csorandszerek","Industrijske instalacije, daljinsko grejanje i cevovodi za poslovne sisteme","Индустријске инсталације, даљинско грејање и цевоводи за пословне системе"]},{"id":"103","parentId":"1050","name":"Ulaganje dimnjaka, dimnjaci za kondenzacione kotlove i pregled kamerom","aliases":["kemenybeleles-kondenzacios-kemeny-szereles","Ulaganje dimnjaka, dimnjaci za kondenzacione kotlove i pregled kamerom","Улагање димњака, димњаци за кондензационе котлове и преглед камером"]},{"id":"104","parentId":"1050","name":"Odzračivanje, hidrauličko balansiranje i zonska regulacija podnog i zidnog grejanja","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas","Odzračivanje, hidrauličko balansiranje i zonska regulacija podnog i zidnog grejanja","Одзрачивање, хидрауличко балансирање и зонска регулација подног и зидног грејања"]},{"id":"105","parentId":"1050","name":"Priključenje kućnih aparata (mašina za veš i sudova)","aliases":["mosogep-es-mosogatogep-bekotes","Priključenje kućnih aparata (mašina za veš i sudova)","Прикључење кућних апарата (машина за веш и судова)"]},{"id":"10","parentId":"10","name":"Izrada nameštaja po meri","aliases":["egyedi-butor-keszites","Izrada nameštaja po meri","Израда намештаја по мери"]},{"id":"11","parentId":"10","name":"Kuhinjski i trpezarijski nameštaj","aliases":["konyhabutor-etkezo-egyedi-butorok","Kuhinjski i trpezarijski nameštaj","Кухињски и трпезаријски намештај"]},{"id":"12","parentId":"10","name":"Ugradni plakari i garderoberi","aliases":["beepitett-szekrenyek-gardobok","Ugradni plakari i garderoberi","Уградни плакари и гардеробери"]},{"id":"13","parentId":"10","name":"Kancelarijski nameštaj","aliases":["irodabutorok","Kancelarijski nameštaj","Канцеларијски намештај"]},{"id":"14","parentId":"10","name":"Nameštaj za dnevnu i spavaću sobu","aliases":["nappali-es-haloszoba-butor","Nameštaj za dnevnu i spavaću sobu","Намештај за дневну и спаваћу собу"]},{"id":"15","parentId":"10","name":"Kupatilski nameštaj","aliases":["furdoszoba-butor","Kupatilski nameštaj","Купатилски намештај"]},{"id":"16","parentId":"10","name":"Vrata i prozori","aliases":["ajtok-ablakok","Vrata i prozori","Врата и прозори"]},{"id":"17","parentId":"10","name":"Stepeništa i ograde","aliases":["lepcsok-es-korlatok","Stepeništa i ograde","Степеништа и ограде"]},{"id":"18","parentId":"10","name":"Postavljanje parketa i podnih obloga","aliases":["parkettazas-es-melegburkolas","Postavljanje parketa i podnih obloga","Постављање паркета и подних облога"]},{"id":"19","parentId":"10","name":"Terase, nadstrešnice i nadstrešnice za automobile","aliases":["terasz-autobeallo-es-eloteto","Terase, nadstrešnice i nadstrešnice za automobile","Терасе, надстрешнице и надстрешнице за аутомобиле"]},{"id":"20","parentId":"10","name":"Ograde i baštenski nameštaj","aliases":["kerites-es-kerti-butor","Ograde i baštenski nameštaj","Ограде и баштенски намештај"]},{"id":"21","parentId":"10","name":"Popravka nameštaja","aliases":["butorjavitas","Popravka nameštaja","Поправка намештаја"]},{"id":"22","parentId":"10","name":"Montaža nameštaja","aliases":["butor-osszeszereles","Montaža nameštaja","Монтажа намештаја"]},{"id":"25","parentId":"831","name":"Izrada nove krovne konstrukcije","aliases":["uj-tetoszerkezet-epitese","Izrada nove krovne konstrukcije","Израда нове кровне конструкције"]},{"id":"26","parentId":"831","name":"Obnova i zamena krova","aliases":["tetofelujitas-es-csere","Obnova i zamena krova","Обнова и замена крова"]},{"id":"27","parentId":"831","name":"Nadstrešnice za automobile i garaže","aliases":["kocsibeallok-es-garazsok","Nadstrešnice za automobile i garaže","Надстрешнице за аутомобиле и гараже"]},{"id":"28","parentId":"831","name":"Pergole, terase i nadstrešnice","aliases":["pergolak-teraszok-es-elotetok","Pergole, terase i nadstrešnice","Перголе, терасе и надстрешнице"]},{"id":"29","parentId":"831","name":"Gradnja lakih konstrukcija i drvenih kuća","aliases":["konnyuszerkezetes-epites-es-fahazak","Gradnja lakih konstrukcija i drvenih kuća","Градња лаких конструкција и дрвених кућа"]},{"id":"30","parentId":"831","name":"Uređenje i izolacija potkrovlja","aliases":["tetoter-beepites-es-szigeteles","Uređenje i izolacija potkrovlja","Уређење и изолација поткровља"]},{"id":"5","parentId":"901","name":"Ugradnja, popravka i čišćenje oluka","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok","Ugradnja, popravka i čišćenje oluka","Уградња, поправка и чишћење олука"]},{"id":"6","parentId":"901","name":"Limeni krovovi i falcovani krovni pokrivači","aliases":["fem-lemez-teto","Limeni krovovi i falcovani krovni pokrivači","Лимени кровови и фалцовани кровни покривачи"]},{"id":"7","parentId":"901","name":"Hitne intervencije i sanacija štete od oluje","aliases":["hibaelharitas-vihrkarok-javitas","Hitne intervencije i sanacija štete od oluje","Хитне интервенције и санација штете од олује"]},{"id":"8","parentId":"901","name":"Unikatni limarski radovi i ukrasi","aliases":["egyedi-badogos-munkak-diszek","Unikatni limarski radovi i ukrasi","Уникатни лимарски радови и украси"]},{"id":"9","parentId":"901","name":"Limarski radovi na dimnjacima i ventilacionim kanalima","aliases":["kemenyek-szellozok-badogos-munkak","Limarski radovi na dimnjacima i ventilacionim kanalima","Лимарски радови на димњацима и вентилационим каналима"]},{"id":"23","parentId":"901","name":"Ugradnja krovnih prozora i opšivanje","aliases":["tetoablak-beepites-es-szegelyezes","Ugradnja krovnih prozora i opšivanje","Уградња кровних прозора и опшивање"]},{"id":"24","parentId":"901","name":"Izrada prozorskih klupica i zidnih kapa","aliases":["ablakparkany-es-falfedes-keszitese","Izrada prozorskih klupica i zidnih kapa","Израда прозорских клупица и зидних капа"]},{"id":"31","parentId":"109","name":"Kompletno projektovanje stanova i kuća","aliases":["teljes-koru-lakas-es-haztervezes","Kompletno projektovanje stanova i kuća","Комплетно пројектовање станова и кућа"]},{"id":"32","parentId":"109","name":"Projektovanje kuhinja i kupatila","aliases":["konyha-es-furdoszoba-tervezes","Projektovanje kuhinja i kupatila","Пројектовање кухиња и купатила"]},{"id":"33","parentId":"109","name":"3D vizualizacija i fotorealistični prikazi","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek","3D vizualizacija i fotorealistični prikazi","3Д визуелизација и фотореалистични прикази"]},{"id":"34","parentId":"109","name":"Izvođačka i instalaciona projektna dokumentacija","aliases":["kiviteli-es-gepeszeti-tervdokumentacio","Izvođačka i instalaciona projektna dokumentacija","Извођачка и инсталациона пројектна документација"]},{"id":"35","parentId":"109","name":"Autorski nadzor i upravljanje projektom","aliases":["tervezoi-muvezetes-es-projektmenedzsment","Autorski nadzor i upravljanje projektom","Ауторски надзор и управљање пројектом"]},{"id":"36","parentId":"109","name":"Izbor materijala i specifikacija","aliases":["anyagkivalasztas-es-konszignacio","Izbor materijala i specifikacija","Избор материјала и спецификација"]},{"id":"64","parentId":"905","name":"Temeljne trake, ploče i konstrukcijsko betoniranje","aliases":["savalap-lemezalap-es-szerkezetbetonozas","Temeljne trake, ploče i konstrukcijsko betoniranje","Темељне траке, плоче и конструкцијско бетонирање"]},{"id":"65","parentId":"905","name":"Betoniranje dvorišta, staza i prilaza","aliases":["kerti-betonozas-jardak-es-kocsibeallok","Betoniranje dvorišta, staza i prilaza","Бетонирање дворишта, стаза и прилаза"]},{"id":"66","parentId":"905","name":"Vidljivi beton i dekorativne betonske obloge","aliases":["latszobeton-es-design-betonburkolatok","Vidljivi beton i dekorativne betonske obloge","Видљиви бетон и декоративне бетонске облоге"]},{"id":"67","parentId":"905","name":"Vodonepropusni beton i posebne tehnologije","aliases":["vizzaro-es-specialis-betontechnologiak","Vodonepropusni beton i posebne tehnologije","Водонепропусни бетон и посебне технологије"]},{"id":"68","parentId":"905","name":"Bušenje i sečenje betona dijamantskom tehnologijom","aliases":["betonfuras-betonvagas-es-gyemanttechnologia","Bušenje i sečenje betona dijamantskom tehnologijom","Бушење и сечење бетона дијамантском технологијом"]},{"id":"69","parentId":"905","name":"Sanacija betonskih konstrukcija, injektiranje i torkretiranje","aliases":["betonszerkezet-javitas-injektalas-es-torkret","Sanacija betonskih konstrukcija, injektiranje i torkretiranje","Санација бетонских конструкција, инјектирање и торкретирање"]},{"id":"70","parentId":"905","name":"Proizvodnja transportnog betona i betonare","aliases":["transzportbeton-gyartas-es-betonuzemek","Proizvodnja transportnog betona i betonare","Производња транспортног бетона и бетонаре"]},{"id":"71","parentId":"905","name":"Prevoz mikserom (gotovi i zemljovlažni beton)","aliases":["betonmixeres-szallitas","Prevoz mikserom (gotovi i zemljovlažni beton)","Превоз миксером (готови и земљовлажни бетон)"]},{"id":"72","parentId":"905","name":"Pumpanje betona i usluge pumpe za beton","aliases":["betonpumpalas-es-pumi-szolgaltatas","Pumpanje betona i usluge pumpe za beton","Пумпање бетона и услуге пумпе за бетон"]},{"id":"73","parentId":"905","name":"Oplata, skele i iznajmljivanje oplatnih sistema","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles","Oplata, skele i iznajmljivanje oplatnih sistema","Оплата, скеле и изнајмљивање оплатних система"]},{"id":"74","parentId":"905","name":"Obrada armature, savijanje čelika i izrada armaturnih sklopova","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas","Obrada armature, savijanje čelika i izrada armaturnih sklopova","Обрада арматуре, савијање челика и израда арматурних склопова"]},{"id":"75","parentId":"905","name":"Prefabrikovani betonski elementi i transporteri","aliases":["eloregyartott-betonelemek-es-transzporterek","Prefabrikovani betonski elementi i transporteri","Префабриковани бетонски елементи и транспортери"]},{"id":"37","parentId":"906","name":"Keramičarske obloge u kupatilima i mokrim prostorijama","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas","Keramičarske obloge u kupatilima i mokrim prostorijama","Керамичарске облоге у купатилима и мокрим просторијама"]},{"id":"38","parentId":"906","name":"Keramičarske obloge terasa i spoljašnjih površina","aliases":["terasz-es-kulteri-hidegburkolas","Keramičarske obloge terasa i spoljašnjih površina","Керамичарске облоге тераса и спољашњих површина"]},{"id":"39","parentId":"906","name":"Postavljanje ploča velikog formata","aliases":["nagymeregu-lapok-burkolasa","Postavljanje ploča velikog formata","Постављање плоча великог формата"]},{"id":"40","parentId":"906","name":"Postavljanje laminata, vinila i LVT podova","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt","Postavljanje laminata, vinila i LVT podova","Постављање ламината, винила и ЛВТ подова"]},{"id":"41","parentId":"906","name":"Postavljanje i obnova klasičnog parketa","aliases":["hagyomanyos-parketta-lerakas-es-felujitas","Postavljanje i obnova klasičnog parketa","Постављање и обнова класичног паркета"]},{"id":"42","parentId":"906","name":"Nivelisanje podloge i priprema površine","aliases":["aljzatkiegyenlites-es-felulet-elokeszites","Nivelisanje podloge i priprema površine","Нивелисање подлоге и припрема површине"]},{"id":"55","parentId":"906","name":"Popločavanje i oblaganje spoljašnjih površina","aliases":["terkovezes-es-kulteri-burkolas","Popločavanje i oblaganje spoljašnjih površina","Поплочавање и облагање спољашњих површина"]},{"id":"43","parentId":"3","name":"Unutrašnje krečenje i osvežavanje zidova","aliases":["belso-falfestes-es-tisztasagi-festes","Unutrašnje krečenje i osvežavanje zidova","Унутрашње кречење и освежавање зидова"]},{"id":"44","parentId":"3","name":"Gletovanje i popravka zidova","aliases":["gletteles-es-faljavitas","Gletovanje i popravka zidova","Глетовање и поправка зидова"]},{"id":"45","parentId":"3","name":"Postavljanje tapeta (papirnih, vinilnih i foto-tapeta)","aliases":["tapetazas-papir-vinyl-es-posztertapeta","Postavljanje tapeta (papirnih, vinilnih i foto-tapeta)","Постављање тапета (папирних, винилних и фото-тапета)"]},{"id":"46","parentId":"3","name":"Farbanje vrata, prozora, radijatora i ograda","aliases":["mazolas-ajto-ablak-radiator-es-kerites","Farbanje vrata, prozora, radijatora i ograda","Фарбање врата, прозора, радијатора и ограда"]},{"id":"47","parentId":"3","name":"Dekorativno bojenje i štukatura","aliases":["diszitofestes-es-stukkozas","Dekorativno bojenje i štukatura","Декоративно бојење и штукатура"]},{"id":"48","parentId":"3","name":"Farbanje fasada i spoljašnjih zidova","aliases":["homlokzatfestes-es-kulteri-falak","Farbanje fasada i spoljašnjih zidova","Фарбање фасада и спољашњих зидова"]},{"id":"49","parentId":"20","name":"Izrada pregradnih zidova i pregrada","aliases":["valaszfal-epites-es-terelvalasztas","Izrada pregradnih zidova i pregrada","Израда преградних зидова и преграда"]},{"id":"50","parentId":"20","name":"Izrada spuštenih plafona","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes","Izrada spuštenih plafona","Израда спуштених плафона"]},{"id":"51","parentId":"20","name":"Uređenje potkrovlja i oblaganje","aliases":["tetoter-beepites-es-burkolas","Uređenje potkrovlja i oblaganje","Уређење поткровља и облагање"]},{"id":"52","parentId":"20","name":"Izrada kanala za skrivenu rasvetu i LED plafonskih niša","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek","Izrada kanala za skrivenu rasvetu i LED plafonskih niša","Израда канала за скривену расвету и ЛЕД плафонских ниша"]},{"id":"53","parentId":"20","name":"Maskiranje cevi i instalacionih vertikala","aliases":["csodobozolas-es-strang-burkolas","Maskiranje cevi i instalacionih vertikala","Маскирање цеви и инсталационих вертикала"]},{"id":"54","parentId":"20","name":"Suva obloga zidova gips-kartonom (lepljenje ploča)","aliases":["gipszkarton-szarazvakolas-fali-ragasztas","Suva obloga zidova gips-kartonom (lepljenje ploča)","Сува облога зидова гипс-картоном (лепљење плоча)"]},{"id":"99","parentId":"936","name":"Ugradnja i puštanje u rad kućnih split i multi-split klima","aliases":["lakossagi-klima-telepites-es-beuzemeles","Ugradnja i puštanje u rad kućnih split i multi-split klima","Уградња и пуштање у рад кућних сплит и мулти-сплит клима"]},{"id":"100","parentId":"936","name":"Čišćenje, održavanje i dezinfekcija klima-uređaja","aliases":["klimatisztitas-karbantartas-es-fertotlenites","Čišćenje, održavanje i dezinfekcija klima-uređaja","Чишћење, одржавање и дезинфекција клима-уређаја"]},{"id":"101","parentId":"936","name":"Popravka klima-uređaja, dijagnostika i dopuna rashladnog sredstva","aliases":["klimajavitas-es-hutoanyag-toltes","Popravka klima-uređaja, dijagnostika i dopuna rashladnog sredstva","Поправка клима-уређаја, дијагностика и допуна расхладног средства"]},{"id":"102","parentId":"936","name":"Industrijska klimatizacija, ventilacija i VRV/VRF sistemi","aliases":["ipari-legtechnika-es-szellozorendszerek","Industrijska klimatizacija, ventilacija i VRV/VRF sistemi","Индустријска климатизација, вентилација и ВРВ/ВРФ системи"]},{"id":"56","parentId":"4","name":"Zidanje i izrada pregradnih zidova","aliases":["falazas-es-valaszfal-epites","Zidanje i izrada pregradnih zidova","Зидање и израда преградних зидова"]},{"id":"57","parentId":"4","name":"Malterisanje i izravnavanje zidova (ručno i mašinski)","aliases":["vakolas-es-falelsimitas","Malterisanje i izravnavanje zidova (ručno i mašinski)","Малтерисање и изравнавање зидова (ручно и машински)"]},{"id":"58","parentId":"4","name":"Betoniranje, izrada podloge i estriha","aliases":["betonozas-aljzatkeszites-es-esztrich","Betoniranje, izrada podloge i estriha","Бетонирање, израда подлоге и естриха"]},{"id":"59","parentId":"4","name":"Izrada ograda i sokla","aliases":["keritesepites-es-labazati-munkak","Izrada ograda i sokla","Израда ограда и сокла"]},{"id":"60","parentId":"4","name":"Manji zidarski radovi i rušenje","aliases":["kisebb-komuves-javitasok-es-bontas","Manji zidarski radovi i rušenje","Мањи зидарски радови и рушење"]},{"id":"61","parentId":"1049","name":"Epoksidni podovi za garaže i radionice","aliases":["garazs-es-muhely-mugyantazas","Epoksidni podovi za garaže i radionice","Епоксидни подови за гараже и радионице"]},{"id":"62","parentId":"1049","name":"Dekorativni liveni smolasti podovi za domaćinstva","aliases":["design-es-lakossagi-ontott-mugyantapadlo","Dekorativni liveni smolasti podovi za domaćinstva","Декоративни ливени смоласти подови за домаћинства"]},{"id":"63","parentId":"1049","name":"Hemijski otporni i ESD antistatički podovi od smole","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo","Hemijski otporni i ESD antistatički podovi od smole","Хемијски отпорни и ЕСД антистатички подови од смоле"]},{"id":"1","parentId":"895","name":"Zamena i ugradnja aluminijumskih prozora i vrata","aliases":["aluminium-ablakok-ajtok-beepitese-csereje-szervizelese","Zamena i ugradnja aluminijumskih prozora i vrata","Замена и уградња алуминијумских прозора и врата"]},{"id":"2","parentId":"895","name":"Zamena i ugradnja prozora","aliases":["ablak-csere-beepites","Zamena i ugradnja prozora","Замена и уградња прозора"]},{"id":"76","parentId":"1","name":"Kompletna obnova električne instalacije i gruba montaža","aliases":["lakas-villanyszereles-es-vezetekcsere","Kompletna obnova električne instalacije i gruba montaža","Комплетна обнова електричне инсталације и груба монтажа"]},{"id":"77","parentId":"1","name":"Hitne intervencije, brzi servis i pronalaženje kratkog spoja","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas","Hitne intervencije, brzi servis i pronalaženje kratkog spoja","Хитне интервенције, брзи сервис и проналажење кратког споја"]},{"id":"78","parentId":"1","name":"Ugradnja prekidača, utičnica i priključenje uređaja (šporet, rasveta)","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak","Ugradnja prekidača, utičnica i priključenje uređaja (šporet, rasveta)","Уградња прекидача, утичница и прикључење уређаја (шпорет, расвета)"]},{"id":"79","parentId":"1","name":"Ovlašćeni električar i povećanje priključne snage","aliases":["regisztralt-villanyszerelo-amperbovites","Ovlašćeni električar i povećanje priključne snage","Овлашћени електричар и повећање прикључне снаге"]},{"id":"80","parentId":"1","name":"Pametne kuće i automatizacija","aliases":["okosotthon-rendszerek-es-automatizalas","Pametne kuće i automatizacija","Паметне куће и аутоматизација"]},{"id":"81","parentId":"1","name":"Slabostrujne instalacije, kamere i interfoni","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok","Slabostrujne instalacije, kamere i interfoni","Слаботручне инсталације, камере и интерфони"]},{"id":"82","parentId":"1","name":"Ugradnja i održavanje solarnih sistema","aliases":["napelem-rendszer-telepites","Ugradnja i održavanje solarnih sistema","Уградња и одржавање соларних система"]},{"id":"83","parentId":"1","name":"Ugradnja punjača za električna vozila","aliases":["elektromos-auto-tolto-telepites","Ugradnja punjača za električna vozila","Уградња пуњача за електрична возила"]},{"id":"84","parentId":"1","name":"Ispitivanje električne bezbednosti, usklađenosti i zaštite od požara","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat","Ispitivanje električne bezbednosti, usklađenosti i zaštite od požara","Испитивање електричне безбедности, усклађености и заштите од пожара"]},{"id":"85","parentId":"1","name":"Ugradnja gromobranske i prenaponske zaštite","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese","Ugradnja gromobranske i prenaponske zaštite","Уградња громобранске и пренапонске заштите"]},{"id":"86","parentId":"1","name":"Merenje elektromagnetnih polja i zaštita od zračenja","aliases":["elektroszmog-meres-es-arnyekolas","Merenje elektromagnetnih polja i zaštita od zračenja","Мерење електромагнетних поља и заштита од зрачења"]},{"id":"87","parentId":"1","name":"Baštenska i bazenska rasveta, dekorativno osvetljenje staza i fasada","aliases":["kertvilagitas-es-diszvilagitas-szereles","Baštenska i bazenska rasveta, dekorativno osvetljenje staza i fasada","Баштенска и базенска расвета, декоративно осветљење стаза и фасада"]},{"id":"88","parentId":"1","name":"Industrijske elektroinstalacije, rasveta hala i kompenzacija reaktivne snage","aliases":["ipari-villanyszereles-es-csarnokvilagitas","Industrijske elektroinstalacije, rasveta hala i kompenzacija reaktivne snage","Индустријске електроинсталације, расвета хала и компензација реактивне снаге"]}],"rs-cyr":[{"id":"89","parentId":"1050","name":"Хитна санација пуцања цеви и лоцирање цурења уређајима","aliases":["sos-csotores-elharitas-es-csorepedes-kereses","Hitna sanacija pucanja cevi i lociranje curenja uređajima","Хитна санација пуцања цеви и лоцирање цурења уређајима"]},{"id":"90","parentId":"1050","name":"Одгушење одвода и преглед цеви камером","aliases":["dugulaselharitas-es-kameras-csovizsgalat","Odgušenje odvoda i pregled cevi kamerom","Одгушење одвода и преглед цеви камером"]},{"id":"91","parentId":"1050","name":"Водоводне инсталације и замена санитарија (славине, тоалетне шоље, каде)","aliases":["vizvezetek-szereles-es-szaniter-csere","Vodovodne instalacije i zamena sanitarija (slavine, WC šolje, kade)","Водоводне инсталације и замена санитарија (славине, тоалетне шоље, каде)"]},{"id":"92","parentId":"1050","name":"Поправка и одржавање гасних уређаја","aliases":["gazkeszulek-javitas-es-gazszerviz","Popravka i održavanje gasnih uređaja","Поправка и одржавање гасних уређаја"]},{"id":"93","parentId":"1050","name":"Пројектовање гасне мреже и прибављање одобрења","aliases":["gazhalozat-tervezes-es-meo-ugyintezes","Projektovanje gasne mreže i pribavljanje odobrenja","Пројектовање гасне мреже и прибављање одобрења"]},{"id":"94","parentId":"1050","name":"Уградња радијаторског и подног грејања и испирање система","aliases":["futes-szerele-es-padlofutes-tisztitas","Ugradnja radijatorskog i podnog grejanja i ispiranje sistema","Уградња радијаторског и подног грејања и испирање система"]},{"id":"95","parentId":"1050","name":"Системи грејања са топлотним пумпама и клима-уређајима","aliases":["hoszivattyu-es-megujulo-energia-rendszerek","Sistemi grejanja sa toplotnim pumpama i klima-uređajima","Системи грејања са топлотним пумпама и клима-уређајима"]},{"id":"96","parentId":"1050","name":"Уградња, уклањање каменца и замена бојлера (гасних и електричних)","aliases":["bojler-szereles-es-vizkotelenites","Ugradnja, uklanjanje kamenca i zamena bojlera (gasnih i električnih)","Уградња, уклањање каменца и замена бојлера (гасних и електричних)"]},{"id":"97","parentId":"1050","name":"Уградња омекшивача и система за пречишћавање воде за пиће","aliases":["vizlagyito-es-ivoviz-tisztito-telepites","Ugradnja omekšivača i sistema za prečišćavanje vode za piće","Уградња омекшивача и система за пречишћавање воде за пиће"]},{"id":"98","parentId":"1050","name":"Индустријске инсталације, даљинско грејање и цевоводи за пословне системе","aliases":["ipari-gepeszet-es-csorandszerek","Industrijske instalacije, daljinsko grejanje i cevovodi za poslovne sisteme","Индустријске инсталације, даљинско грејање и цевоводи за пословне системе"]},{"id":"103","parentId":"1050","name":"Улагање димњака, димњаци за кондензационе котлове и преглед камером","aliases":["kemenybeleles-kondenzacios-kemeny-szereles","Ulaganje dimnjaka, dimnjaci za kondenzacione kotlove i pregled kamerom","Улагање димњака, димњаци за кондензационе котлове и преглед камером"]},{"id":"104","parentId":"1050","name":"Одзрачивање, хидрауличко балансирање и зонска регулација подног и зидног грејања","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas","Odzračivanje, hidrauličko balansiranje i zonska regulacija podnog i zidnog grejanja","Одзрачивање, хидрауличко балансирање и зонска регулација подног и зидног грејања"]},{"id":"105","parentId":"1050","name":"Прикључење кућних апарата (машина за веш и судова)","aliases":["mosogep-es-mosogatogep-bekotes","Priključenje kućnih aparata (mašina za veš i sudova)","Прикључење кућних апарата (машина за веш и судова)"]},{"id":"10","parentId":"10","name":"Израда намештаја по мери","aliases":["egyedi-butor-keszites","Izrada nameštaja po meri","Израда намештаја по мери"]},{"id":"11","parentId":"10","name":"Кухињски и трпезаријски намештај","aliases":["konyhabutor-etkezo-egyedi-butorok","Kuhinjski i trpezarijski nameštaj","Кухињски и трпезаријски намештај"]},{"id":"12","parentId":"10","name":"Уградни плакари и гардеробери","aliases":["beepitett-szekrenyek-gardobok","Ugradni plakari i garderoberi","Уградни плакари и гардеробери"]},{"id":"13","parentId":"10","name":"Канцеларијски намештај","aliases":["irodabutorok","Kancelarijski nameštaj","Канцеларијски намештај"]},{"id":"14","parentId":"10","name":"Намештај за дневну и спаваћу собу","aliases":["nappali-es-haloszoba-butor","Nameštaj za dnevnu i spavaću sobu","Намештај за дневну и спаваћу собу"]},{"id":"15","parentId":"10","name":"Купатилски намештај","aliases":["furdoszoba-butor","Kupatilski nameštaj","Купатилски намештај"]},{"id":"16","parentId":"10","name":"Врата и прозори","aliases":["ajtok-ablakok","Vrata i prozori","Врата и прозори"]},{"id":"17","parentId":"10","name":"Степеништа и ограде","aliases":["lepcsok-es-korlatok","Stepeništa i ograde","Степеништа и ограде"]},{"id":"18","parentId":"10","name":"Постављање паркета и подних облога","aliases":["parkettazas-es-melegburkolas","Postavljanje parketa i podnih obloga","Постављање паркета и подних облога"]},{"id":"19","parentId":"10","name":"Терасе, надстрешнице и надстрешнице за аутомобиле","aliases":["terasz-autobeallo-es-eloteto","Terase, nadstrešnice i nadstrešnice za automobile","Терасе, надстрешнице и надстрешнице за аутомобиле"]},{"id":"20","parentId":"10","name":"Ограде и баштенски намештај","aliases":["kerites-es-kerti-butor","Ograde i baštenski nameštaj","Ограде и баштенски намештај"]},{"id":"21","parentId":"10","name":"Поправка намештаја","aliases":["butorjavitas","Popravka nameštaja","Поправка намештаја"]},{"id":"22","parentId":"10","name":"Монтажа намештаја","aliases":["butor-osszeszereles","Montaža nameštaja","Монтажа намештаја"]},{"id":"25","parentId":"831","name":"Израда нове кровне конструкције","aliases":["uj-tetoszerkezet-epitese","Izrada nove krovne konstrukcije","Израда нове кровне конструкције"]},{"id":"26","parentId":"831","name":"Обнова и замена крова","aliases":["tetofelujitas-es-csere","Obnova i zamena krova","Обнова и замена крова"]},{"id":"27","parentId":"831","name":"Надстрешнице за аутомобиле и гараже","aliases":["kocsibeallok-es-garazsok","Nadstrešnice za automobile i garaže","Надстрешнице за аутомобиле и гараже"]},{"id":"28","parentId":"831","name":"Перголе, терасе и надстрешнице","aliases":["pergolak-teraszok-es-elotetok","Pergole, terase i nadstrešnice","Перголе, терасе и надстрешнице"]},{"id":"29","parentId":"831","name":"Градња лаких конструкција и дрвених кућа","aliases":["konnyuszerkezetes-epites-es-fahazak","Gradnja lakih konstrukcija i drvenih kuća","Градња лаких конструкција и дрвених кућа"]},{"id":"30","parentId":"831","name":"Уређење и изолација поткровља","aliases":["tetoter-beepites-es-szigeteles","Uređenje i izolacija potkrovlja","Уређење и изолација поткровља"]},{"id":"5","parentId":"901","name":"Уградња, поправка и чишћење олука","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok","Ugradnja, popravka i čišćenje oluka","Уградња, поправка и чишћење олука"]},{"id":"6","parentId":"901","name":"Лимени кровови и фалцовани кровни покривачи","aliases":["fem-lemez-teto","Limeni krovovi i falcovani krovni pokrivači","Лимени кровови и фалцовани кровни покривачи"]},{"id":"7","parentId":"901","name":"Хитне интервенције и санација штете од олује","aliases":["hibaelharitas-vihrkarok-javitas","Hitne intervencije i sanacija štete od oluje","Хитне интервенције и санација штете од олује"]},{"id":"8","parentId":"901","name":"Уникатни лимарски радови и украси","aliases":["egyedi-badogos-munkak-diszek","Unikatni limarski radovi i ukrasi","Уникатни лимарски радови и украси"]},{"id":"9","parentId":"901","name":"Лимарски радови на димњацима и вентилационим каналима","aliases":["kemenyek-szellozok-badogos-munkak","Limarski radovi na dimnjacima i ventilacionim kanalima","Лимарски радови на димњацима и вентилационим каналима"]},{"id":"23","parentId":"901","name":"Уградња кровних прозора и опшивање","aliases":["tetoablak-beepites-es-szegelyezes","Ugradnja krovnih prozora i opšivanje","Уградња кровних прозора и опшивање"]},{"id":"24","parentId":"901","name":"Израда прозорских клупица и зидних капа","aliases":["ablakparkany-es-falfedes-keszitese","Izrada prozorskih klupica i zidnih kapa","Израда прозорских клупица и зидних капа"]},{"id":"31","parentId":"109","name":"Комплетно пројектовање станова и кућа","aliases":["teljes-koru-lakas-es-haztervezes","Kompletno projektovanje stanova i kuća","Комплетно пројектовање станова и кућа"]},{"id":"32","parentId":"109","name":"Пројектовање кухиња и купатила","aliases":["konyha-es-furdoszoba-tervezes","Projektovanje kuhinja i kupatila","Пројектовање кухиња и купатила"]},{"id":"33","parentId":"109","name":"3Д визуелизација и фотореалистични прикази","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek","3D vizualizacija i fotorealistični prikazi","3Д визуелизација и фотореалистични прикази"]},{"id":"34","parentId":"109","name":"Извођачка и инсталациона пројектна документација","aliases":["kiviteli-es-gepeszeti-tervdokumentacio","Izvođačka i instalaciona projektna dokumentacija","Извођачка и инсталациона пројектна документација"]},{"id":"35","parentId":"109","name":"Ауторски надзор и управљање пројектом","aliases":["tervezoi-muvezetes-es-projektmenedzsment","Autorski nadzor i upravljanje projektom","Ауторски надзор и управљање пројектом"]},{"id":"36","parentId":"109","name":"Избор материјала и спецификација","aliases":["anyagkivalasztas-es-konszignacio","Izbor materijala i specifikacija","Избор материјала и спецификација"]},{"id":"64","parentId":"905","name":"Темељне траке, плоче и конструкцијско бетонирање","aliases":["savalap-lemezalap-es-szerkezetbetonozas","Temeljne trake, ploče i konstrukcijsko betoniranje","Темељне траке, плоче и конструкцијско бетонирање"]},{"id":"65","parentId":"905","name":"Бетонирање дворишта, стаза и прилаза","aliases":["kerti-betonozas-jardak-es-kocsibeallok","Betoniranje dvorišta, staza i prilaza","Бетонирање дворишта, стаза и прилаза"]},{"id":"66","parentId":"905","name":"Видљиви бетон и декоративне бетонске облоге","aliases":["latszobeton-es-design-betonburkolatok","Vidljivi beton i dekorativne betonske obloge","Видљиви бетон и декоративне бетонске облоге"]},{"id":"67","parentId":"905","name":"Водонепропусни бетон и посебне технологије","aliases":["vizzaro-es-specialis-betontechnologiak","Vodonepropusni beton i posebne tehnologije","Водонепропусни бетон и посебне технологије"]},{"id":"68","parentId":"905","name":"Бушење и сечење бетона дијамантском технологијом","aliases":["betonfuras-betonvagas-es-gyemanttechnologia","Bušenje i sečenje betona dijamantskom tehnologijom","Бушење и сечење бетона дијамантском технологијом"]},{"id":"69","parentId":"905","name":"Санација бетонских конструкција, инјектирање и торкретирање","aliases":["betonszerkezet-javitas-injektalas-es-torkret","Sanacija betonskih konstrukcija, injektiranje i torkretiranje","Санација бетонских конструкција, инјектирање и торкретирање"]},{"id":"70","parentId":"905","name":"Производња транспортног бетона и бетонаре","aliases":["transzportbeton-gyartas-es-betonuzemek","Proizvodnja transportnog betona i betonare","Производња транспортног бетона и бетонаре"]},{"id":"71","parentId":"905","name":"Превоз миксером (готови и земљовлажни бетон)","aliases":["betonmixeres-szallitas","Prevoz mikserom (gotovi i zemljovlažni beton)","Превоз миксером (готови и земљовлажни бетон)"]},{"id":"72","parentId":"905","name":"Пумпање бетона и услуге пумпе за бетон","aliases":["betonpumpalas-es-pumi-szolgaltatas","Pumpanje betona i usluge pumpe za beton","Пумпање бетона и услуге пумпе за бетон"]},{"id":"73","parentId":"905","name":"Оплата, скеле и изнајмљивање оплатних система","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles","Oplata, skele i iznajmljivanje oplatnih sistema","Оплата, скеле и изнајмљивање оплатних система"]},{"id":"74","parentId":"905","name":"Обрада арматуре, савијање челика и израда арматурних склопова","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas","Obrada armature, savijanje čelika i izrada armaturnih sklopova","Обрада арматуре, савијање челика и израда арматурних склопова"]},{"id":"75","parentId":"905","name":"Префабриковани бетонски елементи и транспортери","aliases":["eloregyartott-betonelemek-es-transzporterek","Prefabrikovani betonski elementi i transporteri","Префабриковани бетонски елементи и транспортери"]},{"id":"37","parentId":"906","name":"Керамичарске облоге у купатилима и мокрим просторијама","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas","Keramičarske obloge u kupatilima i mokrim prostorijama","Керамичарске облоге у купатилима и мокрим просторијама"]},{"id":"38","parentId":"906","name":"Керамичарске облоге тераса и спољашњих површина","aliases":["terasz-es-kulteri-hidegburkolas","Keramičarske obloge terasa i spoljašnjih površina","Керамичарске облоге тераса и спољашњих површина"]},{"id":"39","parentId":"906","name":"Постављање плоча великог формата","aliases":["nagymeregu-lapok-burkolasa","Postavljanje ploča velikog formata","Постављање плоча великог формата"]},{"id":"40","parentId":"906","name":"Постављање ламината, винила и ЛВТ подова","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt","Postavljanje laminata, vinila i LVT podova","Постављање ламината, винила и ЛВТ подова"]},{"id":"41","parentId":"906","name":"Постављање и обнова класичног паркета","aliases":["hagyomanyos-parketta-lerakas-es-felujitas","Postavljanje i obnova klasičnog parketa","Постављање и обнова класичног паркета"]},{"id":"42","parentId":"906","name":"Нивелисање подлоге и припрема површине","aliases":["aljzatkiegyenlites-es-felulet-elokeszites","Nivelisanje podloge i priprema površine","Нивелисање подлоге и припрема површине"]},{"id":"55","parentId":"906","name":"Поплочавање и облагање спољашњих површина","aliases":["terkovezes-es-kulteri-burkolas","Popločavanje i oblaganje spoljašnjih površina","Поплочавање и облагање спољашњих површина"]},{"id":"43","parentId":"3","name":"Унутрашње кречење и освежавање зидова","aliases":["belso-falfestes-es-tisztasagi-festes","Unutrašnje krečenje i osvežavanje zidova","Унутрашње кречење и освежавање зидова"]},{"id":"44","parentId":"3","name":"Глетовање и поправка зидова","aliases":["gletteles-es-faljavitas","Gletovanje i popravka zidova","Глетовање и поправка зидова"]},{"id":"45","parentId":"3","name":"Постављање тапета (папирних, винилних и фото-тапета)","aliases":["tapetazas-papir-vinyl-es-posztertapeta","Postavljanje tapeta (papirnih, vinilnih i foto-tapeta)","Постављање тапета (папирних, винилних и фото-тапета)"]},{"id":"46","parentId":"3","name":"Фарбање врата, прозора, радијатора и ограда","aliases":["mazolas-ajto-ablak-radiator-es-kerites","Farbanje vrata, prozora, radijatora i ograda","Фарбање врата, прозора, радијатора и ограда"]},{"id":"47","parentId":"3","name":"Декоративно бојење и штукатура","aliases":["diszitofestes-es-stukkozas","Dekorativno bojenje i štukatura","Декоративно бојење и штукатура"]},{"id":"48","parentId":"3","name":"Фарбање фасада и спољашњих зидова","aliases":["homlokzatfestes-es-kulteri-falak","Farbanje fasada i spoljašnjih zidova","Фарбање фасада и спољашњих зидова"]},{"id":"49","parentId":"20","name":"Израда преградних зидова и преграда","aliases":["valaszfal-epites-es-terelvalasztas","Izrada pregradnih zidova i pregrada","Израда преградних зидова и преграда"]},{"id":"50","parentId":"20","name":"Израда спуштених плафона","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes","Izrada spuštenih plafona","Израда спуштених плафона"]},{"id":"51","parentId":"20","name":"Уређење поткровља и облагање","aliases":["tetoter-beepites-es-burkolas","Uređenje potkrovlja i oblaganje","Уређење поткровља и облагање"]},{"id":"52","parentId":"20","name":"Израда канала за скривену расвету и ЛЕД плафонских ниша","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek","Izrada kanala za skrivenu rasvetu i LED plafonskih niša","Израда канала за скривену расвету и ЛЕД плафонских ниша"]},{"id":"53","parentId":"20","name":"Маскирање цеви и инсталационих вертикала","aliases":["csodobozolas-es-strang-burkolas","Maskiranje cevi i instalacionih vertikala","Маскирање цеви и инсталационих вертикала"]},{"id":"54","parentId":"20","name":"Сува облога зидова гипс-картоном (лепљење плоча)","aliases":["gipszkarton-szarazvakolas-fali-ragasztas","Suva obloga zidova gips-kartonom (lepljenje ploča)","Сува облога зидова гипс-картоном (лепљење плоча)"]},{"id":"99","parentId":"936","name":"Уградња и пуштање у рад кућних сплит и мулти-сплит клима","aliases":["lakossagi-klima-telepites-es-beuzemeles","Ugradnja i puštanje u rad kućnih split i multi-split klima","Уградња и пуштање у рад кућних сплит и мулти-сплит клима"]},{"id":"100","parentId":"936","name":"Чишћење, одржавање и дезинфекција клима-уређаја","aliases":["klimatisztitas-karbantartas-es-fertotlenites","Čišćenje, održavanje i dezinfekcija klima-uređaja","Чишћење, одржавање и дезинфекција клима-уређаја"]},{"id":"101","parentId":"936","name":"Поправка клима-уређаја, дијагностика и допуна расхладног средства","aliases":["klimajavitas-es-hutoanyag-toltes","Popravka klima-uređaja, dijagnostika i dopuna rashladnog sredstva","Поправка клима-уређаја, дијагностика и допуна расхладног средства"]},{"id":"102","parentId":"936","name":"Индустријска климатизација, вентилација и ВРВ/ВРФ системи","aliases":["ipari-legtechnika-es-szellozorendszerek","Industrijska klimatizacija, ventilacija i VRV/VRF sistemi","Индустријска климатизација, вентилација и ВРВ/ВРФ системи"]},{"id":"56","parentId":"4","name":"Зидање и израда преградних зидова","aliases":["falazas-es-valaszfal-epites","Zidanje i izrada pregradnih zidova","Зидање и израда преградних зидова"]},{"id":"57","parentId":"4","name":"Малтерисање и изравнавање зидова (ручно и машински)","aliases":["vakolas-es-falelsimitas","Malterisanje i izravnavanje zidova (ručno i mašinski)","Малтерисање и изравнавање зидова (ручно и машински)"]},{"id":"58","parentId":"4","name":"Бетонирање, израда подлоге и естриха","aliases":["betonozas-aljzatkeszites-es-esztrich","Betoniranje, izrada podloge i estriha","Бетонирање, израда подлоге и естриха"]},{"id":"59","parentId":"4","name":"Израда ограда и сокла","aliases":["keritesepites-es-labazati-munkak","Izrada ograda i sokla","Израда ограда и сокла"]},{"id":"60","parentId":"4","name":"Мањи зидарски радови и рушење","aliases":["kisebb-komuves-javitasok-es-bontas","Manji zidarski radovi i rušenje","Мањи зидарски радови и рушење"]},{"id":"61","parentId":"1049","name":"Епоксидни подови за гараже и радионице","aliases":["garazs-es-muhely-mugyantazas","Epoksidni podovi za garaže i radionice","Епоксидни подови за гараже и радионице"]},{"id":"62","parentId":"1049","name":"Декоративни ливени смоласти подови за домаћинства","aliases":["design-es-lakossagi-ontott-mugyantapadlo","Dekorativni liveni smolasti podovi za domaćinstva","Декоративни ливени смоласти подови за домаћинства"]},{"id":"63","parentId":"1049","name":"Хемијски отпорни и ЕСД антистатички подови од смоле","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo","Hemijski otporni i ESD antistatički podovi od smole","Хемијски отпорни и ЕСД антистатички подови од смоле"]},{"id":"1","parentId":"895","name":"Замена и уградња алуминијумских прозора и врата","aliases":["aluminium-ablakok-ajtok-beepitese-csereje-szervizelese","Zamena i ugradnja aluminijumskih prozora i vrata","Замена и уградња алуминијумских прозора и врата"]},{"id":"2","parentId":"895","name":"Замена и уградња прозора","aliases":["ablak-csere-beepites","Zamena i ugradnja prozora","Замена и уградња прозора"]},{"id":"76","parentId":"1","name":"Комплетна обнова електричне инсталације и груба монтажа","aliases":["lakas-villanyszereles-es-vezetekcsere","Kompletna obnova električne instalacije i gruba montaža","Комплетна обнова електричне инсталације и груба монтажа"]},{"id":"77","parentId":"1","name":"Хитне интервенције, брзи сервис и проналажење кратког споја","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas","Hitne intervencije, brzi servis i pronalaženje kratkog spoja","Хитне интервенције, брзи сервис и проналажење кратког споја"]},{"id":"78","parentId":"1","name":"Уградња прекидача, утичница и прикључење уређаја (шпорет, расвета)","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak","Ugradnja prekidača, utičnica i priključenje uređaja (šporet, rasveta)","Уградња прекидача, утичница и прикључење уређаја (шпорет, расвета)"]},{"id":"79","parentId":"1","name":"Овлашћени електричар и повећање прикључне снаге","aliases":["regisztralt-villanyszerelo-amperbovites","Ovlašćeni električar i povećanje priključne snage","Овлашћени електричар и повећање прикључне снаге"]},{"id":"80","parentId":"1","name":"Паметне куће и аутоматизација","aliases":["okosotthon-rendszerek-es-automatizalas","Pametne kuće i automatizacija","Паметне куће и аутоматизација"]},{"id":"81","parentId":"1","name":"Слаботручне инсталације, камере и интерфони","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok","Slabostrujne instalacije, kamere i interfoni","Слаботручне инсталације, камере и интерфони"]},{"id":"82","parentId":"1","name":"Уградња и одржавање соларних система","aliases":["napelem-rendszer-telepites","Ugradnja i održavanje solarnih sistema","Уградња и одржавање соларних система"]},{"id":"83","parentId":"1","name":"Уградња пуњача за електрична возила","aliases":["elektromos-auto-tolto-telepites","Ugradnja punjača za električna vozila","Уградња пуњача за електрична возила"]},{"id":"84","parentId":"1","name":"Испитивање електричне безбедности, усклађености и заштите од пожара","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat","Ispitivanje električne bezbednosti, usklađenosti i zaštite od požara","Испитивање електричне безбедности, усклађености и заштите од пожара"]},{"id":"85","parentId":"1","name":"Уградња громобранске и пренапонске заштите","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese","Ugradnja gromobranske i prenaponske zaštite","Уградња громобранске и пренапонске заштите"]},{"id":"86","parentId":"1","name":"Мерење електромагнетних поља и заштита од зрачења","aliases":["elektroszmog-meres-es-arnyekolas","Merenje elektromagnetnih polja i zaštita od zračenja","Мерење електромагнетних поља и заштита од зрачења"]},{"id":"87","parentId":"1","name":"Баштенска и базенска расвета, декоративно осветљење стаза и фасада","aliases":["kertvilagitas-es-diszvilagitas-szereles","Baštenska i bazenska rasveta, dekorativno osvetljenje staza i fasada","Баштенска и базенска расвета, декоративно осветљење стаза и фасада"]},{"id":"88","parentId":"1","name":"Индустријске електроинсталације, расвета хала и компензација реактивне снаге","aliases":["ipari-villanyszereles-es-csarnokvilagitas","Industrijske elektroinstalacije, rasveta hala i kompenzacija reaktivne snage","Индустријске електроинсталације, расвета хала и компензација реактивне снаге"]}],"nl":[{"id":"10","parentId":"10","name":"Meubels op maat maken","aliases":["egyedi-butor-keszites"]},{"id":"11","parentId":"10","name":"Keuken- en eetkamermeubels","aliases":["konyhabutor-etkezo-egyedi-butorok"]},{"id":"12","parentId":"10","name":"Inbouwkasten en garderobekasten","aliases":["beepitett-szekrenyek-gardobok"]},{"id":"13","parentId":"10","name":"Kantoormeubels op maat","aliases":["irodabutorok"]},{"id":"14","parentId":"10","name":"Meubels voor woon- en slaapkamer","aliases":["nappali-es-haloszoba-butor"]},{"id":"15","parentId":"10","name":"Badkamermeubels op maat","aliases":["furdoszoba-butor"]},{"id":"16","parentId":"10","name":"Houten deuren en ramen","aliases":["ajtok-ablakok"]},{"id":"17","parentId":"10","name":"Trappen en leuningen","aliases":["lepcsok-es-korlatok"]},{"id":"18","parentId":"10","name":"Parket en andere vloerbedekking leggen","aliases":["parkettazas-es-melegburkolas"]},{"id":"19","parentId":"10","name":"Terrassen, carports en luifels","aliases":["terasz-autobeallo-es-eloteto"]},{"id":"20","parentId":"10","name":"Houten schuttingen en tuinmeubels","aliases":["kerites-es-kerti-butor"]},{"id":"21","parentId":"10","name":"Meubels repareren","aliases":["butorjavitas"]},{"id":"22","parentId":"10","name":"Meubels monteren","aliases":["butor-osszeszereles"]},{"id":"25","parentId":"831","name":"Nieuwe dakconstructie bouwen","aliases":["uj-tetoszerkezet-epitese"]},{"id":"26","parentId":"831","name":"Dakrenovatie en dakconstructie vervangen","aliases":["tetofelujitas-es-csere"]},{"id":"27","parentId":"831","name":"Carports en houten garages","aliases":["kocsibeallok-es-garazsok"]},{"id":"28","parentId":"831","name":"Pergola's, terrassen en luifels","aliases":["pergolak-teraszok-es-elotetok"]},{"id":"29","parentId":"831","name":"Houtskeletbouw en houten huizen","aliases":["konnyuszerkezetes-epites-es-fahazak"]},{"id":"30","parentId":"831","name":"Zolder verbouwen en isoleren","aliases":["tetoter-beepites-es-szigeteles"]},{"id":"5","parentId":"901","name":"Dakgoten monteren, repareren en reinigen","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok"]},{"id":"6","parentId":"901","name":"Metalen dakbedekking en felsdaken","aliases":["fem-lemez-teto"]},{"id":"7","parentId":"901","name":"Spoedreparaties en stormschade aan het dak","aliases":["hibaelharitas-vihrkarok-javitas"]},{"id":"8","parentId":"901","name":"Maatwerk zinkwerk en metalen dakornamenten","aliases":["egyedi-badogos-munkak-diszek"]},{"id":"9","parentId":"901","name":"Lood- en zinkwerk rond schoorstenen en ventilatie","aliases":["kemenyek-szellozok-badogos-munkak"]},{"id":"23","parentId":"901","name":"Dakramen plaatsen en aansluiten","aliases":["tetoablak-beepites-es-szegelyezes"]},{"id":"24","parentId":"901","name":"Metalen vensterbanken en muurafdekkingen","aliases":["ablakparkany-es-falfedes-keszitese"]},{"id":"31","parentId":"109","name":"Volledig interieurontwerp voor woning en huis","aliases":["teljes-koru-lakas-es-haztervezes"]},{"id":"32","parentId":"109","name":"Keuken- en badkamerontwerp","aliases":["konyha-es-furdoszoba-tervezes"]},{"id":"33","parentId":"109","name":"3D-interieurvisualisatie en realistische impressies","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek"]},{"id":"34","parentId":"109","name":"Uitvoerings- en installatietekeningen","aliases":["kiviteli-es-gepeszeti-tervdokumentacio"]},{"id":"35","parentId":"109","name":"Ontwerpbegeleiding en projectmanagement","aliases":["tervezoi-muvezetes-es-projektmenedzsment"]},{"id":"36","parentId":"109","name":"Materialen kiezen en een productspecificatie opstellen","aliases":["anyagkivalasztas-es-konszignacio"]},{"id":"64","parentId":"905","name":"Stribfundering, plaatfundering en constructiebeton","aliases":["savalap-lemezalap-es-szerkezetbetonozas"]},{"id":"65","parentId":"905","name":"Tuinbeton, trottoirs en opritten","aliases":["kerti-betonozas-jardak-es-kocsibeallok"]},{"id":"66","parentId":"905","name":"Zichtbeton en designbetonbekledingen","aliases":["latszobeton-es-design-betonburkolatok"]},{"id":"67","parentId":"905","name":"Waterdicht beton en speciale betontechnieken","aliases":["vizzaro-es-specialis-betontechnologiak"]},{"id":"68","parentId":"905","name":"Betonboren, betonzagen en diamanttechniek","aliases":["betonfuras-betonvagas-es-gyemanttechnologia"]},{"id":"69","parentId":"905","name":"Betonconstructies repareren, injecteren en spuitbeton","aliases":["betonszerkezet-javitas-injektalas-es-torkret"]},{"id":"70","parentId":"905","name":"Transparant beton en betoncentrales","aliases":["transzportbeton-gyartas-es-betonuzemek"]},{"id":"71","parentId":"905","name":"Betonmixervervoer","aliases":["betonmixeres-szallitas"]},{"id":"72","parentId":"905","name":"Betonpompen en pumi","aliases":["betonpumpalas-es-pumi-szolgaltatas"]},{"id":"73","parentId":"905","name":"Bekisting, steigers en bekistingssystemen","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles"]},{"id":"74","parentId":"905","name":"Betonstaalbewerking en wapening","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas"]},{"id":"75","parentId":"905","name":"Voorgefabriceerde betonelementen en transporters","aliases":["eloregyartott-betonelemek-es-transzporterek"]},{"id":"37","parentId":"906","name":"Tegelwerk in badkamers en natte ruimtes","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas"]},{"id":"38","parentId":"906","name":"Tegelwerk voor terrassen en buitenruimtes","aliases":["terasz-es-kulteri-hidegburkolas"]},{"id":"39","parentId":"906","name":"Grootformaat tegels plaatsen","aliases":["nagymeregu-lapok-burkolasa"]},{"id":"40","parentId":"906","name":"Laminaat-, vinyl- en LVT-vloeren leggen","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt"]},{"id":"41","parentId":"906","name":"Parket leggen en renoveren","aliases":["hagyomanyos-parketta-lerakas-es-felujitas"]},{"id":"42","parentId":"906","name":"Vloer egaliseren en ondergrond voorbereiden","aliases":["aljzatkiegyenlites-es-felulet-elokeszites"]},{"id":"55","parentId":"906","name":"Bestrating en buitenverharding","aliases":["terkovezes-es-kulteri-burkolas"]},{"id":"106","parentId":"908","name":"Nieuwe tegelkachel ontwerpen en bouwen","aliases":["uj-cserepkalyha-tervezese-es-epitese"]},{"id":"107","parentId":"908","name":"Tegelkachel opnieuw opbouwen, repareren en reinigen","aliases":["cserepkalyha-atrakas-javitas-es-tisztitas"]},{"id":"108","parentId":"908","name":"Inbouw van haarden en maatwerk haarden","aliases":["kandallo-beepites-es-egyedi-lanyvanykandallok"]},{"id":"109","parentId":"908","name":"Tuinkeukens, ovens en barbecues bouwen","aliases":["kerti-konyhak-kemencek-es-grillezok-epitese"]},{"id":"43","parentId":"3","name":"Binnenmuren schilderen en witten","aliases":["belso-falfestes-es-tisztasagi-festes"]},{"id":"44","parentId":"3","name":"Muren plamuren en herstellen","aliases":["gletteles-es-faljavitas"]},{"id":"45","parentId":"3","name":"Behangen met papier-, vinyl- en fotobehang","aliases":["tapetazas-papir-vinyl-es-posztertapeta"]},{"id":"46","parentId":"3","name":"Hout en metaal schilderen","aliases":["mazolas-ajto-ablak-radiator-es-kerites"]},{"id":"47","parentId":"3","name":"Decoratief schilderwerk en sierlijsten","aliases":["diszitofestes-es-stukkozas"]},{"id":"48","parentId":"3","name":"Gevels en buitenmuren schilderen","aliases":["homlokzatfestes-es-kulteri-falak"]},{"id":"49","parentId":"20","name":"Gipsplaten scheidingswanden plaatsen","aliases":["valaszfal-epites-es-terelvalasztas"]},{"id":"50","parentId":"20","name":"Verlaagd plafond van gipsplaten","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes"]},{"id":"51","parentId":"20","name":"Zolder afwerken met gipsplaten","aliases":["tetoter-beepites-es-burkolas"]},{"id":"52","parentId":"20","name":"Koof en led-sots voor indirecte verlichting","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek"]},{"id":"53","parentId":"20","name":"Leidingen en standleidingen wegwerken met gipsplaten","aliases":["csodobozolas-es-strang-burkolas"]},{"id":"54","parentId":"20","name":"Gipsplaten rechtstreeks op de muur lijmen","aliases":["gipszkarton-szarazvakolas-fali-ragasztas"]},{"id":"99","parentId":"936","name":"Split- en multi-split airco installeren","aliases":["lakossagi-klima-telepites-es-beuzemeles"]},{"id":"100","parentId":"936","name":"Airco reinigen, onderhouden en antibacterieel ontsmetten","aliases":["klimatisztitas-karbantartas-es-fertotlenites"]},{"id":"101","parentId":"936","name":"Airco repareren, foutcodes uitlezen en bijvullen","aliases":["klimajavitas-es-hutoanyag-toltes"]},{"id":"102","parentId":"936","name":"Industriële ventilatie, luchtkanalen en VRV/VRF-installaties","aliases":["ipari-legtechnika-es-szellozorendszerek"]},{"id":"56","parentId":"4","name":"Metselwerk en scheidingswanden","aliases":["falazas-es-valaszfal-epites"]},{"id":"57","parentId":"4","name":"Muren handmatig of machinaal laten stukadoren","aliases":["vakolas-es-falelsimitas"]},{"id":"58","parentId":"4","name":"Betonwerk, dekvloeren en ondervloeren","aliases":["betonozas-aljzatkeszites-es-esztrich"]},{"id":"59","parentId":"4","name":"Metselwerk voor schuttingen en tuinmuren","aliases":["keritesepites-es-labazati-munkak"]},{"id":"60","parentId":"4","name":"Klein metselwerk, reparaties en sloopwerk","aliases":["kisebb-komuves-javitasok-es-bontas"]},{"id":"111","parentId":"895","name":"Inbouw en vervanging van kunststof ramen en deuren","aliases":["muanyag-ablak-es-ajto-beepites-csere"]},{"id":"112","parentId":"895","name":"Houten en premium aluminium kozijnen","aliases":["fa-es-aluminium-nyilaszaro-szereles"]},{"id":"113","parentId":"895","name":"Rolluiken plaatsen, repareren en motoriseren","aliases":["redony-szereles-javitas-es-motorizalas"]},{"id":"114","parentId":"895","name":"Buitenzonwering met jaloezieën en luiken","aliases":["zsaluzia-zsalugater-es-kulteri-arnyekolok"]},{"id":"115","parentId":"895","name":"Horren plaatsen en repareren","aliases":["szunyoghalo-beepites-es-javitas"]},{"id":"116","parentId":"895","name":"Binnenzonwering","aliases":["belteri-arnyekolas-roletta-reluxa-szalagfuggony"]},{"id":"117","parentId":"895","name":"Zonwering voor terras en pergola's","aliases":["napellenzok-pergolak-es-teraszarnyekolas"]},{"id":"118","parentId":"895","name":"Afbouw, isolatie en sloten vervangen bij ramen en deuren","aliases":["nyilaszaro-javitas-szigeteles-es-ablakbeallitas"]},{"id":"119","parentId":"895","name":"Garagedeuren montage, automatisering en service","aliases":["garazskapu-szereles-automatizalas-es-szerviz"]},{"id":"61","parentId":"1049","name":"Epoxyvloer in garage of werkplaats","aliases":["garazs-es-muhely-mugyantazas"]},{"id":"62","parentId":"1049","name":"Gietvloer voor woningen","aliases":["design-es-lakossagi-ontott-mugyantapadlo"]},{"id":"63","parentId":"1049","name":"Chemisch bestendige en ESD-vloeren","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo"]},{"id":"120","parentId":"960","name":"Spoedbeglazing en thermische glasvervanging","aliases":["sos-ablakuvegezes-es-thermo-uvegcsere"]},{"id":"121","parentId":"960","name":"Kirakat- en portaalglas vervangen","aliases":["kirakatuvegezes-es-portaluveg-csere"]},{"id":"122","parentId":"960","name":"Maatwerk spiegels en spiegelmontage","aliases":["egyedi-tukor-keszites-es-szereles"]},{"id":"123","parentId":"960","name":"Maatwerk glazen douchecabines en glazen wanden","aliases":["egyedi-uveg-zuhanykabinok-es-uvegfalak"]},{"id":"124","parentId":"960","name":"Glazen balustrades, luifels en beloopbaar glas","aliases":["uvegkorlatok-es-uveg-elotetok"]},{"id":"125","parentId":"960","name":"Maatwerk glasbewerking voor keuken en meubelglas","aliases":["egyedi-uvegmegmunkalas-es-konyhai-uveghatfal"]},{"id":"76","parentId":"1","name":"Complete vernieuwing van elektrische installaties","aliases":["lakas-villanyszereles-es-vezetekcsere"]},{"id":"77","parentId":"1","name":"Storingsdiagnose, snelle service en kortsluitingsopsporing","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas"]},{"id":"78","parentId":"1","name":"Aansluiten van schakelmateriaal en apparaten","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak"]},{"id":"79","parentId":"1","name":"Erkend elektricien en verzwaring van de aansluiting","aliases":["regisztralt-villanyszerelo-amperbovites"]},{"id":"80","parentId":"1","name":"Smart home-systemen en automatisering","aliases":["okosotthon-rendszerek-es-automatizalas"]},{"id":"81","parentId":"1","name":"Laagspanningsnetwerken, camera’s en intercoms","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok"]},{"id":"82","parentId":"1","name":"Zonnepanelen plaatsen en onderhouden","aliases":["napelem-rendszer-telepites"]},{"id":"83","parentId":"1","name":"Elektromosautó-töltő telepítés","aliases":["elektromos-auto-tolto-telepites"]},{"id":"84","parentId":"1","name":"Elektrische veiligheidskeuring","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat"]},{"id":"85","parentId":"1","name":"Bliksembeveiliging en overspanningsbeveiliging","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese"]},{"id":"86","parentId":"1","name":"Elektrosmogmeting en afscherming","aliases":["elektroszmog-meres-es-arnyekolas"]},{"id":"87","parentId":"1","name":"Tuindecoratieverlichting en gevelverlichting","aliases":["kertvilagitas-es-diszvilagitas-szereles"]},{"id":"88","parentId":"1","name":"Industriële elektrotechniek, halverlichting en arbeidsfactorcorrectie","aliases":["ipari-villanyszereles-es-csarnokvilagitas"]},{"id":"89","parentId":"1050","name":"Spoedreparatie leidingbreuk en lekdetectie","aliases":["sos-csotores-elharitas-es-csorepedes-kereses"]},{"id":"90","parentId":"1050","name":"Ontstoppen en camerainspectie van leidingen","aliases":["dugulaselharitas-es-kameras-csovizsgalat"]},{"id":"91","parentId":"1050","name":"Loodgieterswerk en vervanging van sanitair","aliases":["vizvezetek-szereles-es-szaniter-csere"]},{"id":"92","parentId":"1050","name":"Reparatie en onderhoud van gasapparaten","aliases":["gazkeszulek-javitas-es-gazszerviz"]},{"id":"93","parentId":"1050","name":"Ontwerp, vergunning en MEO van gasnetten","aliases":["gazhalozat-tervezes-es-meo-ugyintezes"]},{"id":"94","parentId":"1050","name":"Radiator- en vloerverwarming, systeemreiniging","aliases":["futes-szerele-es-padlofutes-tisztitas"]},{"id":"95","parentId":"1050","name":"Warmtepomp- en klimaatsystemen","aliases":["hoszivattyu-es-megujulo-energia-rendszerek"]},{"id":"96","parentId":"1050","name":"Boiler installatie, ontkalking en vervanging","aliases":["bojler-szereles-es-vizkotelenites"]},{"id":"97","parentId":"1050","name":"Waterontharders en drinkwaterfilters installeren","aliases":["vizlagyito-es-ivoviz-tisztito-telepites"]},{"id":"98","parentId":"1050","name":"Industriële installatietechniek en leidingwerk","aliases":["ipari-gepeszet-es-csorandszerek"]},{"id":"103","parentId":"1050","name":"Kanaalvoeringen, rookgasafvoer en camera-inspectie","aliases":["kemenybeleles-kondenzacios-kemeny-szereles"]},{"id":"104","parentId":"1050","name":"Ontluchten, waterzijdig inregelen en zonebesturing","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas"]},{"id":"105","parentId":"1050","name":"Aansluiten van huishoudelijke apparaten","aliases":["mosogep-es-mosogatogep-bekotes"]},{"id":"110","parentId":"1050","name":"Plaatsen en inbedrijfstellen van pelletkachels en luchtverwarmingskachels","aliases":["pellet-kalyha-es-kandallo-bekotes-futesgapesz"]},{"id":"148","parentId":"10","name":"Maatwerkmeubels","aliases":["butorok-meretre"]},{"id":"149","parentId":"10","name":"Keukenmeubilair","aliases":["konyhabutor"]},{"id":"150","parentId":"10","name":"Ingebouwde kasten","aliases":["beepitett-szekrenyek"]},{"id":"151","parentId":"10","name":"Garderobekasten","aliases":["gardrob"]},{"id":"152","parentId":"10","name":"Kantoormeubilair","aliases":["irodabutor"]},{"id":"153","parentId":"10","name":"nappali és sanyaszoba","aliases":["nappali-es-sanyaszoba"]},{"id":"154","parentId":"10","name":"Badkamermeubilair","aliases":["furdoszobabutor"]},{"id":"155","parentId":"10","name":"Maatwerk houten deuren en ramen","aliases":["egyedi-fa-ajtok-ablakok"]},{"id":"156","parentId":"10","name":"Parket en laminaatvloer","aliases":["parketta-es-laminalt-padlo"]},{"id":"157","parentId":"10","name":"terras / afdak","aliases":["terasz-eloteto"]},{"id":"158","parentId":"10","name":"tuinmeubilair","aliases":["kerti-butor"]},{"id":"159","parentId":"10","name":"meubelmontage","aliases":["butorszereles"]},{"id":"160","parentId":"831","name":"nieuw dakframe","aliases":["uj-tetoszerkezet"]},{"id":"161","parentId":"831","name":"dakrenovatie","aliases":["tetofelujitas"]},{"id":"162","parentId":"831","name":"garage / carports","aliases":["garazs-kocsibeallok"]},{"id":"163","parentId":"831","name":"pergola's","aliases":["pergolak"]},{"id":"164","parentId":"831","name":"zolderinrichting / isolatie","aliases":["tetoter-beepites-szigeteles"]},{"id":"165","parentId":"901","name":"dakgoot montage/reiniging","aliases":["ereszcsatorna-szereles-tisztitas"]},{"id":"166","parentId":"901","name":"metalen dakbedekking","aliases":["fem-tetofedes"]},{"id":"167","parentId":"901","name":"staande naad zinken dak","aliases":["korcolt-badogteto"]},{"id":"168","parentId":"901","name":"lekreparatie","aliases":["beazas-javitas"]},{"id":"169","parentId":"901","name":"schoorsteenbekleding in plaatwerk","aliases":["kemeny-badogozas"]},{"id":"170","parentId":"901","name":"dakraam","aliases":["tetoablak"]},{"id":"171","parentId":"901","name":"vensterbanken buiten","aliases":["parkanyok"]},{"id":"172","parentId":"4","name":"metselwerk","aliases":["falazas"]},{"id":"173","parentId":"4","name":"scheidingswanden","aliases":["valaszfalak"]},{"id":"174","parentId":"4","name":"stucwerk","aliases":["vakolas"]},{"id":"175","parentId":"4","name":"wandegalisatie","aliases":["falak-simitasa"]},{"id":"176","parentId":"4","name":"betonstorten","aliases":["betonozas"]},{"id":"177","parentId":"4","name":"ondervloerbeton","aliases":["aljzatbeton"]},{"id":"178","parentId":"4","name":"jastrych wylewka","aliases":["jastrych-wylewka"]},{"id":"179","parentId":"4","name":"omheiningsbouw","aliases":["keritesepites"]},{"id":"180","parentId":"4","name":"plintreparatie","aliases":["labazat-javitas"]},{"id":"181","parentId":"4","name":"sloopwerk","aliases":["bontas"]},{"id":"182","parentId":"15","name":"periodiek onderhoud","aliases":["idoszakos-szerviz"]},{"id":"183","parentId":"15","name":"motor- en transmissiereparatie","aliases":["motor-valto-javitas"]},{"id":"184","parentId":"15","name":"rem- en onderstelreparatie","aliases":["fek-futomu-szereles"]},{"id":"185","parentId":"15","name":"diagnose en foutcodelezen","aliases":["diagnosztika-hibakod-olvasas"]},{"id":"186","parentId":"15","name":"APK-voorbereiding","aliases":["muszaki-vizsgara-felkeszites"]},{"id":"126","parentId":"934","name":"Compleet tuinontwerp (3D) en stijladvies","aliases":["komplett-kerttervezes-es-3d-latvanytervezes"]},{"id":"128","parentId":"934","name":"Aanleg van tuinvijvers, beekjes en bio-zwemvijvers","aliases":["kerti-tavak-es-bio-furdotavak-epitese"]},{"id":"131","parentId":"935","name":"Graszoden leggen, inzaaien en aanleg van mollengaas","aliases":["gyepszonyegezes-fuvesites-es-vakondhalo"]},{"id":"132","parentId":"935","name":"Schoonmaken van verwaarloosde percelen, struikgewas verwijderen en groenafval afvoeren","aliases":["elhanyagolt-telkek-tisztitasa-es-bozotirtas"]},{"id":"133","parentId":"935","name":"Regulier en incidenteel tuinonderhoud (gras- en heggenmaaien)","aliases":["rendszeres-kertgondozas-funyiras-sovenynyiras"]},{"id":"134","parentId":"935","name":"Gazonbeluchting, voeding en onkruidbestrijding","aliases":["gyepszelloztetes-tapanyag-utanpotlas-es-gyomirtas"]},{"id":"135","parentId":"935","name":"Gevaarlijke boomkap, snoeien en klimtechnische boomverzorging","aliases":["veszelyes-fakivagas-alpintechnika"]},{"id":"136","parentId":"935","name":"Beplanting, fruitbomen snoeien en sproeien","aliases":["novenytelepites-gyumolcsfa-metszes-es-permetezes"]},{"id":"137","parentId":"944","name":"Ontwerp en complete installatie van automatische beregeningssystemen","aliases":["automata-ontozorendszer-tervezes-es-telepites"]},{"id":"138","parentId":"944","name":"Aanleg van druppel- en microsproeisystemen","aliases":["csepegteto-es-mikroszoro-rendszerek"]},{"id":"139","parentId":"944","name":"Onderhoud van beregeningssystemen, voorjaarsstart en winterklaar maken met compressor","aliases":["ontozorendszer-tavaszi-inditas-es-teliesites"]},{"id":"140","parentId":"944","name":"Pomptechniek, aansluiting van pompen en regenwateropvangsystemen","aliases":["kutgepeszet-szivattyuk-es-esovizgyujtok"]},{"id":"141","parentId":"944","name":"Reparatie van beregeningssystemen, elektronica en instellen van slimme besturing","aliases":["ontozorendszer-javitas-elektronika-es-okosvezerles"]},{"id":"142","parentId":"934","name":"Aanleg van groendaken, realisatie van extensieve en intensieve daktuinen","aliases":["zoldtetok-epitese-es-tetokertek"]},{"id":"143","parentId":"918","name":"Graven van sleuffunderingen, kelderblokken en zwembaduitgravingen","aliases":["savalap-asas-pincetomb-es-medencealap-kiemeles"]},{"id":"144","parentId":"918","name":"Grof en fijn terreinbeheer, bodemnivellering","aliases":["durva-es-finom-tereprendezes-bobcat"]},{"id":"145","parentId":"918","name":"Graafwerkzaamheden, aanleg van nutsvoorzieningen en drainage","aliases":["arokas-kozmunyomvonal-es-drenezes"]},{"id":"146","parentId":"918","name":"Stobben frezen, wortelverwijdering en bosbouwversnippering","aliases":["tuskomaras-gyokertelenites-es-erdeszeti-zuzas"]},{"id":"147","parentId":"918","name":"Afvoer van grond en puin, afvoer van inert afval en containerbelading","aliases":["fold-es-sittelharitas-inert-hulladek-elszallitas"]}],"ro":[{"id":"10","parentId":"10","name":"Mobilă la comandă","aliases":["egyedi-butor-keszites"]},{"id":"11","parentId":"10","name":"Mobilier de bucătărie și sufragerie","aliases":["konyhabutor-etkezo-egyedi-butorok"]},{"id":"12","parentId":"10","name":"Dulapuri încastrate și garderobe","aliases":["beepitett-szekrenyek-gardobok"]},{"id":"13","parentId":"10","name":"Mobilier de birou","aliases":["irodabutorok"]},{"id":"14","parentId":"10","name":"Mobilier pentru camera de zi și dormitor","aliases":["nappali-es-haloszoba-butor"]},{"id":"15","parentId":"10","name":"Mobilier de baie","aliases":["furdoszoba-butor"]},{"id":"16","parentId":"10","name":"Uși și ferestre","aliases":["ajtok-ablakok"]},{"id":"17","parentId":"10","name":"Scări și balustrade","aliases":["lepcsok-es-korlatok"]},{"id":"18","parentId":"10","name":"Montaj de parchet și pardoseli calde","aliases":["parkettazas-es-melegburkolas"]},{"id":"19","parentId":"10","name":"Terasă, adăpost auto și copertină","aliases":["terasz-autobeallo-es-eloteto"]},{"id":"20","parentId":"10","name":"Garduri și mobilier de grădină","aliases":["kerites-es-kerti-butor"]},{"id":"21","parentId":"10","name":"Reparații de mobilier","aliases":["butorjavitas"]},{"id":"22","parentId":"10","name":"Asamblare mobilier","aliases":["butor-osszeszereles"]},{"id":"25","parentId":"831","name":"Construcția unei structuri noi de acoperiș","aliases":["uj-tetoszerkezet-epitese"]},{"id":"26","parentId":"831","name":"Reabilitarea și înlocuirea acoperișului","aliases":["tetofelujitas-es-csere"]},{"id":"27","parentId":"831","name":"Copertine pentru mașini și garaje","aliases":["kocsibeallok-es-garazsok"]},{"id":"28","parentId":"831","name":"Pergole, terase și marchize","aliases":["pergolak-teraszok-es-elotetok"]},{"id":"29","parentId":"831","name":"Montaj de construcții ușoare și case din lemn","aliases":["konnyuszerkezetes-epites-es-fahazak"]},{"id":"30","parentId":"831","name":"Amenajare și izolare mansardă","aliases":["tetoter-beepites-es-szigeteles"]},{"id":"5","parentId":"901","name":"Montaj, reparație și curățare de jgheaburi","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok"]},{"id":"6","parentId":"901","name":"Învelitori metalice din tablă și acoperișuri fălțuite","aliases":["fem-lemez-teto"]},{"id":"7","parentId":"901","name":"Intervenții de urgență și repararea pagubelor produse de furtună","aliases":["hibaelharitas-vihrkarok-javitas"]},{"id":"8","parentId":"901","name":"Lucrări speciale de tinichigerie și ornamente metalice","aliases":["egyedi-badogos-munkak-diszek"]},{"id":"9","parentId":"901","name":"Lucrări de tablă la coșuri de fum și ventilații","aliases":["kemenyek-szellozok-badogos-munkak"]},{"id":"23","parentId":"901","name":"Montaj și etanșare pentru ferestre de acoperiș","aliases":["tetoablak-beepites-es-szegelyezes"]},{"id":"24","parentId":"901","name":"Confecționare și montare de glafuri și acoperiri de perete","aliases":["ablakparkany-es-falfedes-keszitese"]},{"id":"31","parentId":"109","name":"Proiectare completă de apartamente și case","aliases":["teljes-koru-lakas-es-haztervezes"]},{"id":"32","parentId":"109","name":"Proiectare de bucătărie și baie","aliases":["konyha-es-furdoszoba-tervezes"]},{"id":"33","parentId":"109","name":"Vizualizare 3D și imagini fotorealiste","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek"]},{"id":"34","parentId":"109","name":"Documentație de execuție și tehnică pentru instalații","aliases":["kiviteli-es-gepeszeti-tervdokumentacio"]},{"id":"35","parentId":"109","name":"Supraveghere de proiectare și management de proiect","aliases":["tervezoi-muvezetes-es-projektmenedzsment"]},{"id":"36","parentId":"109","name":"Selecția materialelor și centralizatorul de produse","aliases":["anyagkivalasztas-es-konszignacio"]},{"id":"64","parentId":"905","name":"Turnarea fundațiilor, a fundațiilor tip placă și a betoanelor structurale","aliases":["savalap-lemezalap-es-szerkezetbetonozas"]},{"id":"65","parentId":"905","name":"Betonări exterioare, alei și locuri de parcare","aliases":["kerti-betonozas-jardak-es-kocsibeallok"]},{"id":"66","parentId":"905","name":"Beton aparent și placări decorative din beton","aliases":["latszobeton-es-design-betonburkolatok"]},{"id":"67","parentId":"905","name":"Tehnologii speciale de beton și beton etanș la apă","aliases":["vizzaro-es-specialis-betontechnologiak"]},{"id":"68","parentId":"905","name":"Găurire în beton, tăiere în beton și tehnologie diamantată","aliases":["betonfuras-betonvagas-es-gyemanttechnologia"]},{"id":"69","parentId":"905","name":"Reparații și injectări ale structurilor din beton","aliases":["betonszerkezet-javitas-injektalas-es-torkret"]},{"id":"70","parentId":"905","name":"Producția de beton de transport și stații de betoane","aliases":["transzportbeton-gyartas-es-betonuzemek"]},{"id":"71","parentId":"905","name":"Transport cu autobetoniera","aliases":["betonmixeres-szallitas"]},{"id":"72","parentId":"905","name":"Pomparea betonului","aliases":["betonpumpalas-es-pumi-szolgaltatas"]},{"id":"73","parentId":"905","name":"Cofrare și schelărie","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles"]},{"id":"74","parentId":"905","name":"Prelucrarea armăturii","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas"]},{"id":"75","parentId":"905","name":"Elemente prefabricate din beton și transportul acestora","aliases":["eloregyartott-betonelemek-es-transzporterek"]},{"id":"37","parentId":"906","name":"Placări ceramice pentru băi și spații umede","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas"]},{"id":"38","parentId":"906","name":"Placări ceramice pentru terase și exterior","aliases":["terasz-es-kulteri-hidegburkolas"]},{"id":"39","parentId":"906","name":"Placarea plăcilor de mari dimensiuni","aliases":["nagymeregu-lapok-burkolasa"]},{"id":"40","parentId":"906","name":"Montaj de pardoseli calde","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt"]},{"id":"41","parentId":"906","name":"Montaj și renovare de parchet tradițional","aliases":["hagyomanyos-parketta-lerakas-es-felujitas"]},{"id":"42","parentId":"906","name":"Nivelarea stratului suport și pregătirea suprafeței","aliases":["aljzatkiegyenlites-es-felulet-elokeszites"]},{"id":"55","parentId":"906","name":"Pavare și placări exterioare","aliases":["terkovezes-es-kulteri-burkolas"]},{"id":"106","parentId":"908","name":"Proiectarea și construirea unei sobe de teracotă noi","aliases":["uj-cserepkalyha-tervezese-es-epitese"]},{"id":"107","parentId":"908","name":"Desfacerea, repararea și curățarea periodică a sobei de teracotă","aliases":["cserepkalyha-atrakas-javitas-es-tisztitas"]},{"id":"108","parentId":"908","name":"Montarea șemineelor și realizarea șemineelor decorative personalizate","aliases":["kandallo-beepites-es-egyedi-lanyvanykandallok"]},{"id":"109","parentId":"908","name":"Construirea bucătăriilor de grădină, a cuptoarelor și a grătarelor","aliases":["kerti-konyhak-kemencek-es-grillezok-epitese"]},{"id":"43","parentId":"3","name":"Vopsirea pereților interiori și zugrăvire de întreținere","aliases":["belso-falfestes-es-tisztasagi-festes"]},{"id":"44","parentId":"3","name":"Gletuire și repararea pereților","aliases":["gletteles-es-faljavitas"]},{"id":"45","parentId":"3","name":"Tapetare (hârtie, vinil și fototapet)","aliases":["tapetazas-papir-vinyl-es-posztertapeta"]},{"id":"46","parentId":"3","name":"Vopsire în email și lacuire pentru uși, ferestre, calorifere și garduri","aliases":["mazolas-ajto-ablak-radiator-es-kerites"]},{"id":"47","parentId":"3","name":"Pictură decorativă și stucatură","aliases":["diszitofestes-es-stukkozas"]},{"id":"48","parentId":"3","name":"Vopsirea fațadelor și a pereților exteriori","aliases":["homlokzatfestes-es-kulteri-falak"]},{"id":"143","parentId":"918","name":"Săpături pentru fundații continue, excavație pentru bloc de subsol și bazin de piscină","aliases":["savalap-asas-pincetomb-es-medencealap-kiemeles"]},{"id":"144","parentId":"918","name":"Nivelație brută și fină a terenului, egalizarea solului","aliases":["durva-es-finom-tereprendezes-bobcat"]},{"id":"145","parentId":"918","name":"Săpături de șanțuri, realizare trasee pentru utilități și drenaj","aliases":["arokas-kozmunyomvonal-es-drenezes"]},{"id":"146","parentId":"918","name":"Frezare de cioate, îndepărtarea rădăcinilor și tocarea forestieră","aliases":["tuskomaras-gyokertelenites-es-erdeszeti-zuzas"]},{"id":"147","parentId":"918","name":"Îndepărtarea pământului și a molozului, transportul deșeurilor inerte și încărcarea în containere","aliases":["fold-es-sittelharitas-inert-hulladek-elszallitas"]},{"id":"49","parentId":"20","name":"Construire de pereți de compartimentare și separare a spațiilor","aliases":["valaszfal-epites-es-terelvalasztas"]},{"id":"50","parentId":"20","name":"Executarea plafoanelor false și coborârea tavanului","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes"]},{"id":"51","parentId":"20","name":"Amenajarea și placarea mansardei","aliases":["tetoter-beepites-es-burkolas"]},{"id":"52","parentId":"20","name":"Mascarea corpurilor de iluminat și insule LED","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek"]},{"id":"53","parentId":"20","name":"Mascarea țevilor și a coloanelor de instalații","aliases":["csodobozolas-es-strang-burkolas"]},{"id":"54","parentId":"20","name":"Tencuire uscată cu gips-carton prin lipire pe perete","aliases":["gipszkarton-szarazvakolas-fali-ragasztas"]},{"id":"126","parentId":"934","name":"Proiectare completă de grădină și consultanță de stil","aliases":["komplett-kerttervezes-es-3d-latvanytervezes"]},{"id":"128","parentId":"934","name":"Construirea iazurilor de grădină, a cascadelelor decorative și a iazurilor bio pentru înot","aliases":["kerti-tavak-es-bio-furdotavak-epitese"]},{"id":"142","parentId":"934","name":"Construirea acoperișurilor verzi, a grădinilor de acoperiș extensive și intensive","aliases":["zoldtetok-epitese-es-tetokertek"]},{"id":"131","parentId":"935","name":"Montarea gazonului rulou, însămânțarea gazonului și așezarea plasei anti-cârtițe","aliases":["gyepszonyegezes-fuvesites-es-vakondhalo"]},{"id":"132","parentId":"935","name":"Curățarea terenurilor neglijate, defrișarea vegetației și transportul deșeurilor verzi","aliases":["elhanyagolt-telkek-tisztitasa-es-bozotirtas"]},{"id":"133","parentId":"935","name":"Întreținere periodică și ocazională a grădinii","aliases":["rendszeres-kertgondozas-funyiras-sovenynyiras"]},{"id":"134","parentId":"935","name":"Scarificarea gazonului, completarea nutrienților și combaterea buruienilor","aliases":["gyepszelloztetes-tapanyag-utanpotlas-es-gyomirtas"]},{"id":"135","parentId":"935","name":"Tăierea arborilor periculoși, curățarea crengilor și lucrări arboricole la înălțime","aliases":["veszelyes-fakivagas-alpintechnika"]},{"id":"136","parentId":"935","name":"Plantarea plantelor, tăierea pomilor fructiferi și stropirea","aliases":["novenytelepites-gyumolcsfa-metszes-es-permetezes"]},{"id":"99","parentId":"936","name":"Montarea aparatelor de aer condiționat split și multisplit pentru locuințe","aliases":["lakossagi-klima-telepites-es-beuzemeles"]},{"id":"100","parentId":"936","name":"Curățarea, întreținerea și dezinfectarea antibacteriană a climatizării","aliases":["klimatisztitas-karbantartas-es-fertotlenites"]},{"id":"101","parentId":"936","name":"Reparații de climatizare, citirea codurilor de eroare și completarea agentului frigorific","aliases":["klimajavitas-es-hutoanyag-toltes"]},{"id":"102","parentId":"936","name":"Instalații de ventilație industrială, sisteme de aerisire și mecanică VRV/VRF (B2B)","aliases":["ipari-legtechnika-es-szellozorendszerek"]},{"id":"56","parentId":"4","name":"Zidărie și construire de pereți despărțitori","aliases":["falazas-es-valaszfal-epites"]},{"id":"57","parentId":"4","name":"Tencuire și netezire a pereților","aliases":["vakolas-es-falelsimitas"]},{"id":"58","parentId":"4","name":"Turnare beton, realizare strat suport și șapă","aliases":["betonozas-aljzatkeszites-es-esztrich"]},{"id":"59","parentId":"4","name":"Construire de garduri și lucrări la soclu","aliases":["keritesepites-es-labazati-munkak"]},{"id":"60","parentId":"4","name":"Reparații minore de zidărie și demolări","aliases":["kisebb-komuves-javitasok-es-bontas"]},{"id":"111","parentId":"895","name":"Montaj și înlocuire de ferestre și uși din plastic","aliases":["muanyag-ablak-es-ajto-beepites-csere"]},{"id":"112","parentId":"895","name":"Fabricarea și montarea tâmplăriei din lemn și aluminiu premium","aliases":["fa-es-aluminium-nyilaszaro-szereles"]},{"id":"113","parentId":"895","name":"Montajul, repararea și motorizarea rulourilor exterioare","aliases":["redony-szereles-javitas-es-motorizalas"]},{"id":"114","parentId":"895","name":"Jaluzele exterioare, obloane și alte sisteme moderne de umbrire exterioară","aliases":["zsaluzia-zsalugater-es-kulteri-arnyekolok"]},{"id":"115","parentId":"895","name":"Montarea și repararea plaselor de insecte","aliases":["szunyoghalo-beepites-es-javitas"]},{"id":"116","parentId":"895","name":"Umbrire interioară","aliases":["belteri-arnyekolas-roletta-reluxa-szalagfuggony"]},{"id":"117","parentId":"895","name":"Copertine, pergole și umbrire pentru terase","aliases":["napellenzok-pergolak-es-teraszarnyekolas"]},{"id":"118","parentId":"895","name":"Reparații, etanșare, schimbare de yale și reglare de ferestre și uși","aliases":["nyilaszaro-javitas-szigeteles-es-ablakbeallitas"]},{"id":"119","parentId":"895","name":"Montaj, automatizare și service pentru uși de garaj","aliases":["garazskapu-szereles-automatizalas-es-szerviz"]},{"id":"61","parentId":"1049","name":"Pardoseli din rășină pentru garaje și ateliere","aliases":["garazs-es-muhely-mugyantazas"]},{"id":"62","parentId":"1049","name":"Pardoseli decorative turnate din rășină pentru locuințe","aliases":["design-es-lakossagi-ontott-mugyantapadlo"]},{"id":"63","parentId":"1049","name":"Pardoseli din rășină rezistente la substanțe chimice și ESD (antistatice)","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo"]},{"id":"137","parentId":"944","name":"Proiectarea și instalarea completă a sistemelor automate de irigații","aliases":["automata-ontozorendszer-tervezes-es-telepites"]},{"id":"138","parentId":"944","name":"Execuția sistemelor de picurare și microaspersie","aliases":["csepegteto-es-mikroszoro-rendszerek"]},{"id":"139","parentId":"944","name":"Mentenanța sistemelor de irigații, pornire de primăvară și pregătire pentru iarnă cu compresor","aliases":["ontozorendszer-tavaszi-inditas-es-teliesites"]},{"id":"140","parentId":"944","name":"Instalații pentru puțuri, pompe și racordarea sistemelor de colectare a apei pluviale","aliases":["kutgepeszet-szivattyuk-es-esovizgyujtok"]},{"id":"141","parentId":"944","name":"Reparații la sistemele de irigații, electronică și reglarea controlului inteligent","aliases":["ontozorendszer-javitas-elektronika-es-okosvezerles"]},{"id":"120","parentId":"960","name":"Montaj de urgență al geamurilor și înlocuire de geam termoizolant","aliases":["sos-ablakuvegezes-es-thermo-uvegcsere"]},{"id":"121","parentId":"960","name":"Montaj de geamuri pentru vitrine și înlocuire de panouri mari din sticlă (B2B)","aliases":["kirakatuvegezes-es-portaluveg-csere"]},{"id":"122","parentId":"960","name":"Realizarea de oglinzi la comandă, tăiere la dimensiune și montaj de oglinzi pe perete","aliases":["egyedi-tukor-keszites-es-szereles"]},{"id":"123","parentId":"960","name":"Cabine de duș din sticlă, uși și pereți din sticlă la comandă","aliases":["egyedi-uveg-zuhanykabinok-es-uvegfalak"]},{"id":"124","parentId":"960","name":"Execuția de balustrade din sticlă, copertine din sticlă și sticlă circulabilă","aliases":["uvegkorlatok-es-uveg-elotetok"]},{"id":"125","parentId":"960","name":"Prelucrare de sticlă la comandă pentru panouri de bucătărie și mobilier","aliases":["egyedi-uvegmegmunkalas-es-konyhai-uveghatfal"]},{"id":"76","parentId":"1","name":"Reabilitare completă a rețelei electrice și instalație de bază","aliases":["lakas-villanyszereles-es-vezetekcsere"]},{"id":"77","parentId":"1","name":"Depanare, service rapid și localizare de scurtcircuit","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas"]},{"id":"78","parentId":"1","name":"Montaj de aparataj și racordarea consumatorilor","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak"]},{"id":"79","parentId":"1","name":"Electrician autorizat și majorare de putere","aliases":["regisztralt-villanyszerelo-amperbovites"]},{"id":"80","parentId":"1","name":"Sisteme de casă inteligentă și automatizare","aliases":["okosotthon-rendszerek-es-automatizalas"]},{"id":"81","parentId":"1","name":"Rețele de curenți slabi, camere și interfoane","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok"]},{"id":"82","parentId":"1","name":"Montaj și întreținere a sistemelor fotovoltaice","aliases":["napelem-rendszer-telepites"]},{"id":"83","parentId":"1","name":"Montaj de stații de încărcare pentru autovehicule electrice","aliases":["elektromos-auto-tolto-telepites"]},{"id":"84","parentId":"1","name":"Verificarea protecției împotriva atingerii, a conformității cu normele și a protecției la incendiu","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat"]},{"id":"85","parentId":"1","name":"Realizarea protecției la trăsnet și a protecției la supratensiune","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese"]},{"id":"86","parentId":"1","name":"Măsurarea câmpurilor electromagnetice și ecranare electromagnetică","aliases":["elektroszmog-meres-es-arnyekolas"]},{"id":"87","parentId":"1","name":"Iluminat de grădină și de piscină, iluminat decorativ pentru pavaj și fațadă","aliases":["kertvilagitas-es-diszvilagitas-szereles"]},{"id":"88","parentId":"1","name":"Instalații electrice industriale, iluminat de hală și compensarea factorului de putere","aliases":["ipari-villanyszereles-es-csarnokvilagitas"]},{"id":"89","parentId":"1050","name":"Intervenție de urgență la avarie de conductă și localizarea cu aparatură a fisurii în conductă","aliases":["sos-csotores-elharitas-es-csorepedes-kereses"]},{"id":"90","parentId":"1050","name":"Desfundarea canalizării și inspecția video a conductelor","aliases":["dugulaselharitas-es-kameras-csovizsgalat"]},{"id":"91","parentId":"1050","name":"Instalare de apă și înlocuirea obiectelor sanitare (robinet, WC, cadă)","aliases":["vizvezetek-szereles-es-szaniter-csere"]},{"id":"92","parentId":"1050","name":"Reparații, întreținere și service pentru aparate pe gaz","aliases":["gazkeszulek-javitas-es-gazszerviz"]},{"id":"93","parentId":"1050","name":"Proiectarea rețelelor de gaz, autorizare și recepție tehnică și de securitate","aliases":["gazhalozat-tervezes-es-meo-ugyintezes"]},{"id":"94","parentId":"1050","name":"Montajul radiatoarelor și al încălzirii în pardoseală, spălarea instalației","aliases":["futes-szerele-es-padlofutes-tisztitas"]},{"id":"95","parentId":"1050","name":"Sisteme de încălzire cu pompă de căldură și pe bază de climatizare","aliases":["hoszivattyu-es-megujulo-energia-rendszerek"]},{"id":"96","parentId":"1050","name":"Montaj, decalcifiere și înlocuire boiler (gaz și electric)","aliases":["bojler-szereles-es-vizkotelenites"]},{"id":"97","parentId":"1050","name":"Instalarea sistemelor de dedurizare a apei și de purificare a apei potabile","aliases":["vizlagyito-es-ivoviz-tisztito-telepites"]},{"id":"98","parentId":"1050","name":"Instalații industriale, termoficare și montaj rețele de conducte B2B","aliases":["ipari-gepeszet-es-csorandszerek"]},{"id":"103","parentId":"1050","name":"Căptușirea coșurilor de fum, coșuri pentru centrale în condensare și verificare cu cameră video","aliases":["kemenybeleles-kondenzacios-kemeny-szereles"]},{"id":"104","parentId":"1050","name":"Aerisire, reglaj și zonare pentru încălzirea în pardoseală și în perete","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas"]},{"id":"105","parentId":"1050","name":"Conectarea aparatelor casnice și sigilare pentru garanție (mașină de spălat, mașină de spălat vase)","aliases":["mosogep-es-mosogatogep-bekotes"]},{"id":"110","parentId":"1050","name":"Punerea în funcțiune a sobelor pe peleți, a șemineelor mobile și a sobelor cu încălzire prin aer","aliases":["pellet-kalyha-es-kandallo-bekotes-futesgapesz"]},{"id":"160","parentId":"831","name":"structură nouă de acoperiș","aliases":["uj-tetoszerkezet"]},{"id":"161","parentId":"831","name":"reabilitare acoperiș","aliases":["tetofelujitas"]},{"id":"162","parentId":"831","name":"garaje și copertine auto","aliases":["garazs-kocsibeallok"]},{"id":"163","parentId":"831","name":"pergole","aliases":["pergolak"]},{"id":"164","parentId":"831","name":"amenajare și izolare mansardă","aliases":["tetoter-beepites-szigeteles"]},{"id":"148","parentId":"10","name":"Mobilier la comandă","aliases":["butorok-meretre"]},{"id":"149","parentId":"10","name":"mobilier de bucătărie","aliases":["konyhabutor"]},{"id":"150","parentId":"10","name":"dulapuri încorporate","aliases":["beepitett-szekrenyek"]},{"id":"151","parentId":"10","name":"dulap dressing","aliases":["gardrob"]},{"id":"152","parentId":"10","name":"mobilier de birou","aliases":["irodabutor"]},{"id":"153","parentId":"10","name":"living și sanyaszoba","aliases":["nappali-es-sanyaszoba"]},{"id":"154","parentId":"10","name":"mobilier de baie","aliases":["furdoszobabutor"]},{"id":"155","parentId":"10","name":"uși și ferestre din lemn personalizate","aliases":["egyedi-fa-ajtok-ablakok"]},{"id":"156","parentId":"10","name":"parchet și pardoseală laminată","aliases":["parketta-es-laminalt-padlo"]},{"id":"157","parentId":"10","name":"terasă/foișor de protecție","aliases":["terasz-eloteto"]},{"id":"158","parentId":"10","name":"mobilier de grădină","aliases":["kerti-butor"]},{"id":"159","parentId":"10","name":"asamblare mobilier","aliases":["butorszereles"]},{"id":"165","parentId":"901","name":"montaj și curățare jgheaburi","aliases":["ereszcsatorna-szereles-tisztitas"]},{"id":"166","parentId":"901","name":"Acoperiș din tablă metalică","aliases":["fem-tetofedes"]},{"id":"167","parentId":"901","name":"Acoperiș din tablă fălțuită","aliases":["korcolt-badogteto"]},{"id":"168","parentId":"901","name":"Reparații infiltrații","aliases":["beazas-javitas"]},{"id":"169","parentId":"901","name":"Placare coș de fum cu tablă","aliases":["kemeny-badogozas"]},{"id":"170","parentId":"901","name":"Fereastră de mansardă","aliases":["tetoablak"]},{"id":"171","parentId":"901","name":"Glafuri și pervazuri","aliases":["parkanyok"]},{"id":"172","parentId":"4","name":"Zidărie","aliases":["falazas"]},{"id":"173","parentId":"4","name":"Compartimentări interioare","aliases":["valaszfalak"]},{"id":"174","parentId":"4","name":"Tencuială","aliases":["vakolas"]},{"id":"175","parentId":"4","name":"Dreptuire pereți","aliases":["falak-simitasa"]},{"id":"176","parentId":"4","name":"betonare","aliases":["betonozas"]},{"id":"177","parentId":"4","name":"beton de bază","aliases":["aljzatbeton"]},{"id":"178","parentId":"4","name":"jastrych wylewka","aliases":["jastrych-wylewka"]},{"id":"179","parentId":"4","name":"construirea gardului","aliases":["keritesepites"]},{"id":"180","parentId":"4","name":"reparația soclului","aliases":["labazat-javitas"]},{"id":"181","parentId":"4","name":"demolare","aliases":["bontas"]},{"id":"182","parentId":"15","name":"Service periodic","aliases":["idoszakos-szerviz"]},{"id":"183","parentId":"15","name":"reparații motor și cutie de viteze","aliases":["motor-valto-javitas"]},{"id":"184","parentId":"15","name":"montaj frâne și suspensie","aliases":["fek-futomu-szereles"]},{"id":"185","parentId":"15","name":"diagnoză și citire coduri de eroare","aliases":["diagnosztika-hibakod-olvasas"]},{"id":"186","parentId":"15","name":"pregătire pentru inspecția tehnică","aliases":["muszaki-vizsgara-felkeszites"]}],"pl":[{"id":"10","parentId":"10","name":"Meble na wymiar","aliases":["egyedi-butor-keszites"]},{"id":"11","parentId":"10","name":"Meble kuchenne i jadalniane","aliases":["konyhabutor-etkezo-egyedi-butorok"]},{"id":"12","parentId":"10","name":"Szafy wnękowe i garderoby","aliases":["beepitett-szekrenyek-gardobok"]},{"id":"13","parentId":"10","name":"Meble biurowe","aliases":["irodabutorok"]},{"id":"14","parentId":"10","name":"Meble do salonu i sypialni","aliases":["nappali-es-haloszoba-butor"]},{"id":"15","parentId":"10","name":"Meble łazienkowe","aliases":["furdoszoba-butor"]},{"id":"16","parentId":"10","name":"Drzwi i okna","aliases":["ajtok-ablakok"]},{"id":"17","parentId":"10","name":"Schody i balustrady","aliases":["lepcsok-es-korlatok"]},{"id":"18","parentId":"10","name":"Układanie parkietu, paneli i podłóg winylowych","aliases":["parkettazas-es-melegburkolas"]},{"id":"19","parentId":"10","name":"Taras, wiata samochodowa i zadaszenie","aliases":["terasz-autobeallo-es-eloteto"]},{"id":"20","parentId":"10","name":"Ogrodzenia i meble ogrodowe","aliases":["kerites-es-kerti-butor"]},{"id":"21","parentId":"10","name":"Naprawa mebli","aliases":["butorjavitas"]},{"id":"22","parentId":"10","name":"Montaż mebli","aliases":["butor-osszeszereles"]},{"id":"25","parentId":"831","name":"Budowa nowej konstrukcji dachu","aliases":["uj-tetoszerkezet-epitese"]},{"id":"26","parentId":"831","name":"Remont i wymiana dachu","aliases":["tetofelujitas-es-csere"]},{"id":"27","parentId":"831","name":"Wiaty samochodowe i garaże","aliases":["kocsibeallok-es-garazsok"]},{"id":"28","parentId":"831","name":"Pergole, tarasy i zadaszenia","aliases":["pergolak-teraszok-es-elotetok"]},{"id":"29","parentId":"831","name":"Budownictwo lekkie i domy drewniane","aliases":["konnyuszerkezetes-epites-es-fahazak"]},{"id":"30","parentId":"831","name":"Adaptacja i ocieplenie poddasza","aliases":["tetoter-beepites-es-szigeteles"]},{"id":"5","parentId":"901","name":"Montaż, naprawa i czyszczenie rynien","aliases":["ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok"]},{"id":"6","parentId":"901","name":"Pokrycia metalowe z blachy i dachy na rąbek stojący","aliases":["fem-lemez-teto"]},{"id":"7","parentId":"901","name":"Interwencje awaryjne i naprawa szkód po burzy","aliases":["hibaelharitas-vihrkarok-javitas"]},{"id":"8","parentId":"901","name":"Specjalne prace blacharskie i ozdoby metalowe","aliases":["egyedi-badogos-munkak-diszek"]},{"id":"9","parentId":"901","name":"Prace blacharskie przy kominach i wentylacji","aliases":["kemenyek-szellozok-badogos-munkak"]},{"id":"23","parentId":"901","name":"Montaż i uszczelnianie okien dachowych","aliases":["tetoablak-beepites-es-szegelyezes"]},{"id":"24","parentId":"901","name":"Wykonywanie i montaż parapetów oraz nakryw murów","aliases":["ablakparkany-es-falfedes-keszitese"]},{"id":"31","parentId":"109","name":"Kompletne projektowanie mieszkań i domów","aliases":["teljes-koru-lakas-es-haztervezes"]},{"id":"32","parentId":"109","name":"Projektowanie kuchni i łazienek","aliases":["konyha-es-furdoszoba-tervezes"]},{"id":"33","parentId":"109","name":"Wizualizacje 3D i obrazy fotorealistyczne","aliases":["3d-latvanytervezes-es-fotorealisztikus-kepek"]},{"id":"34","parentId":"109","name":"Dokumentacja wykonawcza i techniczna dla instalacji","aliases":["kiviteli-es-gepeszeti-tervdokumentacio"]},{"id":"35","parentId":"109","name":"Nadzór autorski i zarządzanie projektem","aliases":["tervezoi-muvezetes-es-projektmenedzsment"]},{"id":"36","parentId":"109","name":"Dobór materiałów i zestawienie produktów","aliases":["anyagkivalasztas-es-konszignacio"]},{"id":"64","parentId":"905","name":"Wykonywanie fundamentów, płyt fundamentowych i betonów konstrukcyjnych","aliases":["savalap-lemezalap-es-szerkezetbetonozas"]},{"id":"65","parentId":"905","name":"Betonowanie zewnętrzne, aleje i miejsca postojowe","aliases":["kerti-betonozas-jardak-es-kocsibeallok"]},{"id":"66","parentId":"905","name":"Beton architektoniczny i dekoracyjne okładziny betonowe","aliases":["latszobeton-es-design-betonburkolatok"]},{"id":"67","parentId":"905","name":"Specjalne technologie betonu i beton wodoszczelny","aliases":["vizzaro-es-specialis-betontechnologiak"]},{"id":"68","parentId":"905","name":"Wiercenie w betonie, cięcie betonu i technologia diamentowa","aliases":["betonfuras-betonvagas-es-gyemanttechnologia"]},{"id":"69","parentId":"905","name":"Naprawa konstrukcji betonowych, iniekcja i torkretowanie","aliases":["betonszerkezet-javitas-injektalas-es-torkret"]},{"id":"70","parentId":"905","name":"Produkcja betonu towarowego i wytwórnie betonu","aliases":["transzportbeton-gyartas-es-betonuzemek"]},{"id":"71","parentId":"905","name":"Transport betonu samochodem z betoniarką","aliases":["betonmixeres-szallitas"]},{"id":"72","parentId":"905","name":"Pompowanie betonu","aliases":["betonpumpalas-es-pumi-szolgaltatas"]},{"id":"73","parentId":"905","name":"Szalowanie, rusztowania i wynajem systemów szalunkowych","aliases":["zsaluzas-allvanyozas-es-zsalurendszer-berles"]},{"id":"74","parentId":"905","name":"Przetwarzanie zbrojenia","aliases":["betonacel-feldolgozas-vashajlitas-es-armatura-gyartas"]},{"id":"75","parentId":"905","name":"Prefabrykowane elementy betonowe i ich transport","aliases":["eloregyartott-betonelemek-es-transzporterek"]},{"id":"37","parentId":"906","name":"Okładziny ceramiczne do łazienek i pomieszczeń mokrych","aliases":["furdoszoba-es-vizeshelyiseg-hidegburkolas"]},{"id":"38","parentId":"906","name":"Okładziny ceramiczne na tarasy i zewnętrzne","aliases":["terasz-es-kulteri-hidegburkolas"]},{"id":"39","parentId":"906","name":"Układanie płyt wielkoformatowych","aliases":["nagymeregu-lapok-burkolasa"]},{"id":"40","parentId":"906","name":"Układanie paneli laminowanych oraz podłóg winylowych i LVT","aliases":["melegburkolas-laminat-padlo-vinyl-es-lvt"]},{"id":"41","parentId":"906","name":"Układanie i renowacja tradycyjnego parkietu","aliases":["hagyomanyos-parketta-lerakas-es-felujitas"]},{"id":"42","parentId":"906","name":"Wyrównywanie podłoża i przygotowanie powierzchni","aliases":["aljzatkiegyenlites-es-felulet-elokeszites"]},{"id":"55","parentId":"906","name":"Brukowanie i okładziny zewnętrzne","aliases":["terkovezes-es-kulteri-burkolas"]},{"id":"106","parentId":"908","name":"Montaż nowych pieców kaflowych","aliases":["uj-cserepkalyha-tervezese-es-epitese"]},{"id":"107","parentId":"908","name":"Rozbieranie, naprawa i okresowe czyszczenie pieców kaflowych","aliases":["cserepkalyha-atrakas-javitas-es-tisztitas"]},{"id":"108","parentId":"908","name":"Montaż kominków i wykonywanie kominków dekoracyjnych na zamówienie","aliases":["kandallo-beepites-es-egyedi-lanyvanykandallok"]},{"id":"109","parentId":"908","name":"Budowa kuchni ogrodowych, pieców i grilli","aliases":["kerti-konyhak-kemencek-es-grillezok-epitese"]},{"id":"43","parentId":"3","name":"Malowanie ścian wewnętrznych i odświeżające malowanie","aliases":["belso-falfestes-es-tisztasagi-festes"]},{"id":"44","parentId":"3","name":"Gładzenie i naprawa ścian","aliases":["gletteles-es-faljavitas"]},{"id":"45","parentId":"3","name":"Tapetowanie (papier, winyl i fototapeta)","aliases":["tapetazas-papir-vinyl-es-posztertapeta"]},{"id":"46","parentId":"3","name":"Malowanie emalią i lakierowanie drzwi, okien, grzejników i ogrodzeń","aliases":["mazolas-ajto-ablak-radiator-es-kerites"]},{"id":"47","parentId":"3","name":"Malarstwo dekoracyjne i sztukateria","aliases":["diszitofestes-es-stukkozas"]},{"id":"48","parentId":"3","name":"Malowanie elewacji i ścian zewnętrznych","aliases":["homlokzatfestes-es-kulteri-falak"]},{"id":"143","parentId":"918","name":"Wykopy pod ławy fundamentowe, wykopy pod bloczki piwniczne i niecki basenowe","aliases":["savalap-asas-pincetomb-es-medencealap-kiemeles"]},{"id":"144","parentId":"918","name":"Zgrubne i dokładne niwelowanie terenu, wyrównywanie gruntu","aliases":["durva-es-finom-tereprendezes-bobcat"]},{"id":"145","parentId":"918","name":"Wykopy rowów, wykonanie tras dla instalacji i drenaż","aliases":["arokas-kozmunyomvonal-es-drenezes"]},{"id":"146","parentId":"918","name":"Frezowanie pni, usuwanie korzeni i rozdrabnianie leśne","aliases":["tuskomaras-gyokertelenites-es-erdeszeti-zuzas"]},{"id":"147","parentId":"918","name":"Usuwanie ziemi i gruzu, transport odpadów inertnych oraz załadunek do kontenerów","aliases":["fold-es-sittelharitas-inert-hulladek-elszallitas"]},{"id":"49","parentId":"20","name":"Wznoszenie ścian działowych i wydzielanie przestrzeni","aliases":["valaszfal-epites-es-terelvalasztas"]},{"id":"50","parentId":"20","name":"Wykonywanie sufitów podwieszanych i obniżanie sufitu","aliases":["almennyezet-keszites-es-mennyezet-sullyesztes"]},{"id":"51","parentId":"20","name":"Zabudowa i okładanie poddasza","aliases":["tetoter-beepites-es-burkolas"]},{"id":"52","parentId":"20","name":"Zabudowa ukrytego oświetlenia i wysp LED","aliases":["rejtett-vilagitas-dobozolas-es-led-szigetek"]},{"id":"53","parentId":"20","name":"Zabudowa rur i obudowa pionów instalacyjnych","aliases":["csodobozolas-es-strang-burkolas"]},{"id":"54","parentId":"20","name":"Sucha zabudowa z płyt gipsowo-kartonowych przez klejenie do ściany","aliases":["gipszkarton-szarazvakolas-fali-ragasztas"]},{"id":"126","parentId":"934","name":"Kompleksowe projektowanie ogrodu (3D) i doradztwo stylistyczne","aliases":["komplett-kerttervezes-es-3d-latvanytervezes"]},{"id":"128","parentId":"934","name":"Budowa oczek ogrodowych, kaskad i biologicznych stawów kąpielowych","aliases":["kerti-tavak-es-bio-furdotavak-epitese"]},{"id":"142","parentId":"934","name":"Budowa zielonych dachów, wykonanie ekstensywnych i intensywnych ogrodów dachowych","aliases":["zoldtetok-epitese-es-tetokertek"]},{"id":"131","parentId":"935","name":"Układanie trawy z rolki, zakładanie trawnika i montaż siatki przeciw kretom","aliases":["gyepszonyegezes-fuvesites-es-vakondhalo"]},{"id":"132","parentId":"935","name":"Czyszczenie zaniedbanych działek, wycinka zarośli i wywóz odpadów zielonych","aliases":["elhanyagolt-telkek-tisztitasa-es-bozotirtas"]},{"id":"133","parentId":"935","name":"Regularna i doraźna pielęgnacja ogrodu","aliases":["rendszeres-kertgondozas-funyiras-sovenynyiras"]},{"id":"134","parentId":"935","name":"Wertykulacja trawnika, uzupełnianie składników odżywczych i zwalczanie chwastów","aliases":["gyepszelloztetes-tapanyag-utanpotlas-es-gyomirtas"]},{"id":"135","parentId":"935","name":"Wycinka niebezpiecznych drzew, przycinanie gałęzi i prace arborystyczne na wysokości","aliases":["veszelyes-fakivagas-alpintechnika"]},{"id":"136","parentId":"935","name":"Sadzenie roślin, cięcie drzew owocowych i opryskiwanie","aliases":["novenytelepites-gyumolcsfa-metszes-es-permetezes"]},{"id":"99","parentId":"936","name":"Montaż klimatyzacji split i multisplit do mieszkań","aliases":["lakossagi-klima-telepites-es-beuzemeles"]},{"id":"100","parentId":"936","name":"Czyszczenie, konserwacja i dezynfekcja antybakteryjna klimatyzacji","aliases":["klimatisztitas-karbantartas-es-fertotlenites"]},{"id":"101","parentId":"936","name":"Naprawa klimatyzacji, odczyt kodów błędów i uzupełnianie czynnika chłodniczego","aliases":["klimajavitas-es-hutoanyag-toltes"]},{"id":"102","parentId":"936","name":"Przemysłowe instalacje wentylacji, systemy nawiewno-wywiewne i mechanika VRV/VRF (B2B)","aliases":["ipari-legtechnika-es-szellozorendszerek"]},{"id":"56","parentId":"4","name":"Murowanie i budowa ścian działowych","aliases":["falazas-es-valaszfal-epites"]},{"id":"57","parentId":"4","name":"Tynkowanie i wygładzanie ścian","aliases":["vakolas-es-falelsimitas"]},{"id":"58","parentId":"4","name":"Wylewanie betonu, wykonanie warstwy podkładowej i jastrychu","aliases":["betonozas-aljzatkeszites-es-esztrich"]},{"id":"59","parentId":"4","name":"Budowa ogrodzeń i prace przy cokole","aliases":["keritesepites-es-labazati-munkak"]},{"id":"60","parentId":"4","name":"Drobne naprawy murarskie i wyburzenia","aliases":["kisebb-komuves-javitasok-es-bontas"]},{"id":"111","parentId":"895","name":"Montaż i wymiana plastikowych okien i drzwi","aliases":["muanyag-ablak-es-ajto-beepites-csere"]},{"id":"112","parentId":"895","name":"Produkcja i montaż drewnianej oraz aluminiowej stolarki otworowej","aliases":["fa-es-aluminium-nyilaszaro-szereles"]},{"id":"113","parentId":"895","name":"Montaż, naprawa i automatyzacja rolet zewnętrznych","aliases":["redony-szereles-javitas-es-motorizalas"]},{"id":"114","parentId":"895","name":"Żaluzje zewnętrzne, okiennice i nowoczesne zewnętrzne systemy zacieniania","aliases":["zsaluzia-zsalugater-es-kulteri-arnyekolok"]},{"id":"115","parentId":"895","name":"Montaż i naprawa siatek przeciw owadom","aliases":["szunyoghalo-beepites-es-javitas"]},{"id":"116","parentId":"895","name":"Osłony wewnętrzne","aliases":["belteri-arnyekolas-roletta-reluxa-szalagfuggony"]},{"id":"117","parentId":"895","name":"Markizy, pergole i osłony tarasowe","aliases":["napellenzok-pergolak-es-teraszarnyekolas"]},{"id":"118","parentId":"895","name":"Naprawa, uszczelnianie, wymiana zamków i regulacja okien oraz drzwi","aliases":["nyilaszaro-javitas-szigeteles-es-ablakbeallitas"]},{"id":"119","parentId":"895","name":"Montaż, automatyzacja i serwis bram garażowych","aliases":["garazskapu-szereles-automatizalas-es-szerviz"]},{"id":"61","parentId":"1049","name":"Posadzki żywiczne do garaży i warsztatów","aliases":["garazs-es-muhely-mugyantazas"]},{"id":"62","parentId":"1049","name":"Dekoracyjne posadzki żywiczne wylewane do domów","aliases":["design-es-lakossagi-ontott-mugyantapadlo"]},{"id":"63","parentId":"1049","name":"Posadzki z żywicy odporne na chemikalia i ESD (antystatyczne)","aliases":["vegyszerallo-es-esd-antisztatikus-mugyanta-padlo"]},{"id":"137","parentId":"944","name":"Projektowanie i kompletna instalacja automatycznych systemów nawadniania","aliases":["automata-ontozorendszer-tervezes-es-telepites"]},{"id":"138","parentId":"944","name":"Wykonanie systemów kroplowych i mikrozraszających","aliases":["csepegteto-es-mikroszoro-rendszerek"]},{"id":"139","parentId":"944","name":"Konserwacja systemów nawadniania, uruchomienie wiosenne i przygotowanie do zimy sprężarką","aliases":["ontozorendszer-tavaszi-inditas-es-teliesites"]},{"id":"140","parentId":"944","name":"Instalacje studzienne, pompy i podłączenie systemów zbierania wody deszczowej","aliases":["kutgepeszet-szivattyuk-es-esovizgyujtok"]},{"id":"141","parentId":"944","name":"Naprawa systemów nawadniania, elektronika i ustawianie inteligentnego sterowania","aliases":["ontozorendszer-javitas-elektronika-es-okosvezerles"]},{"id":"120","parentId":"960","name":"Awaryjne szklenie okien i wymiana szyb zespolonych","aliases":["sos-ablakuvegezes-es-thermo-uvegcsere"]},{"id":"121","parentId":"960","name":"Szklenie witryn i wymiana wielkoformatowych szyb (B2B)","aliases":["kirakatuvegezes-es-portaluveg-csere"]},{"id":"122","parentId":"960","name":"Wykonywanie luster na zamówienie, cięcie na wymiar i montaż luster ściennych","aliases":["egyedi-tukor-keszites-es-szereles"]},{"id":"123","parentId":"960","name":"Szklane kabiny prysznicowe, drzwi i ściany na zamówienie","aliases":["egyedi-uveg-zuhanykabinok-es-uvegfalak"]},{"id":"124","parentId":"960","name":"Montaż balustrad, zadaszeń i podłóg ze szkła","aliases":["uvegkorlatok-es-uveg-elotetok"]},{"id":"125","parentId":"960","name":"Obróbka szkła na wymiar do paneli kuchennych i mebli","aliases":["egyedi-uvegmegmunkalas-es-konyhai-uveghatfal"]},{"id":"76","parentId":"1","name":"Kompleksowa modernizacja instalacji elektrycznej i instalacja podstawowa","aliases":["lakas-villanyszereles-es-vezetekcsere"]},{"id":"77","parentId":"1","name":"Usuwanie usterek, szybki serwis i lokalizacja zwarć","aliases":["sos-villanyszerelo-gyorsszerviz-hibaelharitas"]},{"id":"78","parentId":"1","name":"Montaż osprzętu i podłączanie odbiorników","aliases":["villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak"]},{"id":"79","parentId":"1","name":"Elektryk uprawniony i zwiększenie mocy przyłączeniowej","aliases":["regisztralt-villanyszerelo-amperbovites"]},{"id":"80","parentId":"1","name":"Systemy inteligentnego domu i automatyzacja","aliases":["okosotthon-rendszerek-es-automatizalas"]},{"id":"81","parentId":"1","name":"Sieci niskoprądowe, kamery i domofony","aliases":["gyengearamu-halozatok-kamerak-es-kaputelefonok"]},{"id":"82","parentId":"1","name":"Montaż i konserwacja systemów fotowoltaicznych","aliases":["napelem-rendszer-telepites"]},{"id":"83","parentId":"1","name":"Montaż stacji ładowania pojazdów elektrycznych","aliases":["elektromos-auto-tolto-telepites"]},{"id":"84","parentId":"1","name":"Weryfikacja ochrony przeciwporażeniowej, zgodności z normami i ochrony przeciwpożarowej","aliases":["erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat"]},{"id":"85","parentId":"1","name":"Wykonanie ochrony odgromowej i przeciwprzepięciowej","aliases":["villamvedelem-es-tulfeszultseg-vedelem-kiepitese"]},{"id":"86","parentId":"1","name":"Pomiary pól elektromagnetycznych i ekranowanie","aliases":["elektroszmog-meres-es-arnyekolas"]},{"id":"87","parentId":"1","name":"Oświetlenie ogrodowe i basenowe, oświetlenie dekoracyjne kostki i elewacji","aliases":["kertvilagitas-es-diszvilagitas-szereles"]},{"id":"88","parentId":"1","name":"Instalacje elektryczne przemysłowe, oświetlenie hali i kompensacja mocy biernej","aliases":["ipari-villanyszereles-es-csarnokvilagitas"]},{"id":"89","parentId":"1050","name":"Usuwanie awarii pęknięcia rury i lokalizacja pęknięć rur aparaturą","aliases":["sos-csotores-elharitas-es-csorepedes-kereses"]},{"id":"90","parentId":"1050","name":"Usuwanie zatorów i inspekcja kamerą rur","aliases":["dugulaselharitas-es-kameras-csovizsgalat"]},{"id":"91","parentId":"1050","name":"Instalacje wodne i wymiana armatury sanitarnej (bateria, WC, wanna)","aliases":["vizvezetek-szereles-es-szaniter-csere"]},{"id":"92","parentId":"1050","name":"Naprawa, konserwacja i serwis urządzeń gazowych","aliases":["gazkeszulek-javitas-es-gazszerviz"]},{"id":"93","parentId":"1050","name":"Projektowanie sieci gazowych, uzgodnienia i odbiór techniczny","aliases":["gazhalozat-tervezes-es-meo-ugyintezes"]},{"id":"94","parentId":"1050","name":"Montaż grzejników i ogrzewania podłogowego oraz płukanie instalacji","aliases":["futes-szerele-es-padlofutes-tisztitas"]},{"id":"95","parentId":"1050","name":"Systemy ogrzewania z pompą ciepła i na bazie klimatyzacji","aliases":["hoszivattyu-es-megujulo-energia-rendszerek"]},{"id":"96","parentId":"1050","name":"Montaż, odkamienianie i wymiana bojlera (gaz i elektryczny)","aliases":["bojler-szereles-es-vizkotelenites"]},{"id":"97","parentId":"1050","name":"Instalacja systemów zmiękczania wody i oczyszczania wody pitnej","aliases":["vizlagyito-es-ivoviz-tisztito-telepites"]},{"id":"98","parentId":"1050","name":"Instalacje przemysłowe, ciepłownictwo i montaż sieci rurowych B2B","aliases":["ipari-gepeszet-es-csorandszerek"]},{"id":"103","parentId":"1050","name":"Wkłady kominowe, kominy do kotłów kondensacyjnych i kontrola kamerą","aliases":["kemenybeleles-kondenzacios-kemeny-szereles"]},{"id":"104","parentId":"1050","name":"Odpowietrzanie, regulacja i strefowanie ogrzewania podłogowego i ściennego","aliases":["futes-legtelenedes-es-hidraulikai-beszabalyozas"]},{"id":"105","parentId":"1050","name":"Podłączanie urządzeń AGD i potwierdzenie montażu w karcie gwarancyjnej","aliases":["mosogep-es-mosogatogep-bekotes"]},{"id":"110","parentId":"1050","name":"Uruchamianie pieców na pellet, przenośnych kominków i pieców nadmuchowych","aliases":["pellet-kalyha-es-kandallo-bekotes-futesgapesz"]},{"id":"160","parentId":"831","name":"Új tetőszerkezet","aliases":["uj-tetoszerkezet"]},{"id":"161","parentId":"831","name":"tetőfelújítás","aliases":["tetofelujitas"]},{"id":"162","parentId":"831","name":"garázs/kocsibeállók","aliases":["garazs-kocsibeallok"]},{"id":"163","parentId":"831","name":"pergolák","aliases":["pergolak"]},{"id":"164","parentId":"831","name":"tetőtér beépítés/szigetelés","aliases":["tetoter-beepites-szigeteles"]},{"id":"148","parentId":"10","name":"Meble na wymiar","aliases":["butorok-meretre"]},{"id":"149","parentId":"10","name":"Meble kuchenne","aliases":["konyhabutor"]},{"id":"150","parentId":"10","name":"Szafy wnękowe","aliases":["beepitett-szekrenyek"]},{"id":"151","parentId":"10","name":"Garderoby","aliases":["gardrob"]},{"id":"152","parentId":"10","name":"Meble biurowe","aliases":["irodabutor"]},{"id":"153","parentId":"10","name":"Salon i sanyaszoba","aliases":["nappali-es-sanyaszoba"]},{"id":"154","parentId":"10","name":"Meble łazienkowe","aliases":["furdoszobabutor"]},{"id":"155","parentId":"10","name":"Indywidualne drewniane drzwi i okna","aliases":["egyedi-fa-ajtok-ablakok"]},{"id":"156","parentId":"10","name":"Parkiety i podłogi laminowane","aliases":["parketta-es-laminalt-padlo"]},{"id":"157","parentId":"10","name":"terasz/előtető","aliases":["terasz-eloteto"]},{"id":"158","parentId":"10","name":"kerti bútor","aliases":["kerti-butor"]},{"id":"159","parentId":"10","name":"bútorszerelés","aliases":["butorszereles"]},{"id":"165","parentId":"901","name":"Ereszcsatorna szerelés/tisztítás","aliases":["ereszcsatorna-szereles-tisztitas"]},{"id":"166","parentId":"901","name":"fém tetőfedés","aliases":["fem-tetofedes"]},{"id":"167","parentId":"901","name":"korcolt bádogtető","aliases":["korcolt-badogteto"]},{"id":"168","parentId":"901","name":"beázás javítás","aliases":["beazas-javitas"]},{"id":"169","parentId":"901","name":"kémény bádogozás","aliases":["kemeny-badogozas"]},{"id":"170","parentId":"901","name":"tetőablak","aliases":["tetoablak"]},{"id":"171","parentId":"901","name":"párkányok","aliases":["parkanyok"]},{"id":"172","parentId":"4","name":"Falazás","aliases":["falazas"]},{"id":"173","parentId":"4","name":"válaszfalak","aliases":["valaszfalak"]},{"id":"174","parentId":"4","name":"vakolás","aliases":["vakolas"]},{"id":"175","parentId":"4","name":"falak simítása","aliases":["falak-simitasa"]},{"id":"176","parentId":"4","name":"Betonozás","aliases":["betonozas"]},{"id":"177","parentId":"4","name":"Aljzatbeton","aliases":["aljzatbeton"]},{"id":"178","parentId":"4","name":"jastrych wylewka","aliases":["jastrych-wylewka"]},{"id":"179","parentId":"4","name":"Kerítésépítés","aliases":["keritesepites"]},{"id":"180","parentId":"4","name":"Lábazat javítás","aliases":["labazat-javitas"]},{"id":"181","parentId":"4","name":"Bontás","aliases":["bontas"]},{"id":"182","parentId":"15","name":"Időszakos szerviz","aliases":["idoszakos-szerviz"]},{"id":"183","parentId":"15","name":"Motor/váltó javítás","aliases":["motor-valto-javitas"]},{"id":"184","parentId":"15","name":"Fék/futómű szerelés","aliases":["fek-futomu-szereles"]},{"id":"185","parentId":"15","name":"Diagnosztika hibakód olvasás","aliases":["diagnosztika-hibakod-olvasas"]},{"id":"186","parentId":"15","name":"przygotowanie do badania technicznego","aliases":["muszaki-vizsgara-felkeszites"]}]};
(function (global) {
  "use strict";
  function normalize(value) {
    return String(value == null ? "" : value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase();
  }
  function values(row, keys) {
    return keys.flatMap(function (key) { return Array.isArray(row[key]) ? row[key] : [row[key]]; })
      .filter(function (value) { return typeof value === "string" || typeof value === "number"; }).map(normalize);
  }
  function validateFeed(data, country) {
    if (!data || typeof data.country !== "string" || normalize(data.country) !== country || data.type !== "masters" || data.submissionsPaused !== true ||
        !Array.isArray(data.items) || !Number.isInteger(data.total) || data.total !== data.items.length)
      throw Error("Invalid or cross-country master feed");
    if (data.items.some(function (row) {
      return !row || typeof row !== "object" || Array.isArray(row) || typeof row.title !== "string" || !row.title.trim() ||
        (typeof row.country === "string" && normalize(row.country) !== country);
    })) throw Error("Invalid master record");
    return data.items;
  }
  function matches(row, keys, option) {
    var aliases = [option.id, option.name].concat(option.aliases || []).map(normalize);
    return values(row, keys).some(function (value) { return aliases.indexOf(value) >= 0; });
  }
  function matchesSubcategory(row, subcategory) {
    if (!subcategory) return true;
    var tokens=values(row, ["subcategory", "subcategoryId", "subcategory_id", "subCategory", "subcategories", "subcategoryIds"]);
    (Array.isArray(row.subcategories)?row.subcategories:[]).forEach(function(item){
      if(item && typeof item==="object")tokens.push.apply(tokens,values(item,["id","slug","name"]));
    });
    return [subcategory.id,subcategory.name].concat(subcategory.aliases||[]).map(normalize).some(function(value){return tokens.includes(value);});
  }
  function filterMasters(rows, region, category, subcategory) {
    if (!category && !subcategory) return [];
    return rows.filter(function (row) {
      return (!region || matches(row, ["county", "region", "countyId", "regionId"], region)) &&
        (!category || matches(row, ["category", "categoryId", "category_id", "specialty", "categories", "categoryIds"], category)) &&
        matchesSubcategory(row, subcategory);
    }).map(function (row) {
      // Public projection only: never forward contact fields, hidden approval data or raw HTML to the renderer.
      return { id: String(row.id), title: row.title, category: category?.name || String(row.category || ""), subcategory: subcategory?.name||"", county: region?.name || String(row.county || row.region || ""),
        city: typeof row.city === "string" ? row.city : "",
        summary: typeof row.shortDescription === "string" ? row.shortDescription : typeof row.summary === "string" ? row.summary : "" };
    });
  }
  global.NetworkMapFinderCore = { normalize: normalize, validateFeed: validateFeed, filterMasters: filterMasters, matchesSubcategory: matchesSubcategory };
})(typeof window === "object" ? window : globalThis);
(function (global) {
  "use strict";

  function create(root, options) {
    if (!root || !root.appendChild) throw new TypeError("A DOM root is required.");
    options = options || {};
    var copy = options.copy || {};
    var selectedRegion = options.selectedRegion || "";
    var selectedCategory = options.selectedCategory || "";
    var selectedSubcategory = options.selectedSubcategory || "";
    var subcategories = [];
    var subcategoryLoading = false;
    var subcategoryFailed = false;
    var state = "idle";
    var items = [];
    var alive = true;
    var wrapper = document.createElement("section");
    wrapper.className = "network-map-finder";
    wrapper.setAttribute("aria-label", copy.title || "");
    if (options.code !== "hu") wrapper.tabIndex = -1;

    function node(tag, className, text) {
      var el = document.createElement(tag);
      if (className) el.className = className;
      if (text !== undefined && text !== null) el.textContent = String(text);
      return el;
    }
    function optionList(select, list, placeholder, selected) {
      var first = node("option", "", placeholder);
      first.value = "";
      first.disabled = false;
      select.appendChild(first);
      (list || []).forEach(function (item) {
        var option = node("option", "", item.name);
        option.value = item.id;
        option.disabled = false;
        select.appendChild(option);
      });
      select.value = selected;
    }

    var heading = node("h2", "nmf-title", copy.title);
    wrapper.appendChild(heading);
    var form = node("form", "nmf-form");
    var regionLabel = node("label", "nmf-field");
    regionLabel.appendChild(node("span", "nmf-label", copy.region));
    var regionSelect = node("select", "nmf-select");
    regionSelect.setAttribute("aria-label", copy.region || "");
    optionList(regionSelect, options.regions, copy.chooseRegion, selectedRegion);
    regionLabel.appendChild(regionSelect);

    var categoryLabel = node("label", "nmf-field");
    categoryLabel.appendChild(node("span", "nmf-label", copy.category));
    var categorySelect = node("select", "nmf-select");
    categorySelect.setAttribute("aria-label", copy.category || "");
    categorySelect.setAttribute("data-testid", "nmf-category");
    optionList(categorySelect, options.categories, copy.chooseCategory, selectedCategory);
    categoryLabel.appendChild(categorySelect);

    var subcategoryLabel = node("label", "nmf-field");
    subcategoryLabel.appendChild(node("span", "nmf-label", copy.subcategory));
    var subcategorySelect = node("select", "nmf-select");
    subcategorySelect.setAttribute("aria-label", copy.subcategory || "");
    subcategorySelect.setAttribute("data-testid", "nmf-subcategory");
    optionList(subcategorySelect, [], copy.chooseParent, "");
    subcategorySelect.disabled = true;
    subcategoryLabel.appendChild(subcategorySelect);
    var subcategoryError = node("span", "nmf-subcategory-error", copy.subcategoryError);
    subcategoryError.setAttribute("role", "alert");
    subcategoryError.hidden = true;
    var subcategoryRetry = node("button", "nmf-retry", copy.retry);
    subcategoryRetry.type = "button";
    subcategoryRetry.hidden = true;
    subcategoryRetry.addEventListener("click", function () {
      if (typeof options.onSubcategoryRetry === "function") options.onSubcategoryRetry();
    });
    subcategoryLabel.appendChild(subcategoryError);
    subcategoryLabel.appendChild(subcategoryRetry);

    var submit = node("button", "nmf-submit", copy.show);
    submit.type = "submit";
    submit.disabled = !options.allowAll && !(selectedCategory || selectedSubcategory);
    form.appendChild(regionLabel);
    form.appendChild(categoryLabel);
    form.appendChild(subcategoryLabel);
    form.appendChild(submit);
    wrapper.appendChild(form);

    var mapArea = null;
    var mapButtons = [];
    if (options.map && Array.isArray(options.map.regions)) {
      mapArea = node("div", "nmf-map-area");
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", options.map.viewBox || "0 0 100 100");
      svg.setAttribute("role", "group");
      svg.setAttribute("aria-label", copy.region || "");
      svg.classList.add("nmf-map");
      options.map.regions.forEach(function (region) {
        var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", region.d || "");
        path.setAttribute("role", "button");
        path.setAttribute("tabindex", "0");
        path.setAttribute("aria-label", region.name || "");
        path.setAttribute("data-region-id", region.id);
        path.classList.add("nmf-map-region");
        svg.appendChild(path);
        mapButtons.push({ path: path, region: region });
      });
      mapArea.appendChild(svg);
      wrapper.appendChild(mapArea);
    }

    var status = node("div", "nmf-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.setAttribute("aria-atomic", "true");
    if (options.code !== "hu") status.tabIndex = -1;
    wrapper.appendChild(status);
    var results = node("div", "nmf-results");
    results.setAttribute("aria-label", copy.results || "");
    wrapper.appendChild(results);
    root.appendChild(wrapper);

    function syncSelection() {
      regionSelect.value = selectedRegion;
      categorySelect.value = selectedCategory;
      subcategorySelect.value = selectedSubcategory;
      submit.disabled = (!options.allowAll && !(selectedCategory || selectedSubcategory)) || state === "loading" || subcategoryLoading || subcategoryFailed;
      mapButtons.forEach(function (entry) {
        var active = entry.region.id === selectedRegion;
        entry.path.classList.toggle("is-selected", active);
        entry.path.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }
    function clearResults() {
      items = [];
      while (results.firstChild) results.removeChild(results.firstChild);
      status.textContent = "";
    }
    function chooseRegion(id, notify) {
      if (id === selectedRegion) return;
      selectedRegion = id;
      clearResults();
      state = "idle";
      syncSelection();
      if (notify && typeof options.onRegion === "function") options.onRegion(id);
    }
    function chooseCategory(id) {
      if (id === selectedCategory) return;
      selectedCategory = id;
      selectedSubcategory = "";
      clearResults();
      state = "idle";
      syncSelection();
      if (typeof options.onCategory === "function") options.onCategory(id);
    }
    function safeProfileUrl(value) {
      if (typeof value !== "string" || !value.trim()) return null;
      try {
        var base = global.location && global.location.href ? global.location.href : "https://localhost/";
        var parsed = new URL(value, base);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
        if (global.location && parsed.origin !== global.location.origin) return null;
        if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:/i.test(value)) return null;
        return parsed.href;
      } catch (_) { return null; }
    }
    function renderCard(item) {
      var card = node("article", "nmf-card");
      var title = node("h3", "nmf-card-title", item.title);
      var safeUrl = safeProfileUrl(item.profileUrl);
      if (safeUrl) {
        var link = node("a", "nmf-profile-link");
        link.href = safeUrl;
        link.rel = "noopener";
        link.appendChild(title);
        card.appendChild(link);
      } else card.appendChild(title);
      var details = [item.city, item.county, item.category].filter(function (value) {
        return typeof value === "string" && value.trim();
      });
      if (details.length) card.appendChild(node("p", "nmf-card-meta", details.join(" · ")));
      if (typeof item.summary === "string" && item.summary.trim()) {
        card.appendChild(node("p", "nmf-card-summary", item.summary));
      }
      return card;
    }
    function setState(nextState, nextItems, emptyCopy) {
      if (!alive) return;
      state = nextState;
      items = Array.isArray(nextItems) ? nextItems : [];
      while (results.firstChild) results.removeChild(results.firstChild);
      status.textContent = "";
      if (state === "loading") status.textContent = copy.loading || "";
      else if (state === "error") {
        status.textContent = copy.error || "";
        var retry = node("button", "nmf-retry", copy.retry);
        retry.type = "button";
        retry.addEventListener("click", function () {
          if (typeof options.onSubmit === "function") options.onSubmit();
        });
        results.appendChild(retry);
      } else if (state === "empty") status.textContent = emptyCopy || copy.empty || "";
      else if (state === "notLaunched") status.textContent = copy.notLaunched || "";
      else if (state === "ready") {
        var resultCopy = copy.results || "";
        status.textContent = resultCopy.indexOf("{count}") >= 0
          ? resultCopy.replace(/\{count\}/g, String(items.length))
          : String(items.length) + " " + resultCopy;
        items.forEach(function (item) { results.appendChild(renderCard(item || {})); });
      }
      syncSelection();
    }

    regionSelect.addEventListener("change", function () { chooseRegion(regionSelect.value, true); });
    categorySelect.addEventListener("change", function () { chooseCategory(categorySelect.value); });
    subcategorySelect.addEventListener("change", function () {
      selectedSubcategory = subcategorySelect.value;
      clearResults();
      state = "idle";
      syncSelection();
      if (typeof options.onSubcategory === "function") options.onSubcategory(selectedSubcategory);
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if ((!options.allowAll && !selectedCategory && !selectedSubcategory) || submit.disabled) return;
      if (typeof options.onSubmit === "function") options.onSubmit();
    });
    mapButtons.forEach(function (entry) {
      function select() { chooseRegion(entry.region.id, true); }
      entry.path.addEventListener("click", select);
      entry.path.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select();
        }
      });
    });
    syncSelection();

    return {
      setRegion: function (id) {
        if (!alive) return;
        chooseRegion(id || "", false);
      },
      setCategory: function (id) {
        if (!alive || selectedCategory === id) return;
        selectedCategory = id || "";
        selectedSubcategory = "";
        clearResults();
        state = "idle";
        syncSelection();
      },
      setSubcategories: function (list, selected, loading, error) {
        if (!alive) return;
        subcategoryLoading = !!loading;
        subcategoryFailed = !!error;
        subcategories = Array.isArray(list) ? list : [];
        selectedSubcategory = subcategories.some(function(row){return row.id === selected;}) ? selected : "";
        subcategorySelect.replaceChildren();
        var caption = loading ? copy.loading :
          error ? copy.subcategoryError : subcategories.length ? copy.allSubcategories : copy.noSubcategories;
        optionList(subcategorySelect, subcategories, caption, selectedSubcategory);
        var isSubDisabled = !!(loading || error || !subcategories.length);
        subcategorySelect.disabled = isSubDisabled;
        if (!isSubDisabled) {
          subcategorySelect.removeAttribute("disabled");
          Array.from(subcategorySelect.options).forEach(function (opt) { opt.disabled = false; opt.removeAttribute("disabled"); });
        }
        subcategoryError.hidden = !error;
        subcategoryRetry.hidden = !error;
        syncSelection();
      },
      setState: setState,
      destroy: function () {
        if (!alive) return;
        alive = false;
        if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
      }
    };
  }

  global.NetworkMapFinderView = global.NetworkMapFinderView || {};
  global.NetworkMapFinderView.create = create;
})(window);
/* Modernise existing public master filters without replacing React-owned nodes,
   releasing paused profiles, or changing any country catalogue. */
(function () {
  "use strict";
  var active = null;
  var labels = {
    hu:["Alkategória keresése","Keresési szempontok mentve","Az alkategóriák nem tölthetők be. Újrapróbálkozás"],
    de:["Unterkategorie suchen","Suchkriterien gespeichert","Unterkategorien konnten nicht geladen werden. Erneut versuchen"],
    at:["Unterkategorie suchen","Suchkriterien gespeichert","Unterkategorien konnten nicht geladen werden. Erneut versuchen"],
    nl:["Zoek een vakrichting","Zoekcriteria opgeslagen","Vakrichtingen konden niet geladen worden. Opnieuw proberen"],
    hr:["Pretražite potkategorije","Kriteriji pretraživanja spremljeni","Potkategorije nisu dostupne. Pokušajte ponovno"],
    si:["Poiščite podkategorijo","Iskalni pogoji shranjeni","Podkategorij ni mogoče naložiti. Poskusite znova"],
    ba:["Pretražite potkategorije","Kriteriji pretrage spremljeni","Potkategorije nisu dostupne. Pokušajte ponovo"],
    me:["Pretražite potkategorije","Kriterijumi pretrage sačuvani","Potkategorije nisu dostupne. Pokušajte ponovo"],
    mk:["Пребарајте поткатегорија","Критериумите се зачувани","Поткатегориите не се достапни. Обидете се повторно"],
    "rs-lat":["Pretražite potkategorije","Kriterijumi pretrage sačuvani","Potkategorije nisu dostupne. Pokušajte ponovo"],
    "rs-cyr":["Претражите поткатегорије","Критеријуми претраге сачувани","Поткатегорије нису доступне. Покушајте поново"],
    ro:["Căutați o subcategorie","Criteriile de căutare au fost salvate","Subcategoriile nu sunt disponibile. Reîncercați"],
    pl:["Szukaj podkategorii","Kryteria wyszukiwania zapisane","Podkategorie są niedostępne. Spróbuj ponownie"],
    it:["Cerca una sottocategoria","Criteri di ricerca salvati","Sottocategorie non disponibili. Riprova"]
  };
  function params() {
    var p=new URLSearchParams(location.search);
    if(location.hash.includes("?"))new URLSearchParams(location.hash.split("?")[1]).forEach((v,k)=>p.set(k,v));
    return p;
  }
  function cleanup() {
    if(!active)return;
    active.abort?.abort();
    active.owned.forEach(n=>n.remove());
    active.originals.forEach(n=>delete n.dataset.nmfMasterNative);
    active.form?.removeEventListener("submit",active.submit,true);
    active.resets?.forEach(button=>button.removeEventListener("click",active.reset,true));
    document.documentElement.removeAttribute("data-nmf-search-stable");
    active=null;
  }
  function field(select) {return select.closest("label") || select.closest(".master-search__field,.country-search-field,.country-filter-field") || select.parentElement;}
  function scan(config, transport) {
    var route=(location.hash||location.pathname).split("?")[0].replace(/\/+$/,"");
    if(!/(?:^|\/)(?:szakmesterek[^/]*|vakmensen|handwerker|meister|fachleute|masters-search|majstori|мајстори|meșteri|mesteri|fachowcy)$/.test(route)){cleanup();return;}
    var candidates=[...document.querySelectorAll("main select")].filter(s=>!s.closest("[data-nmf-owned],.network-map-finder"));
    var scored=candidates.map(select=>({select,score:[...select.options].filter(o=>config.categories.some(c=>String(c.id)===o.value||NetworkMapFinderCore.normalize(c.name)===NetworkMapFinderCore.normalize(o.textContent))).length})).sort((a,b)=>b.score-a.score);
    var parent=scored[0]?.score>2?scored[0].select:null;
    if(!parent){cleanup();return;}
    if(parent.closest("[data-independent-master-filter]")){cleanup();return;}
    if(active?.parent===parent&&active.config===config)return;
    cleanup();
    var child=candidates.find(s=>s!==parent&&/subcategor|subcategory|vakrichting|potkategor|podkategor/i.test((s.id||"")+" "+(s.dataset.testid||"")+" "+s.getAttribute("aria-label")));
    if(!child)child=candidates[candidates.indexOf(parent)+1];
    if(!child)return;
    var words=labels[config.locale]||labels[config.code],p=params(),originals=[field(parent),field(child)],owned=[];
    function cloneField(original, originalSelect) {
      var clone=original.cloneNode(true);clone.dataset.nmfOwned="true";
      clone.removeAttribute("data-nmf-master-native");
      var select=clone.querySelector("select");select.disabled=false;select.id="nmf-master-"+owned.length;
      select.dataset.testid=owned.length?"select-subcategory-modern":"select-category-modern";
      clone.querySelectorAll("button,[role=alert],.master-search__subcategory-error").forEach(n=>n.remove());
      if(clone.tagName==="LABEL")clone.htmlFor=select.id;
      else clone.querySelector("label")?.setAttribute("for",select.id);
      original.before(clone);owned.push(clone);return {root:clone,select};
    }
    originals.forEach(n=>n.dataset.nmfMasterNative="true");
    var main=cloneField(originals[0],parent),sub=cloneField(originals[1],child);
    document.querySelectorAll('main input[autocomplete="street-address"],main input[data-testid*="street"]').forEach(input=>{
      var row=field(input);row.dataset.nmfMasterNative="true";originals.push(row);
    });
    var input=document.createElement("input");input.type="search";input.className="nmf-child-query";
    input.placeholder=words[0];input.setAttribute("aria-label",words[0]);input.dataset.testid="input-subcategory-search";
    sub.select.before(input);
    var status=document.createElement("p");status.className="nmf-master-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
    sub.root.append(status);
    var retry=document.createElement("button");retry.type="button";retry.className="nmf-retry";retry.textContent=config.copy.retry;retry.hidden=true;sub.root.append(retry);
    var form=parent.closest("form"),button=document.createElement("button");
    button.type="button";button.className="nmf-submit";button.textContent=config.copy.show;button.dataset.testid="button-search-modern";
    sub.root.append(button);
    var category=p.get("category")||p.get("vakgebied")||parent.value;
    main.select.value=[...main.select.options].some(o=>o.value===category)?category:"";
    var instance=active={parent,config,originals,owned,form,main,sub,status,input,button,rows:[],child:null};
    document.documentElement.dataset.nmfSearchStable="true";
    function parentId(){var option=main.select.selectedOptions[0];return config.categories.find(c=>String(c.id)===main.select.value||NetworkMapFinderCore.normalize(c.name)===NetworkMapFinderCore.normalize(option?.textContent))?.id||main.select.value;}
    function persist() {
      var q=params(),url=new URL(location.href),chosen=instance.child;
      ["category","subcategory","subcategoryParent","vakgebied","vakrichting","vakrichtingParent","subcategorie","straat","street","utca"].forEach(k=>q.delete(k));
      if(main.select.value)q.set("category",main.select.value);
      if(chosen){q.set("subcategory",config.code==="hu"?chosen.slug:chosen.id);q.set("subcategoryParent",chosen.parentId);}
      if(config.code==="nl"){if(main.select.value)q.set("vakgebied",main.select.value);if(chosen){q.set("subcategorie",chosen.id);q.set("vakrichtingParent",chosen.parentId);}}
      if(url.hash){url.hash=url.hash.split("?")[0]+(q.size?"?"+q:"");url.search=q.toString();}
      else url.search=q.toString();
      history.replaceState(history.state,"",url);
    }
    function render() {
      if(active!==instance)return;
      var id=parentId(),needle=NetworkMapFinderCore.normalize(input.value);
      var list=instance.rows.filter(r=>(!id||r.parentId===id)&&(!needle||NetworkMapFinderCore.normalize(r.name).includes(needle)));
      sub.select.replaceChildren(new Option(words[0],""));
      list.forEach(r=>{
        var name=r.name,owner=config.categories.find(c=>String(c.id)===r.parentId);
        sub.select.add(new Option(name+(!id&&owner?" — "+owner.name:""),r.key));
      });
      sub.select.value=instance.child?.key||"";
      sub.select.disabled=false;button.disabled=false;
    }
    function apply(event) {
      event?.preventDefault();event?.stopImmediatePropagation();
      persist();
      var q=params(),url=new URL(location.href);
      document.querySelectorAll("main input,main select").forEach(control=>{
        if(control.closest("[data-nmf-owned],[data-nmf-master-native]"))return;
        var id=(control.dataset.testid||"")+" "+control.id;
        var key=/postcode|zip-code/.test(id)?"postcode":/province/.test(id)?"provincie":/county/.test(id)?"region":/city/.test(id)?"city":/keyword|input-search/.test(id)?"q":null;
        if(key){if(control.value.trim())q.set(key,control.value.trim());else q.delete(key);}
      });
      if(url.hash)url.hash=url.hash.split("?")[0]+(q.size?"?"+q:"");url.search=q.toString();history.replaceState(history.state,"",url);
      status.textContent=words[1]+": "+[main.select.selectedOptions[0]?.textContent,instance.child?.name].filter(Boolean).join(" · ");
    }
    instance.submit=apply;form?.addEventListener("submit",apply,true);button.addEventListener("click",apply);
    main.select.addEventListener("change",()=>{if(main.select.value&&instance.child?.parentId!==parentId())instance.child=null;input.value="";render();persist();status.textContent="";});
    sub.select.addEventListener("change",()=>{instance.child=instance.rows.find(r=>r.key===sub.select.value)||null;persist();status.textContent="";});
    input.addEventListener("input",()=>{render();if(instance.child&&!sub.select.value){instance.child=null;persist();}});
    instance.resets=[...document.querySelectorAll('main button[data-testid*="reset"],main button[type="reset"],main .master-search__reset')];
    instance.reset=function(event){
      event.preventDefault();event.stopImmediatePropagation();
      instance.child=null;main.select.value="";input.value="";status.textContent="";render();
      document.querySelectorAll("main input,main select").forEach(control=>{
        if(control.closest("[data-nmf-owned],[data-nmf-master-native]"))return;
        if(control.type==="checkbox"){if(control.checked)control.click();return;}
        var proto=control.tagName==="SELECT"?HTMLSelectElement.prototype:HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto,"value").set.call(control,"");
        control.dispatchEvent(new Event(control.tagName==="SELECT"?"change":"input",{bubbles:true}));
      });
      var url=new URL(location.href),q=params();
      ["region","county","city","postcode","provincie","q","sort"].forEach(k=>q.delete(k));
      url.search=q.toString();if(url.hash)url.hash=url.hash.split("?")[0]+(q.size?"?"+q:"");history.replaceState(history.state,"",url);persist();
    };
    instance.resets.forEach(button=>button.addEventListener("click",instance.reset,true));
    retry.addEventListener("click",load);
    async function load() {
      instance.abort?.abort();instance.abort=new AbortController();sub.select.disabled=true;button.disabled=true;retry.hidden=true;
      try {
        var data;
        if(config.code==="hu"){
          var response=await transport(new URL("php/subcategories.php?all=1",config.publicOrigin),{cache:"no-store",signal:instance.abort.signal});
          if(!response.ok)throw Error("Catalogue unavailable");
          data=await response.json();
          if(!Array.isArray(data)||!data.every(r=>typeof r.parentSlug==="string"&&typeof r.slug==="string"&&typeof r.name==="string"))throw Error("Invalid catalogue");
          instance.rows=data.map(r=>({id:String(r.id),slug:r.slug,parentId:r.parentSlug,name:r.name,key:r.parentSlug+":"+r.slug}));
        }else{
          data=window.NetworkMapFinderSubcategories?.[config.locale];
          if(!Array.isArray(data))throw Error("Missing catalogue");
          instance.rows=data.map(r=>({...r,key:r.parentId+":"+r.id}));
        }
        if(active!==instance||instance.abort.signal.aborted)return;
        var requested=p.get("subcategory")||p.get("subcategorie"),owner=p.get("subcategoryParent")||p.get("vakrichtingParent")||parentId();
        instance.child=instance.rows.find(r=>(r.slug===requested||r.id===requested||r.key===requested)&&(!owner||r.parentId===owner))||null;
        status.textContent="";render();persist();
      }catch(error){if(active!==instance||error.name==="AbortError")return;status.textContent=words[2];retry.hidden=false;}
    }
    load();
  }
  window.NetworkMasterSearchEnhancer={scan,cleanup};
})();

/* HU-only county overview. Existing role-specific searches remain available. */
(function (global) {
  "use strict";
  if (!document.querySelector("[data-hu-map-activity-style]")) {
    var style=document.createElement("style");
    style.dataset.huMapActivityStyle="";
    style.textContent=".hu-map-activity--masters{width:min(100% - 32px,1240px);max-width:1240px;margin:16px auto 24px}.hu-map-activity--masters .network-map-finder{width:100%;box-sizing:border-box;padding:14px}.hu-map-activity--masters .hu-map-activity__overview{display:grid;grid-template-columns:minmax(270px,.82fr) minmax(0,1.18fr);align-items:start;gap:16px}.hu-map-activity--masters .nmf-map-area{width:100%;min-width:0}.hu-map-activity--masters .nmf-map{width:100%;height:clamp(210px,25vw,300px);max-height:300px;aspect-ratio:1.8/1;object-fit:contain}.hu-map-activity--masters .hu-map-activity__summary{width:100%;min-width:0;max-height:460px;overflow:auto}.hu-map-activity--masters .hu-map-activity__table{table-layout:fixed}.hu-map-activity--masters .hu-map-activity__table th,.hu-map-activity--masters .hu-map-activity__table td{padding:5px 8px}.hu-map-activity--masters .hu-map-activity__table th{width:auto;text-align:left}.hu-map-activity--masters .hu-map-activity__table td{font-size:14px}.hu-map-activity--masters .hu-map-activity__table caption{text-align:left}.hu-map-activity__master-total{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 12px;margin:0 0 7px;background:#f4f7fa;border-left:4px solid #ef7d22;color:#102b50;font-weight:750}.hu-map-activity__master-total strong{font-size:25px;color:#e46f19;font-variant-numeric:tabular-nums}.hu-map-activity__disclosure{margin:6px 0 10px;color:#596b7c;font-size:12px;line-height:1.45}.hu-map-activity--masters .hu-map-activity__quick-title{margin:8px 0 5px}.hu-map-activity--masters .nmf-form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) auto;align-items:end;gap:8px;margin-top:12px;padding:10px;background:#f7f8f5;border-radius:10px}.hu-map-activity--masters .nmf-form label{min-width:0}.hu-map-activity--masters .nmf-form input,.hu-map-activity--masters .nmf-form select{height:38px;max-width:100%;box-sizing:border-box}.hu-map-activity--masters .hu-map-activity__latest{margin-top:12px;padding-top:10px;border-top:1px solid #dbe2e7}.hu-map-activity--masters .hu-map-activity__latest h3{margin:0 0 4px;font-size:16px;color:#102b50}.hu-map-activity--masters .hu-map-activity__latest-count{margin:0 0 7px;color:#64748b;font-size:12px}.hu-map-activity--masters .hu-map-activity__latest-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 12px;margin:0;padding:0;list-style:none}.hu-map-activity--masters .hu-map-activity__latest-list li{display:grid;gap:2px;min-width:0;padding:6px 8px;border-radius:8px;background:#f7f8f5;font-size:12px}.hu-map-activity--masters .hu-map-activity__latest-list strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#102b50}.hu-map-activity--masters .hu-map-activity__latest-list span,.hu-map-activity--masters .hu-map-activity__latest-list time{color:#64748b}.hu-map-activity--masters .nmf-map svg{width:100%;height:100%;max-height:100%;object-fit:contain}@media(max-width:720px){.hu-map-activity--masters{width:calc(100% - 24px);margin:10px auto 18px}.hu-map-activity--masters .network-map-finder{padding:10px}.hu-map-activity--masters .hu-map-activity__overview{grid-template-columns:1fr;gap:10px}.hu-map-activity--masters .nmf-map{height:220px;max-height:220px;aspect-ratio:1.5/1}.hu-map-activity--masters .hu-map-activity__summary{max-height:none}.hu-map-activity--masters .nmf-form{grid-template-columns:repeat(2,minmax(0,1fr))}.hu-map-activity--masters .hu-map-activity__latest-list{grid-template-columns:1fr}}";
    style.textContent += ".hu-map-activity--masters .nmf-form{grid-template-columns:minmax(130px,.8fr) minmax(145px,.9fr) minmax(110px,.65fr) minmax(170px,1.1fr) minmax(170px,1.1fr) auto}.hu-map-activity--masters .nmf-category-count{display:block;margin-top:4px;color:#536779;font-size:11px;line-height:1.25}.hu-map-activity--masters .nmf-category-count:empty{display:none}@media(max-width:1050px){.hu-map-activity--masters .nmf-form{grid-template-columns:repeat(3,minmax(0,1fr))}.hu-map-activity--masters .nmf-submit{grid-column:1/-1}}@media(max-width:720px){.hu-map-activity--masters .nmf-form{grid-template-columns:repeat(2,minmax(0,1fr))}}";
    style.textContent += "[data-hu-master-search-integrated]>.hu-map-activity--masters{width:100%;max-width:none!important;margin:0;box-sizing:border-box}.master-search__panel[data-hu-master-search-integrated]>.hu-map-activity--masters>.network-map-finder{border:0;border-radius:0;box-shadow:none;background:transparent}.master-search__panel>[data-hu-master-search-legacy]{display:none!important}";
    style.textContent += '[data-hu-map-activity] .nmf-map-region{fill:#93c5fd;fill-opacity:1!important;opacity:1!important}[data-hu-map-activity] .nmf-map-region.is-selected{fill:#1e3a8a!important}[data-hu-map-activity] .nmf-map-region:hover,[data-hu-map-activity] .nmf-map-region:focus-visible,[data-hu-map-react] svg path[role="button"]:hover,[data-hu-map-react] svg path[role="button"]:focus-visible{fill:#f97316!important;fill-opacity:1!important;opacity:1!important}[data-hu-map-activity] .hu-map-activity__table,[data-hu-map-activity] .hu-map-activity__table th,[data-hu-map-activity] .hu-map-activity__table td,[data-hu-map-activity] .hu-map-activity__table a{color:#102b50!important;opacity:1!important}';
    style.textContent += '[data-hu-map-react] svg path[aria-pressed="true"]{fill:#1e3a8a!important}[data-hu-map-react] svg circle{fill:#1e3a8a}';
    style.textContent += '.master-search [data-hu-master-summary-compact]{align-self:start;min-height:0;max-height:none;overflow:visible}.master-search [data-hu-master-summary-compact] .hu-map-activity__summary{padding:0;max-height:none;overflow:visible;font-size:13px}.master-search [data-hu-master-summary-compact] .hu-map-activity__latest{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 8px;padding:7px 10px}.master-search [data-hu-master-summary-compact] .hu-map-activity__latest h3{margin:0;font-size:13px}.master-search [data-hu-master-summary-compact] .hu-map-activity__latest-count{margin:0;font-size:20px;font-weight:800;color:#bd5d2b}.master-search [data-hu-master-summary-compact] .hu-map-activity__table caption{padding:6px 8px;font-size:13px}.master-search [data-hu-master-summary-compact] .hu-map-activity__table th,.master-search [data-hu-master-summary-compact] .hu-map-activity__table td{padding:6px 8px;font-size:13px;line-height:1.25}.master-search [data-hu-master-summary-compact] .hu-map-activity__status:empty{display:none}';
    style.textContent += '.master-search .hu-map-activity--masters .nmf-form{grid-template-columns:repeat(6,minmax(0,1fr)) auto;align-items:start}.hu-map-activity--masters .hu-map-county-count{fill:#102b50;font:800 26px system-ui,sans-serif;stroke:#fff;stroke-width:5px;paint-order:stroke;stroke-linejoin:round;text-anchor:middle;dominant-baseline:central;pointer-events:none}@media(max-width:1100px){.master-search .hu-map-activity--masters .nmf-form{grid-template-columns:repeat(3,minmax(0,1fr))}.master-search .hu-map-activity--masters .nmf-submit{grid-column:1/-1}}@media(max-width:650px){.master-search .hu-map-activity--masters .nmf-form{grid-template-columns:repeat(2,minmax(0,1fr))}}';
    style.textContent += '.master-search[data-hu-map-replaces-intro]{width:100%;max-width:none;box-sizing:border-box}.master-search[data-hu-map-replaces-intro]>[data-hu-master-search-slot]{width:100%;max-width:none;margin:0;padding:0;box-sizing:border-box}.master-search[data-hu-map-replaces-intro]>[data-hu-master-search-slot]>.hu-map-activity--masters,.master-search[data-hu-map-replaces-intro]>[data-hu-master-search-slot]>.hu-map-activity--masters>.network-map-finder{width:100%;max-width:none;margin:0;box-sizing:border-box}';
    style.textContent += '.master-search[data-hu-map-replaces-intro]>[data-hu-master-search-slot]>.hu-map-activity--masters{width:100%!important;max-width:none!important;margin:0!important}.master-search[data-hu-map-replaces-intro]>[data-hu-master-search-slot]>.hu-map-activity--masters>.network-map-finder{width:100%!important;max-width:none!important;margin:0!important}';
    document.head.appendChild(style);
  }
  var mapBasePath=document.currentScript&&document.currentScript.src ? new URL("../",document.currentScript.src).pathname.replace(/\/$/,"") : "";
  var active = null, feed = null, feedTime = 0, pending = null;
  var searchSnapshot = null;
  var huCategoryCatalog = null, huCategoryCatalogPending = null;
  var masterPath = "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
  var jobPath = "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok";
  var categoryPath = "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
  function node(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function params() {
    if (location.hash.startsWith("#/")) {
      return new URLSearchParams(location.hash.includes("?") ? location.hash.split("?")[1] : "");
    }
    var result = new URLSearchParams(location.search);
    if (location.hash.includes("?")) new URLSearchParams(location.hash.split("?")[1]).forEach(function (v, k) { result.set(k, v); });
    return result;
  }
  function huCategoryId(config, value) {
    var exact=config.categories.find(function(item){return item.id===value;});
    if(exact)return exact.id;
    var aliases=config.categories.filter(function(item){return (item.aliases||[]).includes(value);});
    return aliases.length===1 ? aliases[0].id : value;
  }
  function route() {
    var path=(location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0];
    if(mapBasePath&&(path===mapBasePath||path.indexOf(mapBasePath+"/")===0))path=path.slice(mapBasePath.length);
    return path.replace(/\/$/, "")||"/";
  }
  function lookup(config, value) {
    var normalized = global.NetworkMapFinderCore.normalize(value);
    return config.map.regions.find(function (r) {
      return [r.id, r.name].concat(r.aliases || []).some(function (s) { return global.NetworkMapFinderCore.normalize(s) === normalized; });
    }) || null;
  }
  function recentApprovedMasters(rows, now) {
    var cutoff=now-7*24*60*60*1000;
    return rows.filter(function(row){
      if(row.kind!=="master"||row.isTest||row.isFictional||row.isRealMember===false||row.countInRealStatistics===false)return false;
      var date=Date.parse(row.firstPublishedAt||row.publishedAt||row.approvedAt||"");
      return Number.isFinite(date)&&date>=cutoff&&date<=now;
    }).sort(function(a,b){
      return (Date.parse(b.firstPublishedAt||b.publishedAt||b.approvedAt||"")||0)-(Date.parse(a.firstPublishedAt||a.publishedAt||a.approvedAt||"")||0);
    });
  }
  function link(path, county, selection) {
    var url = new URL(location.href);
    if(url.pathname==="/munka-feladas.php")url.pathname="/";
    var q = new URLSearchParams();
    if (county) q.set("county", county);
    if (selection && selection.category) q.set("category", selection.category);
    if (selection && selection.subcategory) q.set("subcategory", selection.subcategory);
    if (selection && selection.categoryGroup) q.set("categoryGroup", selection.categoryGroup);
    if (selection && selection.postcode) q.set("postcode", selection.postcode);
     if (selection && selection.company) q.set("company", selection.company);
    url.search = "";
    url.hash = path + (q.size ? "?" + q : "");
    return url.href;
  }
  function save(instance) {
    var q = params(), region = lookup(instance.config, instance.region);
    q.delete("region");
    if (region) q.set("county", region.name); else q.delete("county");
    if (instance.category) q.set("category", instance.category); else q.delete("category");
    if (instance.subcategory) q.set("subcategory", instance.subcategory); else q.delete("subcategory");
    if (instance.categoryGroup) q.set("categoryGroup", instance.categoryGroup); else q.delete("categoryGroup");
    if (instance.postcode) q.set("postcode", instance.postcode); else q.delete("postcode");
     if (instance.company) q.set("company", instance.company); else q.delete("company");
    q.delete("subcategoryParent");
    var url = new URL(location.href);
    if (url.hash.startsWith("#/")) {
      url.hash = url.hash.split("?")[0] + (q.size ? "?" + q : "");
      ["county","region","category","subcategory","subcategoryParent","categoryGroup","postcode","company"].forEach(function (key) { url.searchParams.delete(key); });
    } else url.search = q.toString();
    if (url.href !== location.href) history.replaceState(history.state, "", url);
  }
  function summarizeMasterRows(rows,regions,normalize) {
    var aliases=new Map(),keys=new Map(),countyCounts=new Map(),cityCounts=new Map(),leadingCities=new Map();
    regions.forEach(function(region){
      [region.id,region.name].concat(region.aliases||[]).forEach(function(name){aliases.set(normalize(name),region.id);});
    });
    function countyKey(value){
      var raw=String(value||"");
      if(!keys.has(raw)){var key=normalize(raw);keys.set(raw,aliases.get(key)||key);}
      return keys.get(raw);
    }
    function cityKey(value){
      var key=normalize(value);
      return key.indexOf("budapest")===0 ? "budapest" : key;
    }
    rows.forEach(function(row){
      var county=countyKey(row.county);
      countyCounts.set(county,(countyCounts.get(county)||0)+1);
      if(!row.city)return;
      var cities=cityCounts.get(county);
      if(!cities){cities=new Map();cityCounts.set(county,cities);}
      var key=cityKey(row.city),city=cities.get(key);
      if(!city){city={city:key==="budapest"?"Budapest":row.city,count:0};cities.set(key,city);}
      city.count++;
    });
    var compare=new Intl.Collator("hu").compare;
    cityCounts.forEach(function(cities,county){
      var leader=null;
      cities.forEach(function(city){
        if(!leader||city.count>leader.count||city.count===leader.count&&compare(city.city,leader.city)<0)leader=city;
      });
      leadingCities.set(county,leader);
    });
    return {countyKey:countyKey,cityKey:cityKey,countyCounts:countyCounts,cityCounts:cityCounts,leadingCities:leadingCities};
  }
  function countyMapFill(ratio,selected) {
    if(selected)return "#1e3a8a";
    var value=Math.max(0,Math.min(1,Number(ratio)||0));
    return "rgb("+Math.round(147-value*117)+","+Math.round(197-value*139)+","+Math.round(253-value*115)+")";
  }
  function countyCountPosition(path,occupied) {
    var box=path.getBBox(),svg=path.ownerSVGElement,point=svg.createSVGPoint();
    var fallback=null;
    for(var y of [.5,.4,.6,.3,.7,.2,.8,.1,.9])for(var x of [.5,.4,.6,.3,.7,.2,.8,.1,.9]){
      point.x=box.x+box.width*x;point.y=box.y+box.height*y;
      if(!path.isPointInFill||path.isPointInFill(point)){
        if(!fallback)fallback={x:point.x,y:point.y};
        if(!(occupied||[]).some(function(p){return Math.abs(p.x-point.x)<84&&Math.abs(p.y-point.y)<36;}))return {x:point.x,y:point.y};
      }
    }
    return fallback;
  }
  function ensureCountyCounts(instance) {
    if(!instance.map)return;
    var svg=instance.map.querySelector("svg");if(!svg)return;
    if(!instance.countyLabels){
      instance.countyLabels=new Map();
      instance.countyCountLayer=document.createElementNS("http://www.w3.org/2000/svg","g");
      instance.countyCountLayer.setAttribute("aria-hidden","true");
      instance.countyCountLayer.style.pointerEvents="none";
      svg.appendChild(instance.countyCountLayer);
    }
    if(instance.countyLabels.size===instance.config.map.regions.length)return;
    var occupied=Array.from(instance.countyLabels.values()).map(function(label){return {x:Number(label.getAttribute("x")),y:Number(label.getAttribute("y"))};});
    var paths=Array.from(instance.map.querySelectorAll("[data-region-id]")).map(function(path){var box=path.getBBox();return {path:path,area:box.width*box.height};}).sort(function(a,b){return a.area-b.area;});
    paths.forEach(function(entry){
      var path=entry.path;
      var id=path.getAttribute("data-region-id");if(instance.countyLabels.has(id))return;
      var position=countyCountPosition(path,occupied);if(!position)return;
      occupied.push(position);
      var label=document.createElementNS("http://www.w3.org/2000/svg","text"),region=lookup(instance.config,id);
      label.setAttribute("x",position.x);label.setAttribute("y",position.y);
      label.setAttribute("class","hu-map-county-count");
      label.dataset.huCountyCount=id;label.dataset.countyName=region ? region.name : id;
      label.textContent="…";instance.countyCountLayer.appendChild(label);
      instance.countyLabels.set(id,label);
    });
  }
  function masterSummaryRows(aggregate,recent,regions,countyStats,region) {
    if(region){
      var cities=recent.cityCounts.get(recent.countyKey(region.name));
      return countyStats ? countyStats.largestCities.slice(0,5).map(function(city){
        var entry=cities&&cities.get(recent.cityKey(city.city));
        return {city:city.city,count:entry ? entry.count : 0};
      }) : [];
    }
    return regions.map(function(county){
      var leader=aggregate.leadingCities.get(aggregate.countyKey(county.name));
      return {county:county.name,city:leader ? leader.city : "",count:leader ? leader.count : 0};
    }).filter(function(row){return row.count>0;}).sort(function(a,b){
      return b.count-a.count||a.county.localeCompare(b.county,"hu");
    }).slice(0,4);
  }
  function render(instance) {
    if (active !== instance) return;
    var region = lookup(instance.config, instance.region);
    if(!instance.isMaster)instance.caption.textContent=region ? region.name : "Magyarország összesen";
    instance.clear.hidden = !region;
    if (instance.isMaster) {
      var stats = feed && feed.masterStats;
      var snapshot = searchSnapshot && searchSnapshot.path === route() ? searchSnapshot : null;
      if(!instance.masterAggregate||instance.masterAggregateSnapshot!==snapshot){
        instance.masterAggregate=summarizeMasterRows(snapshot ? snapshot.rows : [],instance.config.map.regions,global.NetworkMapFinderCore.normalize);
        instance.masterAggregateSnapshot=snapshot;
        instance.masterHasTests=!!snapshot&&snapshot.rows.some(function(row){return row.kind==="platform"||row.isTest||row.isFictional||row.countInRealStatistics===false;});
        instance.masterDemoOnly=!!snapshot&&snapshot.rows.length>0&&snapshot.rows.every(function(row){return row.kind==="platform"||row.isTest||row.isFictional||row.countInRealStatistics===false;});
      }
      var aggregate=instance.masterAggregate;
      var minute=Math.floor(Date.now()/60000);
      if(!instance.masterRecentAggregate||instance.masterRecentSnapshot!==snapshot||instance.masterRecentMinute!==minute){
        instance.masterRecentRows=recentApprovedMasters(snapshot ? snapshot.rows : [],Date.now());
        instance.masterRecentAggregate=summarizeMasterRows(instance.masterRecentRows,instance.config.map.regions,global.NetworkMapFinderCore.normalize);
        instance.masterRecentSnapshot=snapshot;instance.masterRecentMinute=minute;
      }
      var recent=instance.masterRecentAggregate;
      instance.latestCount.textContent=!snapshot ? "…" : Number(region ? recent.countyCounts.get(recent.countyKey(region.name))||0 : instance.masterRecentRows.length).toLocaleString("hu-HU");
      instance.caption.textContent=region ? region.name+(region.name==="Budapest" ? "" : " · 5 legnépesebb település") : (instance.masterDemoOnly ? "Bemutatóhirdetések · 0 regisztrált mesterprofil" : "Legtöbb hirdetés"+(instance.masterHasTests ? " · próbákkal" : ""));
      ensureCountyCounts(instance);
      function sameCounty(a,b) {
        return aggregate.countyKey(a)===aggregate.countyKey(b);
      }
      function countForCounty(county) {
        return snapshot ? aggregate.countyCounts.get(aggregate.countyKey(county))||0 : null;
      }
      var countyStats = stats && stats.counties.find(function (r) {
        return lookup(instance.config, r.county) && lookup(instance.config, r.county).id === (region && region.id);
      });
      while (instance.masterBody.firstChild) instance.masterBody.removeChild(instance.masterBody.firstChild);
      var rows = snapshot ? masterSummaryRows(aggregate,recent,instance.config.map.regions,countyStats,region) : null;
      if (rows) rows.forEach(function (r) {
        var tr=node("tr"), th=node("th","",region||sameCounty(r.county,r.city) ? r.city : r.county + " · " + r.city), td=node("td","",Number(r.count).toLocaleString("hu-HU"));
        th.scope="row"; tr.append(th,td); instance.masterBody.appendChild(tr);
      });
      if(snapshot && instance.map) {
        var values=instance.config.map.regions.map(function(c){return countForCounty(c.id)||0;});
        var max=Math.max(1,...(values||[]));
        instance.map.querySelectorAll("[data-region-id]").forEach(function(path,index){
          var id=path.getAttribute("data-region-id"),count=countForCounty(id)||0,ratio=count/max;
          var fill=countyMapFill(ratio,region&&sameCounty(region.name,id));
          if(path.dataset.huMapFill!==fill){path.style.fill=fill;path.dataset.huMapFill=fill;}
          var label=instance.countyLabels&&instance.countyLabels.get(id),display=Number(count).toLocaleString("hu-HU");
          if(label&&label.textContent!==display)label.textContent=display;
          if(path.dataset.huFilteredCount!==String(count)){
            path.dataset.huFilteredCount=String(count);
            path.setAttribute("aria-description",display+" szűrt hirdetés");
            var title=path.querySelector("title"),r=lookup(instance.config,id);
            if(title)title.textContent=(r ? r.name : id)+": "+display+" hirdetés";
          }
        });
      }
      instance.root.dataset.huSearchSnapshotReady = snapshot ? "true" : "false";
      instance.status.textContent = instance.error ? "A hirdetési összesítés nem érhető el. Próbálja újra." : !snapshot ? "A szűrt térképadatok betöltése…" : !stats ? "A népességi településlista betöltése…" : "";
      instance.retry.hidden = !instance.error;
      return;
    }
    var values = feed && (region ? feed.counties.find(function (r) { return r.county === region.name; }) : feed.totals);
    instance.status.textContent = instance.error ? "Az összesítés nem tölthető be. Próbálja újra." : !values ? "Összesítés betöltése…" : "";
    instance.retry.hidden = !instance.error;
    instance.cells.forEach(function (cell) {
      var text = instance.error ? "Nem elérhető" : values ? Number(values[cell.type]).toLocaleString("hu-HU") : "…";
      if (cell.value.textContent !== text) cell.value.textContent = text;
      cell.anchor.href = link(cell.path, region && region.name);
    });
  }
  function load(instance) {
    instance.error = false;
    render(instance);
    if (feed && Date.now() - feedTime < 30000 && (!instance.isMaster || feed.masterStats)) return Promise.resolve(feed);
    if (!pending) pending = instance.fetch(new URL("php/map-activity.php", instance.config.publicOrigin), {cache:"no-store",credentials:"same-origin"})
      .then(function (r) { if (!r.ok) throw Error("Map counts unavailable"); return r.json(); })
      .then(function (data) {
        var valid = function (r) { return r && ["masters","workers","jobs"].every(function (k) { return Number.isSafeInteger(r[k]) && r[k] >= 0; }); };
        var masterRoute = [masterPath,"/szakmesterek"].includes(instance.path);
        var masterValid = !masterRoute || data && data.masterStats &&
          Number.isSafeInteger(data.masterStats.total) && data.masterStats.total >= 0 &&
          Number.isSafeInteger(data.masterStats.new24h) && data.masterStats.new24h >= 0 &&
          Number.isSafeInteger(data.masterStats.demoTotal) && data.masterStats.demoTotal >= 0 &&
          typeof data.masterStats.generatedAt === "string" &&
          data.masterStats.populationSource && typeof data.masterStats.populationSource.url === "string" &&
          typeof data.masterStats.populationSource.date === "string" &&
          Array.isArray(data.masterStats.counties) &&
          instance.config.map.regions.every(function (r) {
            var c=data.masterStats.counties.find(function (v) { return lookup(instance.config,v.county) && lookup(instance.config,v.county).id===r.id; });
            return c && Number.isSafeInteger(c.total) && c.total>=0 &&
              (c.leadingCity===null || c.leadingCity && typeof c.leadingCity.city==="string" && Number.isSafeInteger(c.leadingCity.count) && c.leadingCity.count>=0) &&
              Array.isArray(c.largestCities) && c.largestCities.length===(lookup(instance.config,c.county).name==="Budapest"?1:5) &&
              c.largestCities.every(function (city) { return typeof city.city==="string" && Number.isSafeInteger(city.population) && city.population>=0 && Number.isSafeInteger(city.count) && city.count>=0; });
          });
        if (!data || !valid(data.totals) || !Array.isArray(data.counties) || !masterValid ||
            !instance.config.map.regions.every(function (r) { return data.counties.some(function (v) { return v.county === r.name && valid(v); }); }))
          throw Error("Invalid public map counts");
        feed = data; feedTime = Date.now(); return data;
      }).finally(function () { pending = null; });
    return pending.then(function () { if (active === instance) { instance.error = false; render(instance); } })
      .catch(function () { feed = null; feedTime = 0; if (active === instance) { instance.error = true; render(instance); } });
  }
  function syncNative(instance, county, force) {
    // Synchronize real existing filters, never registration or arbitrary category inputs.
    var candidates = Array.from(document.querySelectorAll("select")).filter(function (s) {
      return !s.closest("[data-hu-map-activity],header,footer") && s.getClientRects().length &&
        Array.from(s.options).filter(function (o) { return !!lookup(instance.config,o.value || o.textContent.trim()); }).length >= 15;
    });
    var changed=false;
    function set(s,option) {
      if(!option || s.value===option.value)return;
      changed=true;
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(s,option.value);
      s.dispatchEvent(new Event("input",{bubbles:true}));
      s.dispatchEvent(new Event("change",{bubbles:true}));
    }
    candidates.forEach(function (s) {
      var wanted=lookup(instance.config,county);
      var option = Array.from(s.options).find(function (o) {
        var actual=lookup(instance.config,o.value || o.textContent.trim());
        return wanted ? actual && actual.id===wanted.id : o.value==="";
      });
      set(s,option);
    });
    var ready=candidates.length>0;
    if(instance.path==="/munka-feladas.php"){
      var input=document.querySelector('main form:not(.nmf-form) input[name="county"]');
      if(input){
        ready=true;
        if(input.value!==county){
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(input,county);
          input.dispatchEvent(new Event("input",{bubbles:true}));
          input.dispatchEvent(new Event("change",{bubbles:true}));
          changed=true;
        }
      }
    }
    if([masterPath,"/szakmesterek"].includes(instance.path)){
      var all=Array.from(document.querySelectorAll("select")).filter(function(s){return !s.closest("[data-hu-map-activity],header,footer")&&s.getClientRects().length;});
      ["category","subcategory"].forEach(function(key){
        var desired=instance[key];
        if(!desired)return;
        var category=instance.config.categories.find(function(r){return r.id===desired;});
        var controls=all.filter(function(s){return candidates.indexOf(s)<0 && Array.from(s.options).some(function(o){return o.value===desired || key==="category"&&category&&o.textContent.trim()===category.name;});});
        if(!controls.length)ready=false;
        controls.forEach(function(s){set(s,Array.from(s.options).find(function(o){return o.value===desired || key==="category"&&category&&o.textContent.trim()===category.name;}));});
      });
    }
    save(instance);
    if(changed||force){
      global.dispatchEvent(new CustomEvent("szakmester:county-selected", {detail:{county:county}}));
      global.dispatchEvent(new PopStateEvent("popstate", {state:history.state}));
    }
    return ready;
  }
  function choose(instance, id) {
    instance.region = id || "";
    instance.view.setRegion(instance.region);
    save(instance);
    instance.lastHref = location.href;
    render(instance);
    var region = lookup(instance.config, instance.region);
    syncNative(instance, region ? region.name : "",true);
  }
  var sharedHuSubcategoriesPromise = null;
  function fetchHuSubcategoriesOnce(instance, attempt) {
    var url = new URL("php/subcategories.php?all=1", instance.config.publicOrigin);
    return instance.fetch(url, {cache:"no-store", headers:{Accept:"application/json"}})
      .then(function (r) { if (!r.ok) throw Error("Subcategories unavailable"); return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows) || !rows.every(function (r) { return r && typeof r.parentSlug === "string" && typeof r.slug === "string" && typeof r.name === "string"; })) throw Error("Invalid subcategories");
        return rows;
      })
      .catch(function (err) {
        if (attempt < 1) {
          return new Promise(function (resolve) { setTimeout(resolve, 350); }).then(function () {
            return fetchHuSubcategoriesOnce(instance, attempt + 1);
          });
        }
        throw err;
      });
  }
  function categoryTokensFor(instance, category) {
    var set = new Set();
    if (!category) return set;
    set.add(String(category));
    var matched = (instance.config.categories || []).find(function (c) {
      return String(c.id) === String(category) || (c.aliases || []).map(String).includes(String(category));
    });
    if (matched) {
      set.add(String(matched.id));
      (matched.aliases || []).forEach(function (a) { set.add(String(a)); });
    }
    return set;
  }
  function huGroupForCategory(instance, categoryId) {
    if (!categoryId || !huCategoryCatalog) return "";
    var tokens = categoryTokensFor(instance, categoryId);
    var row = huCategoryCatalog.find(function (item) {
      return tokens.has(String(item.slug)) || tokens.has(String(item.id));
    });
    return row && ["haz","auto","egyeb"].includes(row.group) ? row.group : "";
  }
  function children(instance, restore) {
    if (!instance.children) {
      if (!sharedHuSubcategoriesPromise) {
        sharedHuSubcategoriesPromise = fetchHuSubcategoriesOnce(instance, 0).catch(function (e) {
          sharedHuSubcategoriesPromise = null;
          throw e;
        });
      }
      instance.children = sharedHuSubcategoriesPromise.catch(function (e) { instance.children = null; throw e; });
    }
    instance.view.setSubcategories([], "", true, false);
    var category = instance.category,group=instance.categoryGroup||"";
    return instance.children.then(function (rows) {
      if (active !== instance || category !== instance.category || group !== (instance.categoryGroup||"")) return;
      var catTokens = categoryTokensFor(instance, category);
      var allowedParents=new Set(group ? huMapCategoryIds(instance,group).map(String) : []);
      var options = rows.filter(function (r) { return category ? catTokens.has(String(r.parentSlug)) : !group || allowedParents.has(String(r.parentSlug)); })
        .map(function (r) { return {id:category ? r.slug : r.parentSlug + ":" + r.slug,name:r.name,parentId:r.parentSlug}; });
      instance.childOptions = options;
      instance.subcategory = options.some(function (r) { return r.id === restore; }) ? restore : "";
      instance.view.setSubcategories(options, instance.subcategory, false, false);
      save(instance);
      instance.lastHref = location.href;
      instance.subcategorySelect?.dispatchEvent(new Event("change",{bubbles:true}));
    }).catch(function () { if (active === instance) instance.view.setSubcategories([], "", false, true); });
  }
  function loadHuCategoryCatalog(instance) {
    if (huCategoryCatalog) return Promise.resolve(huCategoryCatalog);
    if(!global.__huMasterCategoryCatalogPromise)global.__huMasterCategoryCatalogPromise=instance.fetch(new URL("data/categories.json",instance.config.publicOrigin),{cache:"no-store"})
      .then(function(response){if(!response.ok)throw Error("HU category catalogue unavailable");return response.json();})
      .catch(function(error){global.__huMasterCategoryCatalogPromise=null;throw error;});
    if (!huCategoryCatalogPending) huCategoryCatalogPending = global.__huMasterCategoryCatalogPromise.then(function(rows){
        if(!Array.isArray(rows)||!rows.every(function(row){return row&&typeof row.group==="string"&&typeof row.slug==="string"&&typeof row.name==="string"&&typeof row.isActive==="boolean";}))throw Error("Invalid HU category catalogue");
        huCategoryCatalog=rows.filter(function(row){return row.isActive&&["haz","auto","egyeb"].includes(row.group);});
        return huCategoryCatalog;
      }).catch(function(error){huCategoryCatalogPending=null;throw error;});
    return huCategoryCatalogPending;
  }
  function canonicalHuCategories(config, rows) {
    var byId=new Map();
    rows.forEach(function(row){
      var id=String(row.id);
      if(!Number.isInteger(row.id)||!row.slug||byId.has(id))throw Error("Ambiguous HU category identity");
      byId.set(id,row);
    });
    return config.categories.map(function(option){
      var ids=[option.id].concat(option.aliases||[]).map(String);
      var matches=Array.from(byId.values()).filter(function(row){return ids.includes(String(row.id));});
      if(matches.length>1)throw Error("Ambiguous HU map category identity");
      if(!matches.length)return option;
      var slug=matches[0].slug;
      return Object.assign({},option,{id:slug,aliases:Array.from(new Set([option.id,slug].concat(option.aliases||[])))});
    });
  }
  function huMapCategoryIds(instance, group) {
    if(!huCategoryCatalog)return [];
    return huCategoryCatalog.filter(function(item){return !group||item.group===group;}).map(function(item){
      var tokens=[String(item.id),item.slug,item.name];
      var match=instance.config.categories.find(function(category){
        return [category.id,category.name].concat(category.aliases||[]).some(function(value){
          return tokens.some(function(token){return global.NetworkMapFinderCore.normalize(value)===global.NetworkMapFinderCore.normalize(token);});
        });
      });
      return match&&match.id;
    }).filter(Boolean);
  }
  function applyHuMapGroup(instance, clearIncompatible) {
    if(!instance||!instance.categorySelect||!instance.categoryGroupSelect)return;
    var ids=huMapCategoryIds(instance,instance.categoryGroupSelect.value),allowed=new Set(ids.map(String));
    Array.from(instance.categorySelect.options).forEach(function(option,index){
      var visible=!instance.categoryGroupSelect.value||index===0||allowed.size===0||allowed.has(String(option.value));
      if(option.hidden!==!visible)option.hidden=!visible;
    });
    var selected=instance.categorySelect.value;
    if(clearIncompatible&&selected&&allowed.size&&!allowed.has(String(selected))){
      instance.view.setCategory("");
      instance.category="";
      instance.subcategory="";
      instance.view.setSubcategories([], "", false, false);
      save(instance);
      return true;
    }
    return false;
  }
  function cleanup() {
    if (!active) return;
    if(active.panelResetButton&&active.panelResetHandler)active.panelResetButton.removeEventListener("click",active.panelResetHandler);
    if(active.hostPanel)active.hostPanel.removeAttribute("data-hu-master-search-integrated");
    (active.legacySearchNodes||[]).forEach(function(el){el.removeAttribute("data-hu-master-search-legacy");});
    active.view.destroy(); active.root.remove();
    if (active.original) {
      active.original.hidden = active.originalHidden;
      if (active.originalDisplay) active.original.style.setProperty("display", active.originalDisplay, active.originalPriority);
      else active.original.style.removeProperty("display");
    }
    active = null;
  }
  function scan(config, requestFetch, native) {
    config.map.regions.forEach(function(r){
      if(r.name==="Csongrád"){r.aliases=(r.aliases||[]).concat(["Csongrád","Csongrád-Csanád"]);r.name="Csongrád-Csanád";}
    });
    var path = route(), home = path === "/";
    var supported = home || [masterPath,jobPath,"/allasborze-allashirdetesek-allas-kereses","/szakmesterek","/munkaborze","/munka-feladas.php"].includes(path);
    if (!supported) { cleanup(); return; }
    if (document.querySelector("[data-hu-map-react]")) { cleanup(); return; }
    if (active && (active.path !== path || !active.root.isConnected)) cleanup();
    // Search state uses the approved catalogue's slug, not a historical map alias.
    // Do not add a catalogue request on the trade-description routes.
    if((home||[masterPath,"/szakmesterek",jobPath,"/munkaborze","/allasborze-allashirdetesek-allas-kereses"].includes(path))&&!config.__huCanonicalCategoriesReady){
      if(!config.__huCanonicalCategoriesPending)config.__huCanonicalCategoriesPending=
        loadHuCategoryCatalog({config:config,fetch:requestFetch}).then(function(rows){
          config.categories=canonicalHuCategories(config,rows);
          config.__huCanonicalCategoriesReady=true;
          scan(config,requestFetch,native);
        }).catch(function(error){console.error("Map search category identity:",error.message);});
      return;
    }
    if (active) {
      var selected = lookup(config, params().get("county") || params().get("region") || "");
      if (active.region !== (selected && selected.id || "")) {
        active.region = selected && selected.id || ""; active.view.setRegion(active.region); render(active);
      }
      if(!active.initialSync && active.lastHref !== location.href){
        active.lastHref = location.href;
        var q=params(),nextCategory=huCategoryId(config,q.get("category")||""),nextChild=q.get("subcategory")||"",nextGroup=q.get("categoryGroup")||"",nextPostcode=q.get("postcode")||"",nextCompany=q.get("company")||"";
        if (!nextGroup && nextCategory) { nextGroup = huGroupForCategory(active, nextCategory) || ""; }
        var groupChanged = active.categoryGroup!==nextGroup;
        if(groupChanged){
          active.categoryGroup=nextGroup;
          if(active.categoryGroupSelect){active.categoryGroupSelect.value=nextGroup;}
          applyHuMapGroup(active,false);
        }
        var catChanged = active.category!==nextCategory||active.subcategory!==nextChild;
        if(catChanged){
          active.category=nextCategory;active.subcategory=nextChild;
          active.view.setCategory(nextCategory);
          if(active.categorySelect){active.categorySelect.value=nextCategory;active.categorySelect.dispatchEvent(new Event("change",{bubbles:true}));}
          children(active,nextChild);
        } else if (groupChanged && active.categoryGroupSelect) {
          active.categoryGroupSelect.dispatchEvent(new Event("change",{bubbles:true}));
        }
        if(active.postcode!==nextPostcode){active.postcode=nextPostcode;if(active.postcodeInput){active.postcodeInput.value=nextPostcode;active.postcodeInput.dispatchEvent(new Event("input",{bubbles:true}));}}
        if(active.company!==nextCompany){active.company=nextCompany;if(active.companyInput){active.companyInput.value=nextCompany;active.companyInput.dispatchEvent(new Event("input",{bubbles:true}));}}
      }
      if(!home&&active.initialSync&&syncNative(active,selected ? selected.name : ""))active.initialSync=false;
      return;
    }
    var original = home && (document.querySelector("[data-hu-map-placeholder]") || native && native.svg.closest("section"));
    if (home && !original) return;
    var main = document.querySelector("main") || document.getElementById("root");
    if (!main) return;
    var isMaster = [masterPath,"/szakmesterek"].includes(path);
    var hostPanel = isMaster ? main.querySelector("[data-hu-master-search-slot],.master-search__panel") : null;
    // Wait for the existing search section; never attach to its introductory hero.
    if(isMaster&&!hostPanel)return;
    var root = node("div", "hu-map-activity" + (home ? "" : " hu-map-activity--compact") + (isMaster ? " hu-map-activity--masters" : ""));
    root.dataset.huMapActivity = "";
    var legacySearchNodes=[];
    if(hostPanel){
      Array.from(hostPanel.children).forEach(function(el){
        if(el.matches(".master-search__panel-header"))return;
        if(el.matches("form,.master-search__panel-footer")||el.querySelector("input,select")){
          el.setAttribute("data-hu-master-search-legacy","");
          legacySearchNodes.push(el);
        }
      });
      hostPanel.setAttribute("data-hu-master-search-integrated","");
      if(hostPanel.closest("[data-hu-map-replaces-intro]")){
        root.style.setProperty("width","100%","important");
        root.style.setProperty("max-width","none","important");
        root.style.setProperty("margin","0","important");
      }
      var panelHeader=hostPanel.querySelector(":scope > .master-search__panel-header");
      if(panelHeader)panelHeader.insertAdjacentElement("afterend",root);
      else hostPanel.prepend(root);
    }
    else if(main.querySelector("[data-hu-map-reserve]")){
      root.dataset.huReservedMap="";
      main.querySelector("[data-hu-map-reserve]").replaceWith(root);
    }
    else if (original) original.insertAdjacentElement("beforebegin", root);
    else {
      var heading = main.querySelector("h1");
      var hero = heading && (heading.closest("section") || heading.closest(".container"));
      if (hero && hero !== main) hero.insertAdjacentElement("afterend", root);
      else if(heading)heading.insertAdjacentElement("afterend",root);
      else main.insertBefore(root, main.firstChild);
    }
    var initial = params(), selected = lookup(config, initial.get("county") || initial.get("region") || "");
    var instance = {path:path,config:config,fetch:requestFetch,root:root,original:original,isMaster:isMaster,region:selected && selected.id || "",
      category:huCategoryId(config,initial.get("category") || ""),subcategory:initial.get("subcategory") || "",categoryGroup:initial.get("categoryGroup")||"",postcode:initial.get("postcode")||"",company:initial.get("company")||"",cells:[],error:false,hostPanel:hostPanel,legacySearchNodes:legacySearchNodes,initialSync:!isMaster&&!home&&path!==categoryPath&&(path!=="/munka-feladas.php"||!!selected)};
    if (original) {
      instance.originalHidden = original.hidden;
      instance.originalDisplay = original.style.getPropertyValue("display");
      instance.originalPriority = original.style.getPropertyPriority("display");
      original.hidden = true; original.style.setProperty("display", "none", "important");
    }
    instance.lastHref = location.href;
    active = instance;
    instance.view = global.NetworkMapFinderView.create(root, {
      code:"hu",allowAll:true,map:config.map,regions:config.map.regions,categories:config.categories,
      selectedRegion:instance.region,selectedCategory:instance.category,
      copy:Object.assign({}, config.copy, {title:"Interaktív megyei áttekintő",region:"Megye",chooseRegion:"Összes megye",
        category:"Kategória",chooseCategory:"Minden kategória",subcategory:"Alkategória",chooseParent:"Minden alkategória",
        allSubcategories:"Minden alkategória",noSubcategories:"Nincs alkategória",subcategoryError:"Az alkategóriák nem tölthetők be.",show:"Keresés",retry:"Újrapróbálom"}),
      onRegion:function (id) { choose(instance,id); },
      onCategory:function (id) {
        var previous=(instance.childOptions||[]).find(function(row){return row.id===instance.subcategory;});
        var next=previous&&(!id||previous.parentId===id) ? (id ? previous.id.split(":").pop() : previous.parentId+":"+previous.id.split(":").pop()) : "";
        instance.category=id;instance.subcategory=next;
        if (id && instance.categoryGroupSelect) {
          var matchedGroup = huGroupForCategory(instance, id);
          if (matchedGroup && instance.categoryGroup !== matchedGroup) {
            instance.categoryGroup = matchedGroup;
            instance.categoryGroupSelect.value = matchedGroup;
            applyHuMapGroup(instance, false);
          }
        }
        save(instance);
        instance.lastHref = location.href;
        children(instance,next);
      },
      onSubcategory:function (id) { instance.subcategory=id;save(instance);instance.lastHref=location.href; },
      onSubcategoryRetry:function () { sharedHuSubcategoriesPromise=null;instance.children=null;children(instance,instance.subcategory); },
      onSubmit:function () {
        var option=(instance.childOptions || []).find(function (r) { return r.id===instance.subcategory; });
        var category=instance.category || option && option.parentId || "";
        var sub=instance.subcategory.includes(":") ? instance.subcategory.split(":").slice(1).join(":") : instance.subcategory;
        var region=lookup(config,instance.region);
         location.assign(link(masterPath,region && region.name,{category:category,subcategory:sub,categoryGroup:instance.categoryGroup,postcode:instance.postcode,company:instance.company}));
      }
    });
    var wrapper=root.querySelector(".network-map-finder"), form=root.querySelector(".nmf-form"), map=root.querySelector(".nmf-map-area");
    var overview=node("div","hu-map-activity__overview"), summary=node("div","hu-map-activity__summary");
    instance.map=map;
    if(isMaster){
      var groupLabel=node("label","nmf-field"),groupCaption=node("span","nmf-label","Főkategória");
      instance.categoryGroupSelect=node("select","nmf-select");
      instance.categoryGroupSelect.name="categoryGroup";
      instance.categoryGroupSelect.dataset.huMapFilter="";
      instance.categoryGroupSelect.dataset.testid="master-map-category-group";
      instance.categoryGroupSelect.setAttribute("aria-label","Főkategória");
      [["","Minden főkategória"],["haz","Ház & Lakás"],["auto","Autó & Jármű"],["egyeb","Egyéb szolgáltatások"]].forEach(function(row){
        var option=node("option","",row[1]);option.value=row[0];instance.categoryGroupSelect.appendChild(option);
      });
      instance.categoryGroupSelect.value=instance.categoryGroup;
      groupLabel.append(groupCaption,instance.categoryGroupSelect);
      var postcodeLabel=node("label","nmf-field"),postcodeCaption=node("span","nmf-label","Irányítószám");
      instance.postcodeInput=node("input","nmf-input");
      instance.postcodeInput.type="text";instance.postcodeInput.name="postcode";instance.postcodeInput.inputMode="numeric";
      instance.postcodeInput.maxLength=4;instance.postcodeInput.placeholder="Pl. 1051";instance.postcodeInput.value=instance.postcode;
      instance.postcodeInput.dataset.huMapFilter="";instance.postcodeInput.dataset.testid="master-map-postcode";
      instance.postcodeInput.setAttribute("aria-label","Irányítószám");
      postcodeLabel.append(postcodeCaption,instance.postcodeInput);
      var companyLabel=node("label","nmf-field");
      instance.companyInput=node("input","nmf-input");
      instance.companyInput.type="search";instance.companyInput.name="company";instance.companyInput.maxLength=120;
      instance.companyInput.value=instance.company;instance.companyInput.placeholder="Cégnév vagy névrészlet";
      instance.companyInput.dataset.huMapFilter="";instance.companyInput.dataset.testid="master-map-company";
      instance.companyInput.setAttribute("aria-label","Cégnév");
      companyLabel.append(node("span","nmf-label","Cégnév"),instance.companyInput);
      var categoryLabel=form.querySelector('[data-testid="nmf-category"]')?.closest("label");
      instance.categorySelect=categoryLabel&&categoryLabel.querySelector("select");
      instance.subcategorySelect=form.querySelector('[data-testid="nmf-subcategory"]');
      var regionSelect=form.querySelector(".nmf-field select");
      if(regionSelect){regionSelect.name="county";regionSelect.dataset.huMapFilter="";}
      if(instance.categorySelect){instance.categorySelect.name="category";instance.categorySelect.dataset.huMapFilter="";}
      if(instance.subcategorySelect){instance.subcategorySelect.name="subcategory";instance.subcategorySelect.dataset.huMapFilter="";}
      form.insertBefore(groupLabel,regionSelect ? regionSelect.closest("label") : categoryLabel||form.firstChild);
      var submitButton=form.querySelector('button[type="submit"]');
      form.insertBefore(companyLabel,submitButton);
      form.insertBefore(postcodeLabel,submitButton);
      instance.categoryCount=node("span","nmf-category-count");
      instance.categoryCount.dataset.testid="master-map-category-count";
      instance.categoryCount.dataset.huSelectedCategoryCount="";
      instance.categoryCount.setAttribute("aria-live","polite");
      instance.categoryCount.textContent="A szűrt találatok betöltése…";
      if(categoryLabel)categoryLabel.appendChild(instance.categoryCount);
      instance.categoryGroupSelect.addEventListener("change",function(){
        instance.categoryGroup=instance.categoryGroupSelect.value;
        var cleared=applyHuMapGroup(instance,true);
        if(cleared){instance.category="";instance.subcategory="";}
        children(instance,instance.subcategory);
        save(instance);
      });
      instance.postcodeInput.addEventListener("input",function(){
        var clean=instance.postcodeInput.value.replace(/\D/g,"").slice(0,4);
        if(instance.postcodeInput.value!==clean)instance.postcodeInput.value=clean;
        instance.postcode=clean;save(instance);
      });
      instance.companyInput.addEventListener("input",function(){
        instance.company=instance.companyInput.value;save(instance);
      });
      loadHuCategoryCatalog(instance).then(function(){
        if(active!==instance)return;
        if(instance.category && !instance.categoryGroup && instance.categoryGroupSelect){
          var matchedGroup = huGroupForCategory(instance, instance.category);
          if(matchedGroup){instance.categoryGroup=matchedGroup;instance.categoryGroupSelect.value=matchedGroup;}
        }
        var cleared=applyHuMapGroup(instance,true);
        if(cleared){instance.category="";instance.subcategory="";}
        children(instance,instance.subcategory);
      }).catch(function(){if(active===instance)instance.categoryGroupSelect.dataset.catalogUnavailable="true";});
      applyHuMapGroup(instance,false);
    }
    var table=node("table","hu-map-activity__table");
    instance.caption=node("caption","","Magyarország összesen");table.appendChild(instance.caption);
    var tbody=node("tbody");
    if (isMaster) {
       instance.latest=node("section","hu-map-activity__latest");
       instance.latest.setAttribute("aria-labelledby","hu-map-latest-title");
        var latestTitle=node("h3","","Legújabb hirdetések · 7 nap");
       latestTitle.id="hu-map-latest-title";
        instance.latestCount=node("p","hu-map-activity__latest-count","…");
       instance.latestCount.dataset.testid="hu-seven-day-count";
       instance.latestCount.dataset.huSevenDayCount="";
        instance.latestCount.setAttribute("aria-live","polite");
        instance.latest.append(latestTitle,instance.latestCount);
        summary.appendChild(instance.latest);
       var masterTable=node("table","hu-map-activity__table"),masterCaption=node("caption","","Legtöbb hirdetés");
      instance.caption=masterCaption;
      masterTable.appendChild(masterCaption);
      instance.masterBody=node("tbody");masterTable.appendChild(instance.masterBody);summary.appendChild(masterTable);
    } else [["masters","Összes hirdetés",masterPath],["workers","Összes munkakereső","/allasborze-allashirdetesek-allas-kereses"],["jobs","Összes feltett munka",jobPath]].forEach(function (row) {
      var tr=node("tr"),th=node("th"),a=node("a","",row[1]),td=node("td","","…");
      th.scope="row";th.appendChild(a);tr.append(th,td);tbody.appendChild(tr);
      instance.cells.push({type:row[0],path:row[2],anchor:a,value:td});
    });
    if (!isMaster) { table.appendChild(tbody);summary.appendChild(table); }
    instance.status=node("p","hu-map-activity__status");instance.status.setAttribute("role","status");summary.appendChild(instance.status);
    instance.retry=node("button","nmf-retry","Újrapróbálom");instance.retry.type="button";instance.retry.hidden=true;instance.retry.onclick=function () { feed=null;load(instance); };summary.appendChild(instance.retry);
    instance.clear=node("button","hu-map-activity__clear","Összes megye");instance.clear.type="button";instance.clear.onclick=function () { choose(instance,""); };summary.appendChild(instance.clear);
    var information=node("div","hu-map-activity__information");
    information.dataset.huMasterMapSummary="";
     if(isMaster)information.dataset.huMasterSummaryCompact="";
    information.append(summary);
    overview.append(map,information);wrapper.insertBefore(overview,form);
    var title=node("h3","hu-map-activity__quick-title","Gyorskereső");wrapper.insertBefore(title,form);
    map.querySelectorAll("[data-region-id]").forEach(function (p) {
      var r=lookup(config,p.getAttribute("data-region-id")),title=document.createElementNS("http://www.w3.org/2000/svg","title");
      title.textContent=r ? r.name : "";p.appendChild(title);
    });
    if(hostPanel){
      instance.panelResetButton=hostPanel.querySelector(".master-search__reset");
      instance.panelResetHandler=function(){
        instance.categoryGroupSelect.value="";instance.categoryGroupSelect.dispatchEvent(new Event("change",{bubbles:true}));
        instance.postcodeInput.value="";instance.postcodeInput.dispatchEvent(new Event("input",{bubbles:true}));
        instance.companyInput.value="";instance.companyInput.dispatchEvent(new Event("input",{bubbles:true}));
        choose(instance,"");
      };
      if(instance.panelResetButton)instance.panelResetButton.addEventListener("click",instance.panelResetHandler);
    }
    render(instance);load(instance);children(instance,instance.subcategory);
    if(isMaster&&searchSnapshot&&searchSnapshot.path===route())global.dispatchEvent(new CustomEvent("hu:master-search-snapshot",{detail:searchSnapshot}));
  }
  global.HuMapActivity = {scan:scan,cleanup:cleanup};
  global.addEventListener("hu:master-search-snapshot",function(event){
    var detail=event.detail;
    if(!detail||!Array.isArray(detail.rows))return;
    searchSnapshot=detail;
    if(active&&active.isMaster){
      active.root.dataset.huSearchSnapshotReady="true";
      if(active.categoryCount){
        var selection=detail.filters||{},categorySelected=!!selection.category,groupSelected=!!selection.categoryGroup;
        active.categoryCount.textContent=detail.rows.length.toLocaleString("hu-HU")+" mester "+(categorySelected?"a kiválasztott kategóriában":groupSelected?"a kiválasztott főkategóriában":"a kiválasztott feltételekkel");
      }
      render(active);
    }
  });
  global.addEventListener("focus", function () { if (active) load(active); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && active) load(active); });
})(window);

(function () {
  "use strict";
  var script=document.currentScript;
  if(!script || !script.dataset.site) return;
  if(window.NetworkMapFinderControllerActive)return;
  window.NetworkMapFinderControllerActive=true;
  // Capture the browser transport before older bundles install broad static-fetch mocks.
  var requestFetch=window.fetch.bind(window);
  var base=new URL(script.dataset.base||"../",script.src||location.href),site=script.dataset.site;
  var core=window.NetworkMapFinderCore,configs,current=null,scheduled=false;
  var normalizePath=function(d){return String(d||"").replace(/\s+/g," ").trim();};
  var bound=new WeakMap();
  var knownMapSelectors={
    fachmeister:{map:".fach-home-browse__map",svg:".fach-home-browse__map svg",catalog:".fach-home-browse__catalog",host:".fach-home-browse"},
    werkbijons:{map:".home-category-map-browser__map",svg:".home-category-map-browser__map-content svg",catalog:".home-category-map-browser__catalog",host:".home-category-map-browser"},
    mojmajstor:{map:".country-home-map-panel",svg:".country-home-map svg",catalog:".country-home-category-browser",host:".country-home-map-slot"}
  };
  function query() {
    var params=new URLSearchParams(location.search);
    if(location.hash.includes("?"))new URLSearchParams(location.hash.split("?")[1]).forEach(function(value,key){params.set(key,value);});
    return params;
  }
  function route() {return (location.hash?location.hash.replace(/^#/,"").split("?")[0]:location.pathname.replace(base.pathname,"/")).replace(/\/+$/,"")||"/";}
  function locale() {
    var language=document.documentElement.lang.toLowerCase(),params=query(),r=route();
    if(configs.codes.length===1) return configs.codes[0];
    if(site==="fachmeister") return /^\/at(?:\/|$)/.test(r)?"at":/^\/de(?:\/|$)/.test(r)?"de":null;
    var routes={hrvatska:"hr",srbija:"rs",slovenija:"si",bosna:"ba","crna-gora":"me",makedonija:"mk"};
    var routed=routes[r.split("/")[1]];
    if(routed)return routed==="rs"?(params.get("script")==="cyr"?"rs-cyr":"rs-lat"):routed;
    var code=configs.codes.find(function(c){return language.split("-")[0]===({si:"sl",ba:"bs",me:"cnr",rs:"sr",mk:"mk",hr:"hr"}[c]||c);});
    // Montenegro and Serbia may share an HTML language; the actual map identifies the market.
    if(!code || !findNativeMap(configs.variants[code==="rs"?"rs-lat":code])) {
      code=configs.codes.find(function(c){return !!findNativeMap(configs.variants[c==="rs"?"rs-lat":c]);})||code;
    }
    if(!code) return null;
    if(code==="rs") return params.get("script")==="cyr" || language.indexOf("cyrl")>=0 || /(?:srbija|serbia).*(?:cyr|ciril)/i.test(r)?"rs-cyr":"rs-lat";
    return code;
  }
  function cleanup() {
    if(!current) return;
    current.abort?.abort(); current.subcategoryAbort?.abort(); current.view.destroy(); current.root.remove();
    if(current.masterRoute)document.documentElement.removeAttribute("data-nmf-search-stable");
    restoreCompactCatalog(current);current=null;
  }
  function saveSelection() {
    var params=query();
    if(current.region)params.set("region",current.region);else params.delete("region");
    if(current.category)params.set("category",current.category);else params.delete("category");
    if(current.subcategory)params.set("subcategory",current.subcategory);else params.delete("subcategory");
    if(current.subcategoryParent)params.set("subcategoryParent",current.subcategoryParent);else params.delete("subcategoryParent");
    var url=new URL(location.href);
    if(url.hash) {
      url.hash=url.hash.split("?")[0]+(params.size?"?"+params:"");
      // Older national maps read the outer query, whereas their hash routers read the inner query.
      var outer=new URLSearchParams(url.search);
      ["region","category","subcategory","subcategoryParent"].forEach(function(key){if(params.has(key))outer.set(key,params.get(key));else outer.delete(key);});
      url.search=outer.toString();
    }
    else url.search=params.toString();
    // Keep the existing country route and script/language parameters intact.
    history.replaceState(history.state,"",url);
  }
  function invalidate(refreshNative) {
    current.abort?.abort();current.abort=null;
    current.request=(current.request||0)+1;current.view.setState("idle",[]);saveSelection();
    var instance=current;
    // Existing React map handlers may rewrite the query after their native click listener.
    requestAnimationFrame(function(){
      if(current!==instance)return;
      saveSelection();
      // Refresh URL-driven React props after its native handler, not during event capture.
      if(refreshNative)window.dispatchEvent(new PopStateEvent("popstate",{state:history.state}));
    });
  }
  function regionFromLabels(config,labels) {
    var normalized=(labels||[]).filter(Boolean).map(core.normalize);
    return config.map.regions.find(function(row){
      return [row.id,row.name].concat(row.aliases||[])
        .filter(function(alias){return typeof alias==="string"&&alias.length>1&&!/^\d+$/.test(alias);})
        .some(function(alias){
          var name=core.normalize(alias);
          return normalized.some(function(label){return label===name||label.endsWith(" "+name)||name.endsWith(" "+label);});
        });
    })||null;
  }
  var subcategoryCopy = {
    hu:["Alkategória","Minden alkategória","Minden alkategória","Nincs alkategória","Az alkategóriák nem tölthetők be."],
    de:["Unterkategorie","Zuerst ein Gewerk wählen","Alle Unterkategorien","Keine Unterkategorien","Unterkategorien konnten nicht geladen werden."],
    at:["Unterkategorie","Zuerst ein Gewerk wählen","Alle Unterkategorien","Keine Unterkategorien","Unterkategorien konnten nicht geladen werden."],
    nl:["Vakrichting","Kies eerst een vakgebied","Alle vakrichtingen","Geen vakrichtingen","Vakrichtingen konden niet worden geladen."],
    si:["Podkategorija","Najprej izberite kategorijo","Vse podkategorije","Ni podkategorij","Podkategorij ni mogoče naložiti."],
    hr:["Potkategorija","Prvo odaberite kategoriju","Sve potkategorije","Nema potkategorija","Potkategorije nije moguće učitati."],
    ba:["Potkategorija","Prvo odaberite kategoriju","Sve potkategorije","Nema potkategorija","Potkategorije nije moguće učitati."],
    me:["Potkategorija","Prvo odaberite kategoriju","Sve potkategorije","Nema potkategorija","Potkategorije nije moguće učitati."],
    mk:["Поткатегорија","Прво изберете категорија","Сите поткатегории","Нема поткатегории","Поткатегориите не може да се вчитаат."],
    "rs-lat":["Potkategorija","Prvo izaberite kategoriju","Sve potkategorije","Nema potkategorija","Potkategorije nije moguće učitati."],
    "rs-cyr":["Поткатегорија","Прво изаберите категорију","Све поткатегорије","Нема поткатегорија","Поткатегорије није могуће учитати."],
    ro:["Subcategorie","Alegeți mai întâi o categorie","Toate subcategoriile","Fără subcategorii","Subcategoriile nu au putut fi încărcate."],
    pl:["Podkategoria","Najpierw wybierz kategorię","Wszystkie podkategorie","Brak podkategorii","Nie udało się wczytać podkategorii."]
  };
  var allRegionEmpty={
    hu:"Nincs jóváhagyott nyilvános mesterprofil a kiválasztott feltételekkel.",
    de:"Keine freigegebenen öffentlichen Profile für diese Suchkriterien.",
    at:"Keine freigegebenen öffentlichen Profile für diese Suchkriterien.",
    nl:"Geen goedgekeurde openbare vakmensenprofielen voor deze zoekopdracht.",
    si:"Za te iskalne pogoje ni odobrenih javnih profilov mojstrov.",
    hr:"Nema odobrenih javnih profila majstora za ove kriterije.",
    ba:"Nema odobrenih javnih profila majstora za ove kriterije.",
    me:"Nema odobrenih javnih profila majstora za ove kriterijume.",
    mk:"Нема одобрени јавни профили на мајстори за овие критериуми.",
    "rs-lat":"Nema odobrenih javnih profila majstora za ove kriterijume.",
    "rs-cyr":"Нема одобрених јавних профила мајстора за ове критеријуме.",
    ro:"Nu există profiluri publice aprobate pentru aceste criterii.",
    pl:"Brak zatwierdzonych publicznych profili dla tych kryteriów."
  };
  async function loadSubcategories(instance, selected) {
    instance.subcategoryAbort?.abort();
    var category=instance.category;
    instance.subcategories=[];
    instance.subcategoryLoading=true;
    instance.subcategoryError=false;
    instance.view.setSubcategories([], "", true, false);
    var abort=new AbortController();instance.subcategoryAbort=abort;
    try {
      var rows;
      if(instance.config.code==="hu") {
        var url=new URL("php/subcategories.php",instance.config.publicOrigin);
        url.searchParams.set("all","1");
        var response=await requestFetch(url,{cache:"no-store",signal:abort.signal,headers:{Accept:"application/json"}});
        if(!response.ok)throw Error("Subcategory service unavailable");
        var data=await response.json();
        if(!Array.isArray(data)||!data.every(function(row){return row&&typeof row.parentSlug==="string"&&typeof row.slug==="string"&&typeof row.name==="string";}))
          throw Error("Invalid subcategory catalogue");
        rows=data.filter(function(row){return !category||row.parentSlug===category;}).map(function(row){var parent=instance.config.categories.find(function(p){return p.id===row.parentSlug;});return {id:category?row.slug:row.parentSlug+":"+row.slug,parentId:row.parentSlug,name:row.name+(!category&&parent?" — "+parent.name:""),aliases:[row.slug,String(row.id),row.name]};});
      } else {
        var catalogue=window.NetworkMapFinderSubcategories?.[instance.config.locale];
        if(!Array.isArray(catalogue))throw Error("Missing country subcategories");
        rows=catalogue.filter(function(row){return !category||row.parentId===category;});
      }
      if(abort.signal.aborted||current!==instance||instance.category!==category)return;
      instance.subcategories=rows;
      instance.subcategoryLoading=false;
      var chosen=rows.find(function(row){return row.id===selected||row.parentId===instance.subcategoryParent&&(row.aliases||[]).includes(selected);});
      instance.subcategory=chosen?.id||"";
      instance.subcategoryParent=chosen?.parentId||"";
      instance.view.setSubcategories(rows,instance.subcategory,false,false);
      saveSelection();
    } catch(error) {
      if(abort.signal.aborted||current!==instance||instance.category!==category)return;
      instance.subcategoryLoading=false;instance.subcategoryError=true;
      instance.view.setSubcategories([],"",false,true);
    }
  }
  function mapLabels(element) {
    return [element.getAttribute("aria-label"),element.querySelector?.("title")?.textContent,
      element.querySelector?.("span:not([aria-hidden])")?.textContent,element.textContent].filter(Boolean);
  }
  function layoutDefinition(config) {
    if(config.code==="hu")return null;
    var selectors=knownMapSelectors[site];
    if(!selectors)return null;
    var map=document.querySelector(selectors.map),host=document.querySelector(selectors.host),catalog=document.querySelector(selectors.catalog);
    return map&&host&&catalog&&host.contains(catalog)?{map:map,host:host,catalog:catalog}:null;
  }
  var catalogSelectors={
    fachmeister:{grid:".fach-home-browse__grid",card:".fach-home-browse__card",title:".fach-home-browse__title"},
    mojmajstor:{grid:".country-home-category-browser__grid",card:".country-home-category-card",title:".country-home-category-card__title"},
    werkbijons:{grid:".home-category-map-browser__grid",card:".home-category-map-browser__card",title:".home-category-map-browser__title"}
  };
  var compactCopy={
    de:["Alle anzeigen","Weniger anzeigen"],at:["Alle anzeigen","Weniger anzeigen"],
    si:["Prikaži vse","Prikaži manj"],hr:["Prikaži sve","Prikaži manje"],
    ba:["Prikaži sve","Prikaži manje"],me:["Prikaži sve","Prikaži manje"],
    mk:["Прикажи сè","Прикажи помалку"],"rs-lat":["Prikaži sve","Prikaži manje"],
    "rs-cyr":["Прикажи све","Прикажи мање"],nl:["Toon alle vakgebieden","Toon minder"]
  };
  function categorySlug(value) {
    try {value=decodeURIComponent(String(value||""));} catch (_) {}
    return core.normalize(value).replace(/[^\p{L}\p{N}]/gu,"");
  }
  function associateHomeTradeLinks(instance,definition) {
    var selectors=catalogSelectors[site];
    if(!selectors||!definition?.catalog)return;
    definition.catalog.querySelectorAll(selectors.title).forEach(function(link){
      if(link.getAttribute("data-nmf-category"))return;
      var categories=instance.config.categories||[],href=link.getAttribute("href")||link.href||"";
      var path="",params=new URLSearchParams();
      try {var parsed=new URL(href,location.href);path=parsed.pathname;params=parsed.searchParams;} catch (_) {}
      var directId=params.get("category")||params.get("vakgebied")||"";
      var direct=directId&&categories.filter(function(row){return String(row.id)===directId;});
      var segments=path.split("/").filter(Boolean);
      var tail=categorySlug(segments[segments.length-1]||"");
      var bySlug=tail&&categories.filter(function(row){
        return [row.id,row.name].concat(row.aliases||[]).some(function(value){return categorySlug(value)===tail;});
      });
      var label=categorySlug(link.textContent||"");
      var byName=label&&categories.filter(function(row){return categorySlug(row.name)===label;});
      var matches=direct?.length===1?direct:bySlug?.length===1?bySlug:byName?.length===1?byName:[];
      if(matches.length===1)link.setAttribute("data-nmf-category",String(matches[0].id));
    });
  }
  function applyCompactCatalog(instance) {
    var definition=layoutDefinition(instance.config),selectors=catalogSelectors[site];
    if(!definition||!selectors)return;
    var catalog=definition.catalog,grid=catalog.querySelector(selectors.grid);
    instance.compactCatalog=catalog;instance.compactHost=definition.host;
    // Native home components render the same selector directly. Never override
    // their own React state or duplicate their Show-all control.
    if(catalog.hasAttribute("data-compact-native")) {
      definition.host.classList.add("nmf-compact-home");
      associateHomeTradeLinks(instance,definition);
      return;
    }
    catalog.classList.add("nmf-compact-catalog");
    definition.host.classList.add("nmf-compact-home");
    associateHomeTradeLinks(instance,definition);
    if(!grid)return;
    var active=catalog.querySelector('[role="tab"][aria-selected="true"]');
    var groupKey=active?.textContent?.trim()||"";
    if(instance.compactGroup!==groupKey){instance.compactGroup=groupKey;instance.compactExpanded=false;}
    var cards=Array.from(grid.querySelectorAll(selectors.card));
    cards.forEach(function(card,index){
      card.dataset.nmfCompactHidden="true";
      card.hidden=!instance.compactExpanded&&index>=8;
    });
    var button=catalog.querySelector("[data-nmf-show-all]");
    var labels=compactCopy[instance.config.locale]||compactCopy[instance.config.code]||compactCopy.de;
    if(cards.length<=8) {
      button?.remove();return;
    }
    if(!button) {
      button=document.createElement("button");button.type="button";
      button.className="nmf-show-all";button.dataset.nmfShowAll="true";
      grid.insertAdjacentElement("afterend",button);
    }
    var label=instance.compactExpanded?labels[1]:labels[0];
    if(button.textContent!==label)button.textContent=label;
    var expanded=instance.compactExpanded?"true":"false";
    if(button.getAttribute("aria-expanded")!==expanded)button.setAttribute("aria-expanded",expanded);
  }
  function restoreCompactCatalog(instance) {
    if(!instance)return;
    instance.compactCatalog?.classList.remove("nmf-compact-catalog");
    instance.compactHost?.classList.remove("nmf-compact-home");
    instance.compactCatalog?.querySelectorAll("[data-nmf-compact-hidden]").forEach(function(card){
      card.hidden=false;delete card.dataset.nmfCompactHidden;
    });
    instance.compactCatalog?.querySelector("[data-nmf-show-all]")?.remove();
  }
  function applyCompactRegionLists(instance) {
    var definition=layoutDefinition(instance.config);
    if(!definition)return;
    var locale=instance.config.locale||instance.config.code;
    var labels={
      nl:["Toon alle provincies","Verberg provincies"],
      de:["Alle Bundesländer anzeigen","Bundesländer verbergen"],
      at:["Alle Bundesländer anzeigen","Bundesländer verbergen"]
    }[locale]||["Show all regions","Hide regions"];
    function collapse(content,insertBefore,count) {
      if(!content||content.closest?.("details")||content.dataset.nmfDisclosureReady==="true")return;
      var id=content.id||("nmf-region-list-"+instance.config.code+"-"+(content.dataset.nmfRegionList||"items"));
      content.id=id;
      content.dataset.nmfDisclosureReady="true";
      content.hidden=true;
      var button=document.createElement("button");
      button.type="button";button.className="nmf-region-disclosure";
      button.dataset.nmfRegionDisclosure="true";
      button.setAttribute("aria-controls",id);
      button.setAttribute("aria-expanded","false");
      button.textContent=labels[0]+" ("+count+")";
      button.addEventListener("click",function(){
        var expanded=button.getAttribute("aria-expanded")!=="true";
        button.setAttribute("aria-expanded",expanded?"true":"false");
        content.hidden=!expanded;
        button.textContent=labels[expanded?1:0]+" ("+count+")";
      });
      insertBefore.parentNode.insertBefore(button,insertBefore);
    }
    if(site==="werkbijons") {
      definition.map.querySelectorAll(".netherlands-map__province-list").forEach(function(list){
        var panel=list.closest(".netherlands-map__province-panel");
        if(panel&&!panel.matches("details"))collapse(list,list,instance.config.map.regions.length);
      });
    }
    if(site==="fachmeister") {
      definition.map.querySelectorAll("table").forEach(function(table){
        var heading=table.previousElementSibling;
        if(!heading||!/Bundesländer/i.test(heading.textContent)||table.closest("details"))return;
        collapse(table,table,instance.config.map.regions.length);
      });
    }
  }
  function handleCompactClick(event) {
    if(!current?.compactCatalog)return;
    var target=event.target?.nodeType===3?event.target.parentElement:event.target;
    var more=target?.closest?.("[data-nmf-show-all]");
    if(more&&current.compactCatalog.contains(more)) {
      event.preventDefault();event.stopPropagation();
      current.compactExpanded=!current.compactExpanded;applyCompactCatalog(current);return;
    }
    var tab=target?.closest?.('[role="tab"]');
    if(tab&&current.compactCatalog.contains(tab)) {
      current.compactExpanded=false;
      requestAnimationFrame(function(){if(current)applyCompactCatalog(current);});
    }
  }
  function handleHomeTradeClick(event) {
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    var target=event.target?.nodeType===3?event.target.parentElement:event.target;
    var link=target?.closest?.("a[data-nmf-category]");
    if(!link||link.target==="_blank"||link.hasAttribute?.("download")||!current)return;
    var categoryId=String(link.getAttribute("data-nmf-category")||"");
    var category=current.config.categories.find(function(row){return String(row.id)===categoryId;});
    if(!category||!current.region)return;
    event.preventDefault();
    event.stopPropagation();
    current.abort?.abort();
    current.category=category.id;
    current.subcategory="";
    current.view.setRegion(current.region);
    current.view.setCategory(current.category);
    saveSelection();
    var instance=current;
    loadSubcategories(instance,"").then(function(){
      if(current===instance&&instance.category===category.id)return submit();
    }).then(function(){
      if(current!==instance)return;
      var status=instance.root.querySelector(".nmf-status")||instance.root;
      status.focus?.({preventScroll:true});
    });
  }
  function findNativeMap(config) {
    if(!config.map) return null;
    var paths=new Map();
    config.map.regions.forEach(function(region){region.units.forEach(function(d){paths.set(normalizePath(d),region.id);});});
    var found=null,definition=layoutDefinition(config),known=knownMapSelectors[site];
    var candidates=definition&&known?Array.from(document.querySelectorAll(known.svg)):[];
    // Exact boundary matching stays preferred. Limit the fallback to the known
    // national-map component so unrelated SVG controls can never become regions.
    (candidates.length?candidates:Array.from(document.querySelectorAll("svg"))).forEach(function(svg){
      if(found||svg.closest(".network-map-finder"))return;
      var shapes=Array.from(svg.querySelectorAll("path[d]")).filter(function(shape){return paths.has(normalizePath(shape.getAttribute("d")));});
      if(shapes.length>=Math.min(3,config.map.regions.length)) found={svg,shapes,paths};
      else if(definition&&known&&svg.matches(known.svg)) {
        var idMap=new WeakMap(),fallback=[];
        if(site==="mojmajstor") {
          var groups=Array.from(svg.children).filter(function(child){return child.tagName.toLowerCase()==="g"&&child.querySelector("path[role='button']");});
          var valid=groups.length===config.map.regions.length&&groups.every(function(group,index){
            var groupPaths=Array.from(group.querySelectorAll("path[role='button']"));
            var expected=config.map.regions[index].units.length;
            if(groupPaths.length!==expected)return false;
            groupPaths.forEach(function(shape){idMap.set(shape,config.map.regions[index].id);fallback.push(shape);});
            return true;
          });
          if(!valid)fallback=[];
        } else {
          Array.from(svg.querySelectorAll("path[role='button'],path[aria-label]")).forEach(function(shape){
            var region=regionFromLabels(config,mapLabels(shape));
            if(region){idMap.set(shape,region.id);fallback.push(shape);}
          });
        }
        if(fallback.length>=Math.min(3,config.map.regions.length)) {
          found={svg:svg,shapes:fallback,paths:paths,ids:idMap};
        }
      }
    });
    if(found) {
      found.ids=found.ids||new WeakMap();
      var targets=new Set();
      found.shapes.forEach(function(shape){
        var parent=shape.closest?.('[role="button"]');
        var target=parent&&found.svg.contains(parent)?parent:shape;
        var id=found.ids.get(shape)||paths.get(normalizePath(shape.getAttribute("d")));
        if(id){found.ids.set(target,id);targets.add(target);}
      });
      found.shapes=Array.from(targets);
      // Region list buttons are read only inside the known country's map component.
      var buttonScope=definition&&known?definition.map:found.svg.parentElement;
      (buttonScope?buttonScope.querySelectorAll("button[aria-pressed]"):[]).forEach(function(button){
        if(button.closest?.(".network-map-finder"))return;
        var region=regionFromLabels(config,mapLabels(button));
        if(region&&!targets.has(button)){found.ids.set(button,region.id);found.shapes.push(button);targets.add(button);}
      });
    }
    return found;
  }
  async function submit() {
    if(!current)return;
    var instance=current,config=instance.config;
    var region=config.map.regions.find(function(row){return row.id===instance.region;});
    var category=config.categories.find(function(row){return row.id===instance.category;});
    if((!category&&!instance.subcategory)||instance.subcategoryLoading||instance.subcategoryError)return;
    var subcategory=instance.subcategories?.find(function(row){return row.id===instance.subcategory;});
    if(instance.subcategory&&!subcategory)return;
    var effectiveCategory=category||(subcategory&&config.categories.find(function(row){return row.id===subcategory.parentId;}));
    if(!effectiveCategory)return;
    if(config.prelaunch){instance.view.setState("notLaunched",[]);return;}
    instance.abort?.abort();instance.abort=new AbortController();
    var request=++instance.request;
    instance.view.setState("loading",[]);
    try {
      var live=new URL(config.publicOrigin);
      var hosted=base.hostname.replace(/^www\./,"")===live.hostname.replace(/^www\./,"");
      // The preview reads the real, public Loopia approval feed, never seeded preview people.
      var url=new URL("php/map-master-search.php",hosted?base:live);url.searchParams.set("country",config.code);
      if(region)url.searchParams.set("region",instance.region);
      url.searchParams.set("category",effectiveCategory.id);
      if(subcategory)url.searchParams.set("subcategory",subcategory.id);
      var response=await requestFetch(url,{cache:"no-store",headers:{Accept:"application/json"},signal:instance.abort.signal});
      if(!response.ok)throw Error("Public search unavailable");
      var rows=core.validateFeed(await response.json(),config.code);
      if(current!==instance||instance.request!==request)return;
      var items=core.filterMasters(rows,region,effectiveCategory,subcategory);
      instance.view.setState(items.length?"ready":"empty",items,region?null:allRegionEmpty[config.locale]||allRegionEmpty[config.code]);
    } catch(error) {
      if(error.name!=="AbortError"&&current===instance&&instance.request===request)instance.view.setState("error",[]);
    }
  }
  function bindNative(instance) {
    if(!instance.native)return;
    instance.native.shapes.forEach(function(shape){
      var previous=bound.get(shape);
      if(previous?.instance===instance)return;
      if(previous){shape.removeEventListener("click",previous.click,true);shape.removeEventListener("keydown",previous.key);}
      function select(event) {
        if(current!==instance)return;
        instance.lastClick={shape:shape,time:event.timeStamp};
        var id=instance.native.ids.get(shape);
        // Existing maps may toggle a selected region off.
        // Some old maps OR a stale URL prop with local state in aria-pressed.
        instance.region=instance.region===id?"":id;
        instance.view.setRegion(instance.region);invalidate(true);
      }
      shape.addEventListener("click",select,true);
      function key(event){
        if(shape.tagName.toLowerCase()!=="button"&&(event.key==="Enter"||event.key===" ")) {
          if(instance.lastClick?.shape===shape && instance.lastClick.time>=event.timeStamp && instance.lastClick.time-event.timeStamp<50)return;
          // Observe the original handler once; an accessibility bridge may dispatch a click.
          var before=instance.request;
          requestAnimationFrame(function(){
            if(current!==instance||before!==instance.request)return;
            var id=instance.native.ids.get(shape);
            instance.region=instance.region===id?"":id;
             instance.view.setRegion(instance.region);invalidate(true);
          });
        }
      }
      shape.addEventListener("keydown",key);
      bound.set(shape,{instance:instance,click:select,key:key});
    });
  }
  function chooseRegion(instance,id) {
    if(current!==instance)return;
    var shape=instance.native?.shapes.find(function(s){return instance.native.ids.get(s)===(id||instance.region);});
    var already=instance.region===id;
    if(shape&&!already) {
      if(!id&&site==="werkbijons") {
        // The Dutch map has both URL-driven and local selection. After reload,
        // clicking the URL-selected province clears its prop but SELECTS the
        // previously empty local state. Escape clears that local state without
        // running the parent click handler; invalidate clears the URL prop.
        shape.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));
      } else if(id||shape.getAttribute("aria-pressed")==="true") {
        shape.dispatchEvent(new MouseEvent("click",{bubbles:true}));
      }
    }
    instance.region=id;invalidate(true);
  }
  function scan() {
    scheduled=false;
    // Older public category heroes rendered a line-break tag as literal text.
    // Normalize only their caption, without interpreting HTML or changing data.
    document.querySelectorAll(".country-public-art > span").forEach(function(caption) {
      if(caption.children.length===0 && /<br\s*\/?>/i.test(caption.textContent)) {
        caption.textContent=caption.textContent.replace(/<br\s*\/?>/gi,"\n");
        caption.style.whiteSpace="pre-line";
      }
    });
    if(!configs)return;
    var key=locale(),config=configs.variants[key];
    if(config)window.NetworkMasterSearchEnhancer?.scan(config,requestFetch);
    if(config && config.code==="hu" && window.HuMapActivity) {
      cleanup();
      window.HuMapActivity.scan(config,requestFetch,findNativeMap(config));
      return;
    }
    if(!config || !config.map || !config.categories.length) {cleanup();return;}
    var native=findNativeMap(config),r=route();
    var masterRoute=site==="mojmajstor"&&/^\/(?:majstori|szakmesterek)$/.test(r);
    // Mount only beside a real existing home map, or on a prelaunch home with no map.
    if(!native && !masterRoute && !(config.prelaunch && r==="/")) {cleanup();return;}
    if(current && (current.config!==config || !document.body.contains(current.root)))cleanup();
    if(current) {
      current.native=native;bindNative(current);applyCompactCatalog(current);applyCompactRegionLists(current);return;
    }
    var mount=document.createElement("div");mount.dataset.unifiedMapSearch=config.code;
    if(masterRoute) {
      var main=document.querySelector("main");
      var button=[...(main?.querySelectorAll("button")||[])].find(function(item){return /^\s*Pretraži\s*$/i.test(item.textContent||"");});
      var panel=button?.closest(".max-w-3xl");
      if(!panel)return;
      panel.insertAdjacentElement("afterend",mount);
      mount.className="nmf-master-balkan";
      document.documentElement.dataset.nmfSearchStable="true";
    } else if(native) {
      var known=knownMapSelectors[site],home=known&&document.querySelector(known.host);
      if(home)home.insertAdjacentElement("afterend",mount);
      else {
        var section=native.svg.closest("section");
        var container=section?.querySelector(".container")||section;
        if(!container)return;
        container.appendChild(mount);
      }
    } else {
      var hero=document.querySelector(".hero");
      if(!hero)return;
      hero.insertAdjacentElement("afterend",mount);
    }
    var params=query(),region=params.get("region")||params.get("county")||"",category=params.get("category")||"";
    var regionOption=config.map.regions.find(function(row){return [row.id,row.name].concat(row.aliases||[]).map(core.normalize).includes(core.normalize(region));});
    current={config:config,native:native,root:mount,masterRoute:masterRoute,region:regionOption?.id||"",
      category:config.categories.some(function(row){return row.id===category;})?category:"",
       subcategory:params.get("subcategory")||"",subcategoryParent:params.get("subcategoryParent")||"",subcategories:[],request:0};
    var instance=current;
    applyCompactCatalog(instance);
    applyCompactRegionLists(instance);
    var copy=Object.assign({},config.copy),childCopy=subcategoryCopy[config.locale]||subcategoryCopy[config.code];
    ["subcategory","chooseParent","allSubcategories","noSubcategories","subcategoryError"].forEach(function(key,index){copy[key]=childCopy[index];});
    instance.view=window.NetworkMapFinderView.create(mount,{
      code:config.code,copy:copy,regions:config.map.regions,categories:config.categories,selectedRegion:instance.region,
       selectedCategory:instance.category,map:native||masterRoute?null:config.map,
      onRegion:function(id) {
        chooseRegion(instance,id);
      },
      onCategory:function(id){if(current===instance){instance.category=id;instance.subcategory="";instance.subcategoryParent="";invalidate();loadSubcategories(instance,"");}},
      onSubcategory:function(id){if(current===instance){instance.subcategory=id;instance.subcategoryParent=instance.subcategories.find(function(row){return row.id===id;})?.parentId||"";invalidate();}},
      onSubcategoryRetry:function(){loadSubcategories(instance,instance.subcategory);},
      onSubmit:submit
    });
    loadSubcategories(instance,instance.subcategory);
    if(!native&&!masterRoute&&config.map.source) {
      var credit=document.createElement("small"),source=document.createElement("a"),license=document.createElement("a");
      credit.className="nmf-map-credit";
      source.textContent="geoBoundaries";source.href=config.map.source.url;source.target="_blank";source.rel="noopener noreferrer";
      license.textContent=config.code==="pl"?"ODbL 1.0":config.code==="it"?"CC BY 3.0":"CC BY 4.0";
      license.href=config.code==="pl"?"https://opendatacommons.org/licenses/odbl/1-0/":"https://creativecommons.org/licenses/by/"+(config.code==="it"?"3.0":"4.0")+"/";
      license.target="_blank";license.rel="noopener noreferrer";
      credit.append(source,document.createTextNode(" · "),license);mount.appendChild(credit);
    }
    bindNative(instance);
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan);}}
  requestFetch(new URL("data/map-finder-config.json",base),{cache:"no-store"})
    .then(function(response){if(!response.ok)throw Error("Search configuration unavailable");return response.json();})
    .then(function(data){if(data.site!==site)throw Error("Wrong country site configuration");configs=data;new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});schedule();})
    .catch(function(error){console.error("Map search:",error.message);});
  window.addEventListener("hashchange",schedule);
  window.addEventListener("popstate",schedule);
  document.addEventListener("click",handleCompactClick,true);
  document.addEventListener("click",handleHomeTradeClick,true);
})( );