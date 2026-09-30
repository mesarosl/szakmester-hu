# Fachmeister.eu category localization — owner review (DE / AT)

**Status: translation proposal for owner review only — not approved for publication.** Source checked read-only: `/tmp/market-catalogue-review/categories.json`, `category-pages.json`, and `subcategories.json`. The source is admin-managed; this document is not a deployment catalogue and must not be copied into deployment or used to overwrite live data.

## Scope, rules and counts

- Complete coverage of all **142 active parent categories** (50 Haus/home, 20 Auto/vehicle, 72 Sonstiges/other) and **all 103 active child categories** (no active children under Auto or Sonstiges in this source). Rows retain each Hungarian category ID, exact existing slug, group and sort order; child rows retain the exact parent slug. No source ID, slug, group, mapping or ordering change is proposed.
- Group labels proposed for both markets: `Haus & Wohnen` / `Haus & Wohnen`; `Auto & Fahrzeug` / `Auto & Fahrzeug`; `Weitere Dienstleistungen` / `Weitere Dienstleistungen`. Keep the existing three groups and category mappings exactly; these are display-label proposals, not new taxonomy.
- DE means standard German for Germany; AT is separately worded Austrian German. Labels are concise marketplace terminology proposals, not certified legal/professional nomenclature. `Owner choice` flags require an explicit editorial/scope decision before approval. A blank em dash in flags means no specific issue detected in this label-only pass, not publication approval.
- Every parent has a non-empty long description in the inspected category-pages export. Child descriptions are blank for **3/103 active children** (IDs 1, 2, 92); child short description is blank for **1/103** (ID 1). These omissions are flagged in the rows. The category pages and child descriptions, SEO titles/descriptions, keywords and other associated text have **not** been translated here. All long descriptions must be translated and reviewed for natural DE/AT wording, factual accuracy, local market suitability and regulatory claims before any publication. Do not publish labels alone as if page content were localized.
- Similar or overlapping services are retained as-is. Potential collisions are flagged for owner choice; do not merge, remove, regroup, or silently deduplicate them. Professional licensing and local-service suitability also need review where noted. No providers, prices, listings, ratings or other public data are invented.

## Active parent categories — one row per source record

| ID | Source group / order | Source Hungarian label | Germany (DE) proposal | Austria (AT) proposal | Exact source slug (keep) | Review flag |
|---:|---|---|---|---|---|---|
| 895 | Haus / 49 | Nyílászáró és árnyékolástechnikai szerelő, beépítő | Fenster- und Türenbauer; Sonnenschutztechniker | Fenster- und Türenbauer; Sonnenschutztechniker | `ablakcsere-es-nyilaszaro-beepites-szerelo-arnyekolastechnika-ablakos-uveges` | Owner choice: broad combined trade label; confirm desired scope. |
| 831 | Haus / 2 | Ács | Zimmerer | Zimmerer | `acs-teto-gerenda-fa-faszerkezet-javit-tetofedo` | — |
| 898 | Haus / 71 | Zárszerelö-lakatos | Schlüsseldienst und Schlosserei | Aufsperrdienst und Schlosserei | `ajtoszereles-z-rszerel-lakatos` | Owner choice: locksmith/emergency opening vs metalworking; source spelling is irregular. |
| 10 | Haus / 1 | Asztalos | Tischler | Tischler | `asztalos-beepitett-butor` | — |
| 901 | Haus / 3 | Bádogos | Spengler | Spengler | `badogos-tetofedo-csatorna-vizelvezeto-ereszcsatorna-lefolyocsatorna` | — |
| 903 | Sonstiges / 9 | Bejárónő és házvezetőnő | Haushaltshilfe und Hauswirtschaftskraft | Haushaltshilfe und Haushaltshilfe im Privathaushalt | `bejarono-es-hazvezetono` | Owner choice: gendered Hungarian wording generalized; confirm whether cleaning-only or broader household management. |
| 109 | Haus / 10 | Belsőépítész | Innenarchitekt / Innenarchitektin | Innenarchitekt / Innenarchitektin | `belsoepitesz` | Licensing/title protection: verify title use and service scope in each country. |
| 905 | Haus / 11 | Betonmunkák és Betontechnológia | Betonarbeiten und Betontechnik | Betonarbeiten und Betontechnik | `betonozas-betonmunkak-beton-betontechnologia` | — |
| 906 | Haus / 12 | Hideg és meleg burkoló | Fliesen- und Bodenleger | Fliesen- und Bodenleger | `burkolo-es-csempezo` | — |
| 908 | Haus / 14 | Cserépkályha- és kandallóépítés | Kachelofen- und Kaminbau | Kachelofen- und Kaminbau | `cserepkalyha-es-kandalloepites` | — |
| 909 | Haus / 15 | Duguláselhárítás | Rohrreinigung und Abflussnotdienst | Rohrreinigung und Kanalservice | `dugulaselharitas` | — |
| 910 | Haus / 16 | Energetikai tanácsadás és tanúsítvány | Energieberatung und Energieausweis | Energieberatung und Energieausweis | `energetikai-tanacsadas-es-tanusitvany` | Owner choice: confirm certificate types and local authorization requirements. |
| 911 | Haus / 17 | Építési műszaki ellenőr | Bautechnische Bauaufsicht | Örtliche Bauaufsicht / bautechnische Bauaufsicht | `epitesi-muszaki-ellenor` | Owner choice: Hungarian role may not map one-to-one to local protected/contractual roles. |
| 912 | Haus / 18 | Építész | Architekt / Architektin | Architekt / Architektin | `epitesz` | Licensing/title protection: verify title use and service scope in each country. |
| 913 | Haus / 19 | Épületbontás | Gebäudeabbruch | Gebäudeabbruch | `epuletbontas` | — |
| 914 | Haus / 20 | Épületgépészet | Gebäudetechnik | Gebäudetechnik | `epuletgepeszet` | Broad trade; possible overlap with plumbing/heating category 1050; owner choice. |
| 915 | Sonstiges / 21 | Veszélyes fák kivágása | Gefahrenbaumfällung | Gefahrenbaumfällung | `fa-kivagasa` | Check local permits, arborist qualifications and suitability. |
| 3 | Haus / 22 | Festő-mázoló-tapétázó | Maler- und Lackiererarbeiten, Tapezieren | Maler- und Anstreicherarbeiten, Tapezieren | `festo-mazolo-tapetazo` | — |
| 917 | Haus / 23 | Földmérés | Vermessungsbüro / Vermessung | Vermessungsbüro / Vermessung | `foldmeres` | Owner choice: licensed surveying vs general measurement services. |
| 918 | Haus / 24 | Földmunka | Erdarbeiten und Aushub | Erdarbeiten und Aushub | `foldmunka-markolo-kotro` | — |
| 920 | Haus / 26 | Garázskapu- és kerítésszerelés | Garagentor- und Zaunmontage | Garagentor- und Zaunmontage | `elektromos-garazskapu-keritesszereles` | Existing slug says electric garage gate; source label also includes fencing. Confirm intended scope. |
| 922 | Haus / 28 | Generálkivitelező | Generalunternehmer / schlüsselfertiges Bauen | Generalunternehmer / schlüsselfertiges Bauen | `generalkivitelezo` | Potential overlap with listed individual construction trades; retain pending owner decision. |
| 923 | Sonstiges / 29 | Fűnyírás | Rasenmähen | Rasenmähen | `gepi-funyiras` | Slug specifies mechanized mowing while label does not; owner choice on intended scope. |
| 20 | Haus / 30 | Gipszkartonozó-szárazépitő | Trockenbauer | Trockenbauer | `gipszkartonozas-szarazepites` | — |
| 925 | Haus / 31 | Háztartási gép szerelő | Haushaltsgeräte-Techniker | Haushaltsgeräte-Techniker | `haztartasi-gep-szerelo` | — |
| 926 | Sonstiges / 32 | Ingatlan értékbecslő | Immobilienbewertung | Immobilienbewertung | `ingatlan-ertekbecslo` | Check local regulated valuation/credential requirements. |
| 927 | Sonstiges / 33 | Ingatlanközvetítő | Immobilienmakler | Immobilienmakler | `ingatlankozvetito` | Check local licensing/registration requirements. |
| 928 | Sonstiges / 34 | Ipari takarítás | Industriereinigung | Industriereinigung | `ipari-takaritas` | — |
| 930 | Haus / 36 | Kárpitos | Polsterer | Polsterer | `karpitos-es-butorapolo` | — |
| 931 | Sonstiges / 37 | Kárpittisztítás | Polsterreinigung | Polsterreinigung | `karpittisztitas` | Related to upholstery trade; distinct service retained. |
| 932 | Haus / 38 | Kéménybélelés | Kaminsanierung und Innenrohrmontage | Kaminsanierung und Innenrohrmontage | `kemenybeleles` | Potential overlap with chimney sweep and plumbing/heating category 1050; owner choice. |
| 933 | Haus / 39 | Kéményseprő | Rauchfangkehrer | Rauchfangkehrer | `kemenysepro` | AT term is the standard local term; check country-specific authorization. |
| 934 | Haus / 40 | Kertépítő-tájrendező | Garten- und Landschaftsbau | Garten- und Landschaftsbau | `kertepito-t-jrendez-` | Slug has trailing hyphen; preserve exact identifier. |
| 935 | Haus / 41 | Kertész | Gärtner | Gärtner | `kertesz-es-tajrendezo` | Possible overlap with garden/landscape construction 934; owner choice on boundary. |
| 936 | Haus / 42 | Klímaszerelés és légtechnika | Klima- und Lüftungstechnik | Klima- und Lüftungstechnik | `klimaszereles-es-legtechnika` | Potential overlap with HVAC/heating category 1050; define boundary before publication. |
| 4 | Haus / 43 | Kőműves | Maurer | Maurer | `komuves` | — |
| 938 | Haus / 44 | Kútfúró és kúttisztitó | Brunnenbau und Brunnenreinigung | Brunnenbau und Brunnenreinigung | `kutfuro-k-ttisztit-` | Slug has trailing hyphen; preserve. |
| 7 | Haus / 45 | Lakatos | Metallbauer / Schlosser | Metalltechniker / Schlosser | `lakatos` | May overlap with locksmith category 898; owner choice on separating services. |
| 65 | Haus / 46 | Lakberendező | Einrichtungsberatung / Interior Design | Einrichtungsberatung / Interior Design | `lakberendezo` | Possible naming overlap with licensed interior architect 109; owner choice. |
| 941 | Haus / 47 | Lomtalanítás és szemét elszállitás | Entrümpelung und Sperrmüllabholung | Entrümpelung und Sperrmüllabholung | `lomtalanitas-szem-t-elsz-llit-sittsz-ll-t-s` | Source label includes waste removal; slug also references construction rubble. Confirm scope and relation to category 949. |
| 48 | Haus / 48 | Medenceépítő és karbantartó | Poolbau und Poolwartung | Poolbau und Poolwartung | `medenceepito` | — |
| 944 | Haus / 50 | Öntözéstechnika | Bewässerungstechnik | Bewässerungstechnik | `ontozestechnika` | — |
| 49 | Haus / 51 | Padlócsiszolás | Parkettschleifen und Bodenschleifen | Parkett- und Bodenschleifen | `padlocsiszolas` | — |
| 946 | Haus / 52 | Parkettás | Parkettleger | Parkettleger | `parkettazas-parketta-szalagparketta` | Possible overlap with flooring category 906 and child service rows; retain pending owner decision. |
| 947 | Haus / 53 | Rágcsáló- és rovarirtás | Schädlingsbekämpfung | Schädlingsbekämpfung | `ragcsalo-es-rovarirtas` | Check local pesticide and operator requirements. |
| 949 | Haus / 55 | Sittszállítás | Bauschutttransport und -entsorgung | Bauschutttransport und -entsorgung | `sittszallitas` | Possible overlap with waste/clearance category 941; owner choice on boundary. |
| 950 | Haus / 56 | Statikus | Tragwerksplaner / Statiker | Tragwerksplaner / Statiker | `statikus` | Check protected professional title and engineering qualification requirements. |
| 951 | Haus / 57 | Szigetelő (hő-, hang- és vízszigetelés) | Wärme-, Schall- und Abdichtungstechnik | Wärme-, Schall- und Abdichtungstechnik | `szigetelo-ho-hang-es-vizszigeteles` | — |
| 952 | Sonstiges / 58 | Szőnyegtisztítás | Teppichreinigung | Teppichreinigung | `szonyegtisztitas` | — |
| 953 | Haus / 59 | Ház és lakás takaritás | Haus- und Wohnungsreinigung | Haus- und Wohnungsreinigung | `takaritas-es-haztartasi-segitseg` | Potential overlap with household help 903; owner choice on cleaning vs household support. |
| 955 | Sonstiges / 61 | Társasházkezelő | WEG-Verwaltung / Hausverwaltung | Immobilienverwaltung / Hausverwaltung | `tarsashazkezelo` | Owner choice: legal entity/ownership form differs by country; verify regulated property-management scope. |
| 956 | Haus / 62 | Térkövezés | Pflasterarbeiten | Pflasterarbeiten | `terkovezes` | — |
| 52 | Haus / 63 | Tetőfedő | Dachdecker | Dachdecker | `tetofedo` | — |
| 958 | Haus / 64 | Tetőtér-beépítő | Dachgeschossausbau | Dachgeschossausbau | `tetoter-beepito` | — |
| 959 | Sonstiges / 65 | Tűzifa-szállítás | Brennholzlieferung | Brennholzlieferung | `tuzifa-szallitas` | — |
| 960 | Haus / 66 | Üveges | Glaser | Glaser | `uveges` | — |
| 962 | Sonstiges / 68 | Vegytisztítás és mosoda | Textilreinigung und Wäscherei | Textilreinigung und Wäscherei | `vegytisztitas-es-mosoda` | — |
| 1 | Haus / 69 | Villanyszerelő | Elektriker | Elektriker | `villanyszerelo-szakemberek` | — |
| 116 | Auto / 1 | Autóbontó | Autoverwertung und Fahrzeugdemontage | Autoverwertung und Fahrzeugdemontage | `autobonto` | Check waste handling/vehicle dismantling permissions. |
| 31 | Auto / 2 | Autófényező | Fahrzeuglackierer | Fahrzeuglackierer | `autofenyezo` | — |
| 968 | Auto / 3 | Autófóliázó | Fahrzeugfolierer | Fahrzeugfolierer | `autofoliazo` | — |
| 32 | Auto / 4 | Autókárpitos | Autosattler | Autosattler | `autokarpitos` | — |
| 970 | Auto / 5 | Autóklíma-szerelő | Kfz-Klimaanlagenservice | Kfz-Klimaanlagenservice | `autoklima-szerelo` | — |
| 971 | Auto / 6 | Autókozmetika és autómosó | Fahrzeugaufbereitung und Autowäsche | Fahrzeugaufbereitung und Autowäsche | `autokozmetika-es-automoso` | — |
| 972 | Auto / 7 | Autómentő és vontatás | Pannenhilfe und Abschleppdienst | Pannenhilfe und Abschleppdienst | `automento-es-vontatas` | — |
| 973 | Auto / 8 | Autószalon | Autohaus | Autohaus | `autoszalon` | Owner choice: dealer/showroom or broader motor-vehicle sales. |
| 15 | Auto / 9 | Autószerelő | Kfz-Werkstatt | Kfz-Werkstatt | `autoszerelo` | — |
| 975 | Auto / 10 | Autóüveg- és szélvédőjavító | Autoglas- und Scheibenservice | Autoglas- und Scheibenservice | `autouveg-es-szelvedojavito` | — |
| 976 | Auto / 11 | Autóvillamossági szerelő | Kfz-Elektrik | Kfz-Elektrik | `autovillamossagi-szerelo` | — |
| 56 | Auto / 12 | Diagnosztika | Fahrzeugdiagnose | Fahrzeugdiagnose | `diagnosztika` | Could overlap with general repair shop 15; owner choice on whether category is diagnostic-only. |
| 978 | Auto / 13 | Futómű-beállítás | Achsvermessung und Spureinstellung | Achsvermessung und Spureinstellung | `futomu-beallitas` | — |
| 33 | Auto / 14 | Gumiszerelő | Reifenservice | Reifenservice | `gumiszerelo` | — |
| 980 | Auto / 15 | Kamion- és pótkocsiszerelő | Lkw- und Anhängerwerkstatt | Lkw- und Anhängerwerkstatt | `kamion-es-potkocsiszerelo` | — |
| 981 | Auto / 16 | Karosszérialakatos | Karosserie- und Fahrzeugbau | Karosserie- und Fahrzeugbau | `karosszerialakatos` | DE occupational term often Karosserie- und Fahrzeugbauer; confirm local trade naming. |
| 982 | Auto / 17 | Motorkerékpár- és robogószerelő | Motorrad- und Rollerwerkstatt | Motorrad- und Rollerwerkstatt | `motorkerekpar-es-robogoszerelo` | — |
| 983 | Auto / 18 | Műszaki vizsga előkészítő és vizsgáztató | Vorbereitung auf die Hauptuntersuchung / Prüfstelle | Vorbereitung auf die §57a-Begutachtung / Prüfstelle | `muszaki-vizsga-elokeszito` | Owner choice: country-specific inspection terms and authority/authorization differ significantly. |
| 984 | Auto / 19 | Teherautó-szerelő | Lkw-Werkstatt | Lkw-Werkstatt | `teherauto-szerelo` | Potential overlap with truck/trailer workshop 980; owner choice on category boundary. |
| 985 | Sonstiges / 1 | 3D nyomtatás | 3D-Druckservice | 3D-Druckservice | `3d-nyomtatas` | — |
| 986 | Sonstiges / 2 | Állathotel és állatpanzió | Tierpension und Tierhotel | Tierpension | `allathotel-es-allatpanzio` | Owner choice: AT “Tierhotel” is less usual; confirm intended boarding scope. |
| 74 | Sonstiges / 3 | Állatorvos | Tierarzt / Tierärztin | Tierarzt / Tierärztin | `allatorvos` | Regulated profession; local registration/authorization review required. |
| 988 | Sonstiges / 4 | Állatsétáltató és állatszitter | Hundesitter und Gassi-Service | Tiersitter und Gassi-Service | `allatsetaltato-es-allatszitter` | Owner choice: source includes animals generally, not only dogs; DE proposal is narrower. |
| 989 | Sonstiges / 5 | Babysitter és gyermekfelügyelet | Babysitting und Kinderbetreuung | Babysitting und Kinderbetreuung | `babysitter-es-gyermekfelugyelet` | Check local childcare suitability/requirements. |
| 71 | Sonstiges / 6 | Biztosítási tanácsadó | Versicherungsberatung | Versicherungsberatung | `biztositasi-tanacsado` | Regulated activity; local licensing/credential rules apply. |
| 991 | Sonstiges / 7 | Ceremóniamester és vőfély | Hochzeitsmoderation und Zeremonienleitung | Hochzeitsmoderation und Zeremonienleitung | `ceremoniamester-es-vofely` | Hungarian vőfély tradition has no exact local equivalent; owner choice on positioning. |
| 992 | Sonstiges / 8 | Cipész | Schuhmacher | Schuhmacher | `cipesz` | — |
| 994 | Sonstiges / 10 | Cukrász | Konditor | Konditor | `cukrasz` | — |
| 995 | Sonstiges / 11 | Dietetikus | Ernährungsberatung | Diätologie / Ernährungsberatung | `dietetikus` | Owner choice: AT “Diätologe” is a regulated profession; distinguish qualified practice from general coaching. |
| 78 | Sonstiges / 12 | Egészségügyi masszázs | Medizinische Massage | Medizinische Massage | `egeszsegugyi-masszazs` | Regulated/health claim implications; verify country-specific professional titles and scope. |
| 41 | Sonstiges / 13 | Esküvőszervező | Hochzeitsplaner | Hochzeitsplaner | `eskuvoszervezo` | — |
| 998 | Sonstiges / 14 | Festőművész és grafikus | Künstlerische Malerei und Grafikdesign | Künstlerische Malerei und Grafikdesign | `festomuvesz-es-grafikus` | Owner choice: combines fine artist and commercial graphic designer services. |
| 34 | Sonstiges / 15 | Fodrász | Friseur | Friseur | `fodrasz-hajvagas-barber-shop` | Source slug also mentions barber; label is broader. Confirm whether barber services should be explicit. |
| 1000 | Sonstiges / 16 | Fordító és tolmács | Übersetzen und Dolmetschen | Übersetzen und Dolmetschen | `fordito-es-tolmacs` | — |
| 1001 | Sonstiges / 17 | Fotós és videós | Fotografie und Videografie | Fotografie und Videografie | `fotos-es-videos` | — |
| 1002 | Sonstiges / 18 | Futárszolgálat | Kurierdienst | Kurierdienst | `futarszolgalat` | Potential overlap with general transport/haulage 1036; owner choice on boundary. |
| 1003 | Sonstiges / 19 | Gondozó és ápoló | Betreuung und Pflege | Betreuung und Pflege | `gondozo-es-apolo` | Owner choice: broad care label; verify regulated nursing scope and distinguish from elder care 1007. |
| 1004 | Sonstiges / 20 | Házi vérvétel | Blutabnahme zu Hause | Blutabnahme zu Hause | `hazi-vervetel` | Regulated health service; confirm admissibility, qualifications and lab arrangements in both countries. |
| 1005 | Sonstiges / 21 | Hímzés és varrás | Stickerei und Näharbeiten | Stickerei und Näharbeiten | `himzes-es-varras` | Potential overlap with tailoring/sewing 1044; owner choice on boundary. |
| 1006 | Sonstiges / 22 | Idegenvezető | Reiseleitung / Fremdenführung | Fremdenführung | `idegenvezeto` | AT commonly uses “Fremdenführer”; check local regulated trade requirements. |
| 1007 | Sonstiges / 23 | Idősgondozó-ápoló | Seniorenbetreuung und -pflege | Seniorenbetreuung und -pflege | `idosgondozo-apolo-idos-betegek-apolasa` | Regulated care implications; distinguish from general care 1003 and verify qualifications. |
| 1008 | Sonstiges / 24 | Informatikus és webfejlesztő | IT-Service und Webentwicklung | IT-Service und Webentwicklung | `informatikus-es-webfejleszto` | Broad combined category; owner choice on IT support vs development scope. |
| 1009 | Sonstiges / 25 | Jóga- és pilatesoktató | Yoga- und Pilateskurse | Yoga- und Pilateskurse | `joga-es-pilatesoktato` | — |
| 1010 | Sonstiges / 26 | Kerékpár-szerelő | Fahrradwerkstatt | Fahrradwerkstatt | `kerekpar-szerelo` | — |
| 1011 | Sonstiges / 27 | Kisállat-hamvasztás | Tierbestattung und Kleintierkremierung | Tierbestattung und Kleintierkremierung | `kisallat-hamvasztas` | Check local animal by-product and cremation requirements. |
| 1012 | Sonstiges / 28 | Kisüzlet és kiskereskedelem | Einzelhandel und kleine Geschäfte | Einzelhandel und kleine Geschäfte | `kisuzlet-es-kiskereskedelem` | Owner choice: this is a business type, not clearly a service-provider profession. |
| 13 | Sonstiges / 29 | Költöztetés | Umzugsunternehmen | Umzugsunternehmen | `koltoztetes` | Potential overlap with transport/haulage 1036; owner choice on boundary. |
| 1014 | Sonstiges / 30 | Könyvelő és adótanácsadó | Buchhaltung und Steuerberatung | Buchhaltung und Steuerberatung | `konyvelo-es-adotanacsado` | Regulated tax-advice scope varies; local credential review required. |
| 1015 | Sonstiges / 31 | Körmös és manikűrös | Nageldesign und Maniküre | Nageldesign und Maniküre | `kormos-es-manikuros` | — |
| 1016 | Sonstiges / 32 | Közösségi média kezelő | Social-Media-Management | Social-Media-Management | `kozossegi-media-kezelo` | — |
| 1017 | Sonstiges / 33 | Kutyakiképző | Hundetraining | Hundetraining | `kutyakikepzo` | — |
| 1018 | Sonstiges / 34 | Kutyakozmetikus | Hundefriseur | Hundefriseur | `kutyakozmetikus` | — |
| 1019 | Sonstiges / 35 | Kutyanapközi | Hundetagesbetreuung | Hundetagesbetreuung | `kutyanapkozi` | Owner choice: confirm local term and relation to animal boarding category 986. |
| 1020 | Sonstiges / 36 | Logisztika és fuvarszervezés | Logistik und Transportorganisation | Logistik und Transportorganisation | `logisztika-es-fuvarszervezes` | Broad business service; potential overlap with transport category 1036. |
| 60 | Sonstiges / 37 | Masszőr | Massage | Massage | `masszor` | May overlap with medical massage 78; owner choice and regulated-scope distinction. |
| 1022 | Sonstiges / 38 | Mobiltelefon-szerelő | Smartphone- und Handyreparatur | Smartphone- und Handyreparatur | `mobiltelefon-szerelo` | — |
| 1023 | Sonstiges / 39 | Műszempilla-építő | Wimpernstyling und Wimpernverlängerung | Wimpernstyling und Wimpernverlängerung | `muszempilla-epito` | — |
| 151 | Sonstiges / 40 | Nyelvtanár | Sprachunterricht | Sprachunterricht | `nyelvtanar` | — |
| 1025 | Sonstiges / 41 | Órás | Uhrmacher | Uhrmacher | `oras` | — |
| 1026 | Sonstiges / 42 | Őrzés-védelem | Sicherheitsdienst | Sicherheitsdienst | `orzes-vedelem` | Regulated security activity; verify local licensing and suitability. |
| 1027 | Sonstiges / 43 | Pincér és felszolgáló | Servicepersonal | Servicepersonal | `pincer-es-felszolgalo` | Owner choice: service staff category vs consumer-hireable service provider. |
| 1028 | Sonstiges / 44 | Pszichológus | Psychologische Beratung / Psychotherapie | Psychologische Beratung / Psychotherapie | `pszichologus` | Regulated professional title and practice; do not imply psychotherapy without authorization. |
| 73 | Sonstiges / 45 | Rendezvényszervező | Eventmanagement | Eventmanagement | `rendezvenyszervezo` | — |
| 1030 | Sonstiges / 46 | Rendezvénytechnika | Veranstaltungstechnik | Veranstaltungstechnik | `rendezvenytechnika` | — |
| 1031 | Sonstiges / 47 | Sírgondozó | Grabpflege | Grabpflege | `sirgondozo` | — |
| 1032 | Sonstiges / 48 | Sírkőkészítő | Steinmetzarbeiten für Grabmale | Grabmal- und Steinmetzarbeiten | `sirkokeszito` | — |
| 1033 | Sonstiges / 49 | Sminktetováló | Permanent Make-up | Permanent Make-up | `sminktetovalo` | Check hygiene, training and cosmetic-treatment requirements. |
| 1034 | Sonstiges / 50 | Sofőrszolgálat | Chauffeurservice | Chauffeurservice | `soforszolgalat` | Owner choice: may mean designated-driver service or chauffeur/vehicle hire; clarify offering. |
| 1035 | Sonstiges / 51 | Szakács és catering | Kochservice und Catering | Kochservice und Catering | `szakacs-es-catering` | — |
| 1036 | Sonstiges / 52 | Szállítás és fuvarozás | Transport und Güterbeförderung | Transport und Güterbeförderung | `szallitas-es-fuvarozas` | Potential overlap with courier 1002, moving 13 and logistics 1020; owner choice. |
| 1037 | Sonstiges / 53 | Szállodai recepciós | Hotelrezeption | Hotelrezeption | `szallodai-recepcios` | Owner choice: employment role rather than clearly an independent service. |
| 1038 | Sonstiges / 54 | Szállodai szobalány | Hotelzimmerreinigung | Hotelzimmerreinigung | `szallodai-szobalany` | Owner choice: employment role; potential overlap with cleaning 953. |
| 1039 | Sonstiges / 55 | Számítástechnikai szerviz | Computer- und IT-Reparaturservice | Computer- und IT-Reparaturservice | `szamitastechnikai-szerviz` | Potential overlap with IT/web services 1008; owner choice on boundaries. |
| 61 | Sonstiges / 56 | Személyi edző | Personal Training | Personal Training | `szemelyi-edzo` | — |
| 130 | Sonstiges / 57 | Tetováló | Tätowierer / Tätowiererin | Tätowierer / Tätowiererin | `tetovalo` | Check local hygiene and business requirements. |
| 1042 | Sonstiges / 58 | Turizmus és utazásszervezés | Tourismus und Reiseorganisation | Tourismus und Reiseorganisation | `turizmus-es-utazasszervezes` | Owner choice: broad and possibly business-facing; travel agency/tour-operator services may be regulated. |
| 1043 | Sonstiges / 59 | Ügyvéd és jogi tanácsadó | Rechtsanwalt / Rechtsberatung | Rechtsanwalt / Rechtsberatung | `ugyved-es-jogi-tanacsado` | Regulated legal advice and protected title; verify locally; do not imply unauthorized legal practice. |
| 1044 | Sonstiges / 60 | Varró és szabó | Nähservice und Schneiderei | Nähservice und Schneiderei | `varro-es-szabo` | Potential overlap with embroidery/sewing category 1005; owner choice. |
| 1045 | Sonstiges / 61 | Virágkötő és virágüzlet | Floristik und Blumenladen | Floristik und Blumengeschäft | `viragkoto-es-viraguzlet` | Owner choice: combines a craft/service with a retail business. |
| 1046 | Sonstiges / 62 | Zenész és DJ | Musiker und DJ | Musiker und DJ | `zenesz-es-dj` | — |
| 1047 | Auto / 24 | Teherautó mosó | Lkw-Wäsche | Lkw-Wäsche | `teheraut-mos-kamion-mos-` | Slug has trailing hyphen; preserve. Potential overlap with vehicle cleaning 971; owner choice on dedicated truck service. |
| 1048 | Haus / 68 | Kovács mester | Schmied | Schmied | `kovacs-mester-kovacsoltvas-kovacsolt-vas-kovacsolt-kerites` | Potential overlap with metalworking category 7; owner choice on specialist boundary. |
| 1049 | Haus / 49 | Műgyantapadló-készítő és ipari padló specialista | Kunstharzboden- und Industriebodenleger | Kunstharzboden- und Industriebodenleger | `mugyantapadlo-keszito-ipari-padlo-specialista` | Sort order ties category 895 at 49; preserve source ordering. Specialized overlap with flooring 906. |
| 1050 | Haus / 0 | Víz-, gáz-, fűtésszerelő és gépészet | Installateur für Sanitär, Heizung und Gas | Installateur für Sanitär, Heizung und Lüftung | `viz-gaz-futes-szerelo-szakemberek` | AT occupational terminology differs; owner choice on exact breadth. Overlaps categories 914, 932, 936 and child rows; verify regulated work in both markets. |

## Active child categories — one row per source record

The “Parent source slug” is the exact active parent identifier and relationship in the source. Existing child slugs are retained unchanged. These are proposed display labels only.

| ID | Parent source slug (exact) | Source Hungarian label | Germany (DE) proposal | Austria (AT) proposal | Exact child slug (keep) | Review flag |
|---:|---|---|---|---|---|---|
| 1 | `ablakcsere-es-nyilaszaro-beepites-szerelo-arnyekolastechnika-ablakos-uveges` | Aluminium ablakok és ajtók cseréje és beépitése | Austausch und Montage von Aluminiumfenstern und -türen | Austausch und Montage von Aluminiumfenstern und -türen | `aluminium-ablakok-ajtok-beepitese-csereje-szervizelese` | **Missing description and short description**; translate/create no content without owner/editor source. |
| 2 | `ablakcsere-es-nyilaszaro-beepites-szerelo-arnyekolastechnika-ablakos-uveges` | Ablak csere és beépítés | Fensteraustausch und Fenstermontage | Fenstertausch und Fenstermontage | `ablak-csere-beepites` | **Missing long description**; short description exists, still requires translation/review. |
| 5 | `badogos-tetofedo-csatorna-vizelvezeto-ereszcsatorna-lefolyocsatorna` | Ereszcsatorna szerelés,javítás vagy tisztítás | Montage, Reparatur und Reinigung von Dachrinnen | Montage, Reparatur und Reinigung von Dachrinnen | `ereszcsatorna-lefolyo-csatorna-lombfogok-madarracsok` | Source spacing typo; preserve label source as given and consider corrected HU only with owner approval. |
| 6 | `badogos-tetofedo-csatorna-vizelvezeto-ereszcsatorna-lefolyocsatorna` | Lemezfedés és korcolt fémtetők | Metalldachdeckung und Stehfalzdächer | Metalldachdeckung und Stehfalzdächer | `fem-lemez-teto` | — |
| 7 | `badogos-tetofedo-csatorna-vizelvezeto-ereszcsatorna-lefolyocsatorna` | Sürgősségi hibaelhárítás és viharkárok javítása | Notdienst und Reparatur von Sturmschäden | Notdienst und Reparatur von Sturmschäden | `hibaelharitas-vihrkarok-javitas` | Source child slug appears misspelled (“vihr”); preserve exact slug. |
| 8 | `badogos-tetofedo-csatorna-vizelvezeto-ereszcsatorna-lefolyocsatorna` | Egyedi bádogos munkák és díszek | Individuelle Spenglerarbeiten und Zierelemente | Individuelle Spenglerarbeiten und Zierelemente | `egyedi-badogos-munkak-diszek` | — |
| 9 | `badogos-tetofedo-csatorna-vizelvezeto-ereszcsatorna-lefolyocsatorna` | Kémények és szellőzők bádogos munkái | Spenglerarbeiten an Kaminen und Lüftungen | Spenglerarbeiten an Kaminen und Lüftungen | `kemenyek-szellozok-badogos-munkak` | — |
| 10 | `asztalos-beepitett-butor` | Egyedi bútorok készítése | Maßmöbelbau | Maßmöbelbau | `egyedi-butor-keszites` | — |
| 11 | `asztalos-beepitett-butor` | Konyhabútor és étkező bútorork | Küchen- und Esszimmermöbel | Küchen- und Esszimmermöbel | `konyhabutor-etkezo-egyedi-butorok` | Source label has apparent typo “bútorork”; preserve here and correct only with owner approval. |
| 12 | `asztalos-beepitett-butor` | Beépített szekrények és gardróbok | Einbauschränke und begehbare Kleiderschränke | Einbauschränke und begehbare Kleiderschränke | `beepitett-szekrenyek-gardobok` | — |
| 13 | `asztalos-beepitett-butor` | Irodabútorok | Büromöbel | Büromöbel | `irodabutorok` | — |
| 14 | `asztalos-beepitett-butor` | Nappali és hálószoba bútor | Wohn- und Schlafzimmermöbel | Wohn- und Schlafzimmermöbel | `nappali-es-haloszoba-butor` | — |
| 15 | `asztalos-beepitett-butor` | Fürdőszoba bútor | Badezimmermöbel | Badezimmermöbel | `furdoszoba-butor` | — |
| 16 | `asztalos-beepitett-butor` | Ajtók és ablakok | Türen und Fenster | Türen und Fenster | `ajtok-ablakok` | Potential overlap with window/door category 895; owner choice on service boundary. |
| 17 | `asztalos-beepitett-butor` | Lépcsők és korlátok | Treppen und Geländer | Treppen und Geländer | `lepcsok-es-korlatok` | — |
| 18 | `asztalos-beepitett-butor` | Parkettázás és melegburkolás | Parkett- und elastische Bodenbeläge | Parkett- und elastische Bodenbeläge | `parkettazas-es-melegburkolas` | Potential overlap with parent flooring categories 906 and 946. |
| 19 | `asztalos-beepitett-butor` | Terasz, autóbeálló és előtető | Terrassen, Carports und Vordächer | Terrassen, Carports und Vordächer | `terasz-autobeallo-es-eloteto` | — |
| 20 | `asztalos-beepitett-butor` | Kerítés és kerti bútor | Zäune und Gartenmöbel | Zäune und Gartenmöbel | `kerites-es-kerti-butor` | Potential overlap with fence installation parent 920 / masonry child 59. |
| 21 | `asztalos-beepitett-butor` | Bútorjavítás | Möbelreparatur | Möbelreparatur | `butorjavitas` | — |
| 22 | `asztalos-beepitett-butor` | Bútor összeszerelés | Möbelmontage | Möbelmontage | `butor-osszeszereles` | — |
| 23 | `badogos-tetofedo-csatorna-vizelvezeto-ereszcsatorna-lefolyocsatorna` | Tetőablak beépítés és szegélyezés | Dachfenstermontage und Eindeckrahmen | Dachfenstermontage und Eindeckrahmen | `tetoablak-beepites-es-szegelyezes` | Potential overlap with window/door parent 895 and roofing parent 52. |
| 24 | `badogos-tetofedo-csatorna-vizelvezeto-ereszcsatorna-lefolyocsatorna` | Ablakpárkány és falfedés készítése | Fensterbänke und Mauerabdeckungen | Fensterbänke und Mauerabdeckungen | `ablakparkany-es-falfedes-keszitese` | — |
| 25 | `acs-teto-gerenda-fa-faszerkezet-javit-tetofedo` | Új tetőszerkezet építése | Neubau von Dachstühlen | Neubau von Dachstühlen | `uj-tetoszerkezet-epitese` | — |
| 26 | `acs-teto-gerenda-fa-faszerkezet-javit-tetofedo` | Tetőfelújítás és csere | Dachsanierung und Dacherneuerung | Dachsanierung und Dacherneuerung | `tetofelujitas-es-csere` | Potential overlap with roofer parent 52. |
| 27 | `acs-teto-gerenda-fa-faszerkezet-javit-tetofedo` | Kocsibeállók és garázsok | Carports und Garagen | Carports und Garagen | `kocsibeallok-es-garazsok` | — |
| 28 | `acs-teto-gerenda-fa-faszerkezet-javit-tetofedo` | Pergolák, teraszok és előtetők | Pergolen, Terrassen und Vordächer | Pergolen, Terrassen und Vordächer | `pergolak-teraszok-es-elotetok` | — |
| 29 | `acs-teto-gerenda-fa-faszerkezet-javit-tetofedo` | Könnyűszerkezetes építés és faházak | Holzrahmenbau und Gartenhäuser | Holzrahmenbau und Gartenhäuser | `konnyuszerkezetes-epites-es-fahazak` | — |
| 30 | `acs-teto-gerenda-fa-faszerkezet-javit-tetofedo` | Tetőtér beépítés és szigetelés | Dachgeschossausbau und Dämmung | Dachgeschossausbau und Dämmung | `tetoter-beepites-es-szigeteles` | Potential overlap with parent 958 and drywall child 51. |
| 31 | `belsoepitesz` | Teljes körű lakás- és háztervezés | Ganzheitliche Wohnraum- und Hausplanung | Ganzheitliche Wohnraum- und Hausplanung | `teljes-koru-lakas-es-haztervezes` | Scope overlaps interior architecture / interior design; clarify credentials and boundary. |
| 32 | `belsoepitesz` | Konyha és fürdőszoba tervezés | Küchen- und Badplanung | Küchen- und Badplanung | `konyha-es-furdoszoba-tervezes` | — |
| 33 | `belsoepitesz` | 3D látványtervezés és fotórealisztikus képek | 3D-Visualisierung und fotorealistische Renderings | 3D-Visualisierung und fotorealistische Renderings | `3d-latvanytervezes-es-fotorealisztikus-kepek` | — |
| 34 | `belsoepitesz` | Kiviteli és gépészeti tervdokumentáció | Ausführungs- und Gebäudetechnikplanung | Ausführungs- und Gebäudetechnikplanung | `kiviteli-es-gepeszeti-tervdokumentacio` | Owner choice: technical planning may require qualified professionals. |
| 35 | `belsoepitesz` | Tervezői művezetés és projektmenedzsment | Planungsbegleitung und Projektmanagement | Planungsbegleitung und Projektmanagement | `tervezoi-muvezetes-es-projektmenedzsment` | — |
| 36 | `belsoepitesz` | Anyagkiválasztás és konszignáció | Materialauswahl und Ausschreibung | Materialauswahl und Ausschreibung | `anyagkivalasztas-es-konszignacio` | “Konszignáció” is ambiguous; confirm intended schedules/specification/ordering service. |
| 37 | `burkolo-es-csempezo` | Fürdőszoba és vizeshelyiség hidegburkolás | Fliesenarbeiten in Bad und Nassräumen | Fliesenarbeiten in Bad und Nassräumen | `furdoszoba-es-vizeshelyiseg-hidegburkolas` | — |
| 38 | `burkolo-es-csempezo` | Terasz és kültéri hidegburkolás | Fliesenarbeiten auf Terrassen und im Außenbereich | Fliesenarbeiten auf Terrassen und im Außenbereich | `terasz-es-kulteri-hidegburkolas` | — |
| 39 | `burkolo-es-csempezo` | Nagyméretű lapok burkolása (Giga és XXL burkolás) | Verlegung großformatiger Fliesen und Platten | Verlegung großformatiger Fliesen und Platten | `nagymeregu-lapok-burkolasa` | Source Hungarian appears to contain “nagyméretű” typo in stored label? Verify against source; retain source as recorded. |
| 40 | `burkolo-es-csempezo` | Melegburkolás (Laminált padló, Vinyl és LVT) | Elastische und schwimmende Bodenbeläge (Laminat, Vinyl, LVT) | Elastische und schwimmende Bodenbeläge (Laminat, Vinyl, LVT) | `melegburkolas-laminat-padlo-vinyl-es-lvt` | — |
| 41 | `burkolo-es-csempezo` | Hagyományos parketta lerakás és felújítás | Verlegung und Sanierung von Massivparkett | Verlegung und Sanierung von Massivparkett | `hagyomanyos-parketta-lerakas-es-felujitas` | Overlap with parent Parkettleger 946; owner choice on category boundaries. |
| 42 | `burkolo-es-csempezo` | Aljzatkiegyenlítés és felület-előkészítés | Untergrundausgleich und Untergrundvorbereitung | Untergrundausgleich und Untergrundvorbereitung | `aljzatkiegyenlites-es-felulet-elokeszites` | — |
| 43 | `festo-mazolo-tapetazo` | Belső falfestés és tisztasági festés | Innenanstrich und Renovierungsanstrich | Innenanstrich und Renovierungsanstrich | `belso-falfestes-es-tisztasagi-festes` | — |
| 44 | `festo-mazolo-tapetazo` | Glettelés és faljavítás | Spachtelarbeiten und Wandreparatur | Spachtelarbeiten und Wandreparatur | `gletteles-es-faljavitas` | — |
| 45 | `festo-mazolo-tapetazo` | Tapétázás (Papír, Vinyl és Posztertapéta) | Tapezieren (Papier-, Vinyl- und Fototapeten) | Tapezieren (Papier-, Vinyl- und Fototapeten) | `tapetazas-papir-vinyl-es-posztertapeta` | — |
| 46 | `festo-mazolo-tapetazo` | Mázolás (Ajtó, ablak, radiátor és kerítés) | Lackierarbeiten (Türen, Fenster, Heizkörper und Zäune) | Anstreicherarbeiten (Türen, Fenster, Heizkörper und Zäune) | `mazolas-ajto-ablak-radiator-es-kerites` | — |
| 47 | `festo-mazolo-tapetazo` | Díszítőfestés és stukkózás | Dekorative Malerarbeiten und Stuckarbeiten | Dekorative Malerarbeiten und Stuckarbeiten | `diszitofestes-es-stukkozas` | — |
| 48 | `festo-mazolo-tapetazo` | Homlokzatfestés és kültéri falak | Fassadenanstrich und Außenwände | Fassadenanstrich und Außenwände | `homlokzatfestes-es-kulteri-falak` | — |
| 49 | `gipszkartonozas-szarazepites` | Válaszfal építés és térelválasztás | Trennwandbau und Raumaufteilung | Trennwandbau und Raumaufteilung | `valaszfal-epites-es-terelvalasztas` | — |
| 50 | `gipszkartonozas-szarazepites` | Álmennyezet készítés és mennyezet süllyesztés | Abgehängte Decken und Deckenabhängungen | Abgehängte Decken und Deckenabhängungen | `almennyezet-keszites-es-mennyezet-sullyesztes` | — |
| 51 | `gipszkartonozas-szarazepites` | Tetőtér beépítés és burkolás | Dachgeschossausbau und Beplankung | Dachgeschossausbau und Beplankung | `tetoter-beepites-es-burkolas` | Overlap with parent 958 and carpenter child 30; owner choice on boundaries. |
| 52 | `gipszkartonozas-szarazepites` | Rejtett világítás dobozolás és LED szigetek | Kästen für indirekte Beleuchtung und LED-Deckenfelder | Kästen für indirekte Beleuchtung und LED-Deckenfelder | `rejtett-vilagitas-dobozolas-es-led-szigetek` | “LED islands” is specialist phrasing; confirm intended feature. |
| 53 | `gipszkartonozas-szarazepites` | Csődobozolás és strang burkolás | Rohrverkleidungen und Installationsschachtverkleidungen | Rohrverkleidungen und Installationsschachtverkleidungen | `csodobozolas-es-strang-burkolas` | — |
| 54 | `gipszkartonozas-szarazepites` | Gipszkarton szárazvakolás (Fali ragasztás) | Trockenputz mit Gipskarton (Ankleben an Wänden) | Trockenputz mit Gipskarton (Ankleben an Wänden) | `gipszkarton-szarazvakolas-fali-ragasztas` | — |
| 55 | `burkolo-es-csempezo` | Térkövezés és kültéri burkolás | Pflasterarbeiten und Außenbeläge | Pflasterarbeiten und Außenbeläge | `terkovezes-es-kulteri-burkolas` | Potential overlap with parent paving category 956. |
| 56 | `komuves` | Falazás és válaszfal építés | Mauerarbeiten und Trennwände | Mauerarbeiten und Trennwände | `falazas-es-valaszfal-epites` | — |
| 57 | `komuves` | Vakolás és falelsimítás (Kézi és gépi) | Verputz- und Glättarbeiten (von Hand und maschinell) | Verputz- und Glättarbeiten (von Hand und maschinell) | `vakolas-es-falelsimitas` | — |
| 58 | `komuves` | Betonozás, aljzatkészítés és esztrich | Betonarbeiten, Untergrund und Estrich | Betonarbeiten, Untergrund und Estrich | `betonozas-aljzatkeszites-es-esztrich` | Overlaps parent concrete category 905; owner choice on retaining both levels. |
| 59 | `komuves` | Kerítésépítés és lábazati munkák | Zaunbau und Sockelarbeiten | Zaunbau und Sockelarbeiten | `keritesepites-es-labazati-munkak` | Potential overlap with garage gate/fence parent 920 and carpenter child 20. |
| 60 | `komuves` | Kisebb kőműves javítások és bontás | Kleinere Maurer- und Abbrucharbeiten | Kleinere Maurer- und Abbrucharbeiten | `kisebb-komuves-javitasok-es-bontas` | — |
| 61 | `mugyantapadlo-keszito-ipari-padlo-specialista` | Garázs és műhely műgyantázás | Kunstharzböden für Garagen und Werkstätten | Kunstharzböden für Garagen und Werkstätten | `garazs-es-muhely-mugyantazas` | — |
| 62 | `mugyantapadlo-keszito-ipari-padlo-specialista` | Design és lakossági öntött műgyantapadló | Design-Kunstharzböden für Wohnbereiche | Design-Kunstharzböden für Wohnbereiche | `design-es-lakossagi-ontott-mugyantapadlo` | — |
| 63 | `mugyantapadlo-keszito-ipari-padlo-specialista` | Vegyszerálló és ESD (Antisztatikus) műgyantapadló | Chemikalienbeständige und ESD-Kunstharzböden | Chemikalienbeständige und ESD-Kunstharzböden | `vegyszerallo-es-esd-antisztatikus-mugyanta-padlo` | — |
| 64 | `betonozas-betonmunkak-beton-betontechnologia` | Sávalap, lemezalap és szerkezetbetonozás | Streifen- und Plattenfundamente, Konstruktionsbeton | Streifen- und Plattenfundamente, Konstruktionsbeton | `savalap-lemezalap-es-szerkezetbetonozas` | — |
| 65 | `betonozas-betonmunkak-beton-betontechnologia` | Kerti betonozás, járdák és kocsibeállók | Betonarbeiten im Garten, Gehwege und Zufahrten | Betonarbeiten im Garten, Gehwege und Zufahrten | `kerti-betonozas-jardak-es-kocsibeallok` | — |
| 66 | `betonozas-betonmunkak-beton-betontechnologia` | Látszóbeton és design betonburkolatok | Sichtbeton und Design-Betonoberflächen | Sichtbeton und Design-Betonoberflächen | `latszobeton-es-design-betonburkolatok` | — |
| 67 | `betonozas-betonmunkak-beton-betontechnologia` | Vízzáró és speciális betontechnológiák | Wasserundurchlässiger Beton und Spezialbeton | Wasserundurchlässiger Beton und Spezialbeton | `vizzaro-es-specialis-betontechnologiak` | — |
| 68 | `betonozas-betonmunkak-beton-betontechnologia` | Betonfúrás, betonvágás és gyémánttechnológia | Kernbohrungen, Betonsägen und Diamanttechnik | Kernbohrungen, Betonsägen und Diamanttechnik | `betonfuras-betonvagas-es-gyemanttechnologia` | — |
| 69 | `betonozas-betonmunkak-beton-betontechnologia` | Betonszerkezet javítás, injektálás és torkret | Betoninstandsetzung, Injektionen und Spritzbeton | Betoninstandsetzung, Injektionen und Spritzbeton | `betonszerkezet-javitas-injektalas-es-torkret` | Technical term “torkret” interpreted as shotcrete; owner/editor to confirm. |
| 70 | `betonozas-betonmunkak-beton-betontechnologia` | Transzportbeton gyártás és betonüzemek | Transportbetonherstellung und Betonwerke | Transportbetonherstellung und Betonwerke | `transzportbeton-gyartas-es-betonuzemek` | Owner choice: production/plant category may not fit a consumer service marketplace. |
| 71 | `betonozas-betonmunkak-beton-betontechnologia` | Betonmixeres szállítás (Mixerbeton és földnedves beton szállítás) | Transport von Frisch- und erdfeuchtem Beton | Transport von Frisch- und erdfeuchtem Beton | `betonmixeres-szallitas` | Owner choice: specialized B2B/plant service; confirm intended provider-market fit. |
| 72 | `betonozas-betonmunkak-beton-betontechnologia` | Betonpumpálás és pumi szolgáltatás | Betonpumpen und Betonpumpendienst | Betonpumpen und Betonpumpendienst | `betonpumpalas-es-pumi-szolgaltatas` | “Pumi” is an unclear Hungarian shorthand; translated as pump service, confirm owner intent. |
| 73 | `betonozas-betonmunkak-beton-betontechnologia` | Zsaluzás, állványozás és zsalurendszer bérlés | Schalungsarbeiten, Gerüstbau und Schalungsvermietung | Schalungsarbeiten, Gerüstbau und Schalungsvermietung | `zsaluzas-allvanyozas-es-zsalurendszer-berles` | Owner choice: combines construction works and equipment rental. |
| 74 | `betonozas-betonmunkak-beton-betontechnologia` | Betonacél feldolgozás, vashajlítás és armatúra gyártás | Betonstahlbearbeitung, Bewehrungsbiegen und Bewehrungsherstellung | Betonstahlbearbeitung, Bewehrungsbiegen und Bewehrungsherstellung | `betonacel-feldolgozas-vashajlitas-es-armatura-gyartas` | — |
| 75 | `betonozas-betonmunkak-beton-betontechnologia` | Előregyártott betonelemek és transzporterek | Betonfertigteile und Fördertechnik | Betonfertigteile und Fördertechnik | `eloregyartott-betonelemek-es-transzporterek` | “Transzporterek” is ambiguous (conveyors/transport services); owner choice required. |
| 76 | `villanyszerelo-szakemberek` | Teljes körű hálózatfelújítás és alapszerelés | Komplette Erneuerung der Elektroinstallation und Rohinstallation | Komplette Erneuerung der Elektroinstallation und Rohinstallation | `lakas-villanyszereles-es-vezetekcsere` | — |
| 77 | `villanyszerelo-szakemberek` | Hibaelhárítás, gyorsszerviz és zárlatkeresés | Störungsdienst, Elektro-Notdienst und Kurzschlusssuche | Störungsdienst, Elektro-Notdienst und Kurzschlusssuche | `sos-villanyszerelo-gyorsszerviz-hibaelharitas` | — |
| 78 | `villanyszerelo-szakemberek` | Szerelvényezés és fogyasztók bekötése (Konnektor, lámpa, tűzhely) | Anschluss von Steckdosen, Leuchten und Elektroherden | Anschluss von Steckdosen, Leuchten und Elektroherden | `villanytuzhely-bekotes-es-szerelvenyezes-konektorok-lampak` | — |
| 79 | `villanyszerelo-szakemberek` | Regisztrált villanyszerelő és teljesítménybővítés (Amperbővítés) | Eingetragener Elektroinstallateur und Leistungserhöhung | Eingetragener Elektroinstallateur und Leistungserhöhung | `regisztralt-villanyszerelo-amperbovites` | “Registered electrician” is scheme-specific; adapt to local certification terminology and utility rules. |
| 80 | `villanyszerelo-szakemberek` | Okosotthon (Smart Home) rendszerek és automatizálás | Smart-Home-Systeme und Gebäudeautomation | Smart-Home-Systeme und Gebäudeautomation | `okosotthon-rendszerek-es-automatizalas` | — |
| 81 | `villanyszerelo-szakemberek` | Gyengeáramú hálózatok, kamerák és kaputelefonok | Schwachstromanlagen, Kameras und Gegensprechanlagen | Schwachstromanlagen, Kameras und Gegensprechanlagen | `gyengearamu-halozatok-kamerak-es-kaputelefonok` | — |
| 82 | `villanyszerelo-szakemberek` | Napelem rendszer telepítés és karbantartás | Photovoltaikanlagen: Installation und Wartung | Photovoltaikanlagen: Installation und Wartung | `napelem-rendszer-telepites` | Child label includes maintenance while slug only says installation; preserve slug and confirm service scope. |
| 83 | `villanyszerelo-szakemberek` | Elektromos autó töltő (EV) telepítés | Installation von Ladestationen für Elektroautos | Installation von Ladestationen für Elektroautos | `elektromos-auto-tolto-telepites` | — |
| 84 | `villanyszerelo-szakemberek` | Érintésvédelmi, szabványossági és tűzvédelmi felülvizsgálat (EBF, ÉV, VVF) | Prüfungen zu elektrischem Schutz, Normenkonformität und Brandschutz | Prüfungen zu elektrischem Schutz, Normenkonformität und Brandschutz | `erintesvedelmi-szabvanyossagi-es-tuzvedelmi-felulvizsgalat` | Technical abbreviations are Hungarian-specific; local inspection scope/authorization must be reviewed. |
| 85 | `villanyszerelo-szakemberek` | Villámvédelem és túlfeszültség-védelem kiépítése | Blitzschutz und Überspannungsschutz | Blitzschutz und Überspannungsschutz | `villamvedelem-es-tulfeszultseg-vedelem-kiepitese` | — |
| 86 | `villanyszerelo-szakemberek` | Elektroszmog mérés és árnyékolás | Messung und Abschirmung elektromagnetischer Felder | Messung und Abschirmung elektromagnetischer Felder | `elektroszmog-meres-es-arnyekolas` | Owner choice: “Elektrosmog” is non-standard/possibly misleading; confirm scientific/consumer wording before use. |
| 87 | `villanyszerelo-szakemberek` | Kerti- és medencevilágítás, térkő- és homlokzat-díszvilágítás | Garten- und Poolbeleuchtung, Beleuchtung von Pflasterflächen und Fassaden | Garten- und Poolbeleuchtung, Beleuchtung von Pflasterflächen und Fassaden | `kertvilagitas-es-diszvilagitas-szereles` | — |
| 88 | `villanyszerelo-szakemberek` | Ipari villanyszerelés, csarnokvilágítás és fázisjavítás (B2B) | Industrieelektrik, Hallenbeleuchtung und Blindleistungskompensation (B2B) | Industrieelektrik, Hallenbeleuchtung und Blindleistungskompensation (B2B) | `ipari-villanyszereles-es-csarnokvilagitas` | Source slug omits phase correction; confirm intended scope. |
| 89 | `viz-gaz-futes-szerelo-szakemberek` | SOS csőtörés elhárítás és műszeres csőrepedés keresés | Rohrbruch-Notdienst und Leckortung | Rohrbruch-Notdienst und Leckortung | `sos-csotores-elharitas-es-csorepedes-kereses` | — |
| 90 | `viz-gaz-futes-szerelo-szakemberek` | Duguláselhárítás és kamerás csővizsgálat | Rohrreinigung und Kanalinspektion mit Kamera | Rohrreinigung und Kanalinspektion mit Kamera | `dugulaselharitas-es-kameras-csovizsgalat` | Overlap with standalone drain-clearing category 909; owner choice on duplicate service placement. |
| 91 | `viz-gaz-futes-szerelo-szakemberek` | Vízvezeték-szerelés és szaniterek cseréje (Csaptelep, WC, kád) | Sanitärinstallation und Austausch von Armaturen, WC und Badewanne | Sanitärinstallation und Austausch von Armaturen, WC und Badewanne | `vizvezetek-szereles-es-szaniter-csere` | — |
| 92 | `viz-gaz-futes-szerelo-szakemberek` | Gázkészülék javítás, karbantartás és gázszerviz | Reparatur und Wartung von Gasgeräten | Reparatur und Wartung von Gasgeräten | `gazkeszulek-javitas-es-gazszerviz` | **Missing long description**; gas work is regulated—country-specific authorization and safety review required. |
| 93 | `viz-gaz-futes-szerelo-szakemberek` | Gázhálózat tervezés, engedélyeztetés és MEO (MEOH) | Planung und Genehmigung von Gasinstallationen, Abnahme | Planung und Genehmigung von Gasinstallationen, Abnahme | `gazhalozat-tervezes-es-meo-ugyintezes` | Hungarian “MEO/MEOH” is not a local term; owner/technical editor must confirm what inspections and approvals are meant. |
| 94 | `viz-gaz-futes-szerelo-szakemberek` | Radiátoros és padlófűtés szerelés, rendszerátmosás | Heizkörper- und Fußbodenheizung, Anlagenreinigung | Heizkörper- und Fußbodenheizung, Anlagenreinigung | `futes-szerele-es-padlofutes-tisztitas` | Source wording/slug mismatch (“szerelés” typo in slug); translate intended meaning, keep slug. |
| 95 | `viz-gaz-futes-szerelo-szakemberek` | Hőszivattyú és klíma alapú fűtésrendszerek (Zöldenergia) | Heizsysteme mit Wärmepumpe und Klimagerät | Heizsysteme mit Wärmepumpe und Klimagerät | `hoszivattyu-es-megujulo-energia-rendszerek` | Slug mentions renewables more broadly than label; potential overlap with climate parent 936. |
| 96 | `viz-gaz-futes-szerelo-szakemberek` | Bojler szerelés, vízkőtelenítés és csere (Gáz és villany) | Boilerinstallation, Entkalkung und Austausch (Gas und Elektro) | Boilerinstallation, Entkalkung und Austausch (Gas und Elektro) | `bojler-szereles-es-vizkotelenites` | Gas and electrical work authorization requirements apply; source slug omits replacement. |
| 97 | `viz-gaz-futes-szerelo-szakemberek` | Vízlágyító és ivóvíz-tisztító rendszerek telepítése | Installation von Wasserenthärtungs- und Trinkwasseraufbereitungsanlagen | Installation von Wasserenthärtungs- und Trinkwasseraufbereitungsanlagen | `vizlagyito-es-ivoviz-tisztito-telepites` | — |
| 98 | `viz-gaz-futes-szerelo-szakemberek` | Ipari gépészet, távhő és B2B csőhálózat szerelés | Industrielle Gebäudetechnik, Fernwärme und Rohrleitungsbau (B2B) | Industrielle Gebäudetechnik, Fernwärme und Rohrleitungsbau (B2B) | `ipari-gepeszet-es-csorandszerek` | Source slug appears malformed; preserve. Broad industrial scope and credentials need review. |
| 99 | `klimaszereles-es-legtechnika` | Lakossági split és multi-split klíma telepítés | Installation von Split- und Multi-Split-Klimaanlagen | Installation von Split- und Multi-Split-Klimaanlagen | `lakossagi-klima-telepites-es-beuzemeles` | Slug includes commissioning while label does not; include only if intended. |
| 100 | `klimaszereles-es-legtechnika` | Garanciális klímatisztítás, karbantartás és antibakteriális fertőtlenítés | Klimaanlagenreinigung, Wartung und hygienische Desinfektion | Klimaanlagenreinigung, Wartung und hygienische Desinfektion | `klimatisztitas-karbantartas-es-fertotlenites` | Source says “garanciális” (warranty-covered); proposal omits this potentially misleading qualification. Owner choice on warranty claim. |
| 101 | `klimaszereles-es-legtechnika` | Klíma javítás, hibakód olvasás és gázutántöltés | Klimaanlagenreparatur, Fehlerdiagnose und Kältemittelservice | Klimaanlagenreparatur, Fehlerdiagnose und Kältemittelservice | `klimajavitas-es-hutoanyag-toltes` | Kältemittel handling may require certification; verify locally. |
| 102 | `klimaszereles-es-legtechnika` | Ipari légtechnika, szellőzőrendszerek és VRV/VRF gépészet (B2B) | Industrielle Lüftungsanlagen und VRV-/VRF-Klimatechnik (B2B) | Industrielle Lüftungsanlagen und VRV-/VRF-Klimatechnik (B2B) | `ipari-legtechnika-es-szellozorendszerek` | — |
| 103 | `viz-gaz-futes-szerelo-szakemberek` | Kéménybélelés, kondenzációs kémények és kamerás vizsgálat | Kaminsanierung, Abgassysteme für Brennwertgeräte und Kamerainspektion | Kaminsanierung, Abgassysteme für Brennwertgeräte und Kamerainspektion | `kemenybeleles-kondenzacios-kemeny-szereles` | Overlap with standalone chimney-lining parent 932; owner choice on taxonomy. |
| 104 | `viz-gaz-futes-szerelo-szakemberek` | Légtelenítés, beszabályozás és fűtési padló- és falfűtés zónázás | Entlüftung, hydraulischer Abgleich und Zonierung von Fußboden- und Wandheizungen | Entlüftung, hydraulischer Abgleich und Zonierung von Fußboden- und Wandheizungen | `futes-legtelenedes-es-hidraulikai-beszabalyozas` | Hungarian label appears malformed/unclear (“fűtési padló- és falfűtés zónázás”); owner choice required before translating source meaning. |
| 105 | `viz-gaz-futes-szerelo-szakemberek` | Háztartási gép bekötés és garanciális pecsételés (Mosógép, mosogatógép) | Anschluss von Haushaltsgeräten (Waschmaschine, Geschirrspüler) | Anschluss von Haushaltsgeräten (Waschmaschine, Geschirrspüler) | `mosogep-es-mosogatogep-bekotes` | Proposal omits “warranty seal”; that phrase is unclear and may imply authorized service. Owner/technical review required. |

## Owner decisions before any approval or publication

1. Approve each DE and AT label separately; in particular resolve every row marked **Owner choice**, regulatory/title checks, market-unsuitable service formats, likely duplicate/overlapping categories and ambiguous Hungarian wording. No flagged row is silently omitted or reclassified.
2. Confirm that short marketplace labels are the desired treatment where the Hungarian source is overly broad or an employment/business type rather than a bookable service. The proposals preserve the source row and group regardless.
3. Commission separate natural German (Germany) and Austrian German translations and editorial/legal review for every parent and child long description, short description, services text, SEO title/description and keywords. Parent long descriptions are present in the source; three child long descriptions are absent and must not be fabricated from these label proposals. Review claims and country-specific trades/regulated services before publication.
4. After approval only, implement through the proper country-specific workflow while retaining IDs/slugs/parent mapping and three groups. This review document does not authorize editing admin-managed source, live UI/public data, categories or deployment.
