<?php
// Egyszeri teszt hirdetés seeder — token védett
// Futtatás: https://www.szakmester.hu/php/seed-test-jobs.php?token=szak2024seed
// Futtatás után automatikusan törlődik.

$token = $_GET['token'] ?? '';
if ($token !== 'szak2024seed') {
    http_response_code(403);
    die(json_encode(['error' => 'Forbidden']));
}

header('Content-Type: application/json; charset=utf-8');

$jobsFile = __DIR__ . '/../admin-data/jobs-munkaborze.json';

$existing = [];
if (file_exists($jobsFile)) {
    $existing = json_decode(file_get_contents($jobsFile), true) ?: [];
}

// Ne seed-elje kétszer
foreach ($existing as $j) {
    if (isset($j['_seeded']) && $j['_seeded'] === true) {
        @unlink(__FILE__);
        die(json_encode(['ok' => false, 'msg' => 'Már seedelve volt — script törölve.']));
    }
}

$now = date('Y-m-d\TH:i:s.000\Z');
$maxId = 0;
foreach ($existing as $j) {
    if (isset($j['id']) && is_numeric($j['id']) && (int)$j['id'] > $maxId) {
        $maxId = (int)$j['id'];
    }
}
$nextId = $maxId + 1;

$newJobs = [

    // ── MEGLÉVŐ KATEGÓRIÁK ─────────────────────────────────────────
    [
        'id'          => $nextId++,
        'title'       => 'Teljes körű villanyszerelés – Panel lakás felújítás',
        'description' => 'Szakmester.hu csapatunk nevében ajánljuk ezt a mintahirdetést. Egy 60 m²-es panel lakás teljes villamos hálózatának korszerűsítése szükséges. Biztosítéktábla cseréje, régi alumínium vezetékek réz kábelre cserélése, új konnektorok és kapcsolók beszerelése. A munkát minősített villanyszerelőnek kell elvégeznie.',
        'category'    => 'Villanyszerelő',
        'city'        => 'Budapest',
        'county'      => 'Budapest',
        'zipCode'     => '1131',
        'startDate'   => '2026-07-20',
        'deadline'    => '2026-08-31',
        'posterName'  => 'Szakmester.hu Bemutató',
        'phone'       => '+36 30 654 7123',
        'email'       => 'info@szakmester.hu',
        'whatsappPhone' => '+36306547123',
        'viberPhone'  => null,
        'images'      => [],
        'approved'    => true,
        'approvedAt'  => $now,
        'createdAt'   => $now,
        '_seeded'     => true,
    ],
    [
        'id'          => $nextId++,
        'title'       => 'Fürdőszoba teljes felújítás – kőműves + burkoló munkák',
        'description' => 'Mintahirdetés a Szakmester.hu-tól. 8 m²-es fürdőszoba teljes körű felújítása: régi csempék leverése, falak egyengetése, vakolás, gőzálló szigetelés, új csempézés és burkolás (60×120 cm-es lapok), szaniterek cseréje. Munkakezdés: 3 héten belül.',
        'category'    => 'Kőműves',
        'city'        => 'Győr',
        'county'      => 'Győr-Moson-Sopron',
        'zipCode'     => '9021',
        'startDate'   => '2026-07-15',
        'deadline'    => '2026-09-01',
        'posterName'  => 'Szakmester.hu Bemutató',
        'phone'       => '+36 30 654 7123',
        'email'       => 'info@szakmester.hu',
        'whatsappPhone' => '+36306547123',
        'viberPhone'  => null,
        'images'      => [],
        'approved'    => true,
        'approvedAt'  => $now,
        'createdAt'   => $now,
        '_seeded'     => true,
    ],
    [
        'id'          => $nextId++,
        'title'       => 'Nappali és 2 hálószoba festése – minőségi kivitelezés',
        'description' => 'Szakmester.hu mintahirdetés. 90 m² lakás három helyiségének teljes festése: glettelés, alapozás, kétszeres festés prémium falfestékkel. Szín: fehér/törtfehér. Bútormentesített, szabad lakás. Gyors, precíz munkát várunk.',
        'category'    => 'Festő-mázoló',
        'city'        => 'Debrecen',
        'county'      => 'Hajdú-Bihar',
        'zipCode'     => '4025',
        'startDate'   => '2026-08-01',
        'deadline'    => '2026-09-15',
        'posterName'  => 'Szakmester.hu Bemutató',
        'phone'       => '+36 30 654 7123',
        'email'       => 'info@szakmester.hu',
        'whatsappPhone' => null,
        'viberPhone'  => '+36306547123',
        'images'      => [],
        'approved'    => true,
        'approvedAt'  => $now,
        'createdAt'   => $now,
        '_seeded'     => true,
    ],
    [
        'id'          => $nextId++,
        'title'       => 'Vízvezeték csere – öregített acél csövek réz/műanyag kiváltása',
        'description' => 'Mintahirdetés – Szakmester.hu. Egy 1970-es évekbeli társasház 4 emelet lakásainak közös vízvezeték rendszere teljes felújítást igényel. Kb. 80 fm-nyi acélcső kiváltása PPRC csövekre. A munkát mielőbb el kell kezdeni a tartós meghibásodások elkerülése érdekében.',
        'category'    => 'Vízvezeték-szerelő',
        'city'        => 'Pécs',
        'county'      => 'Baranya',
        'zipCode'     => '7621',
        'startDate'   => '2026-07-10',
        'deadline'    => '2026-08-15',
        'posterName'  => 'Szakmester.hu Bemutató',
        'phone'       => '+36 30 654 7123',
        'email'       => 'info@szakmester.hu',
        'whatsappPhone' => '+36306547123',
        'viberPhone'  => null,
        'images'      => [],
        'approved'    => true,
        'approvedAt'  => $now,
        'createdAt'   => $now,
        '_seeded'     => true,
    ],
    [
        'id'          => $nextId++,
        'title'       => 'Egyedi beépített szekrény – gardrób és TV-fal készítése',
        'description' => 'Szakmester.hu mintahirdetés. Hálószobába 3 ajtós tolóajtós gardrób (250×60×240 cm) és nappaliba design TV-fal tölgyfa furnérral, rejtett LED világítással. Modern, minimalista stílus. Méretre gyártott bútorokat keresünk. Ajánlatokat várunk.',
        'category'    => 'Asztalos',
        'city'        => 'Miskolc',
        'county'      => 'Borsod-Abaúj-Zemplén',
        'zipCode'     => '3525',
        'startDate'   => '2026-08-15',
        'deadline'    => '2026-10-01',
        'posterName'  => 'Szakmester.hu Bemutató',
        'phone'       => '+36 30 654 7123',
        'email'       => 'info@szakmester.hu',
        'whatsappPhone' => null,
        'viberPhone'  => null,
        'images'      => [],
        'approved'    => true,
        'approvedAt'  => $now,
        'createdAt'   => $now,
        '_seeded'     => true,
    ],
    [
        'id'          => $nextId++,
        'title'       => 'Kert kialakítás – gyepvetés, terasz, kerítés felújítás',
        'description' => 'Szakmester.hu mintahirdetés. 400 m²-es kert teljes rendezése: gyepszőnyeg fektetés, virágágyások kialakítása, fa terasz (5×4 m) burkolása bambuszszal, betonkerítés festése. Május-júniusi munkakezdést preferálunk. Részletes árajánlatot kérünk.',
        'category'    => 'Kertész',
        'city'        => 'Székesfehérvár',
        'county'      => 'Fejér',
        'zipCode'     => '8000',
        'startDate'   => '2026-07-25',
        'deadline'    => '2026-09-30',
        'posterName'  => 'Szakmester.hu Bemutató',
        'phone'       => '+36 30 654 7123',
        'email'       => 'info@szakmester.hu',
        'whatsappPhone' => '+36306547123',
        'viberPhone'  => null,
        'images'      => [],
        'approved'    => true,
        'approvedAt'  => $now,
        'createdAt'   => $now,
        '_seeded'     => true,
    ],

    // ── ÚJ / ISMERETLEN KATEGÓRIÁK — moderálásra vár ──────────────
    [
        'id'          => $nextId++,
        'title'       => 'Esküvői frizura és smink – augusztus 23-ra',
        'description' => 'Keresek tapasztalt fodrászt és sminkmestert esküvőmre (2026. aug. 23.). Menyasszony + 4 koszorúslány hajkészítése és sminkje szükséges. Helyszín: Budapest V. kerület. Reggel 7:00-kor kell kezdeni. Kérlek küldj portfóliót és árajánlatot!',
        'category'    => 'Fodrász',
        'city'        => 'Budapest',
        'county'      => 'Budapest',
        'zipCode'     => '1051',
        'startDate'   => '2026-08-23',
        'deadline'    => '2026-08-23',
        'posterName'  => 'Kovács Eszter',
        'phone'       => '+36 70 123 4567',
        'email'       => 'kovacs.eszter.menyasszony@gmail.com',
        'whatsappPhone' => '+36701234567',
        'viberPhone'  => null,
        'images'      => [],
        'approved'    => false,
        'rejected'    => false,
        'createdAt'   => $now,
        '_seeded'     => true,
        '_unknownCategory' => true,
    ],
    [
        'id'          => $nextId++,
        'title'       => 'Gél lakk és műköröm – rendszeres havi kezelés',
        'description' => 'Körmöst keresek rendszeres, havi 2x-es kezelésre. Gél lakk csere + nail art mintás díszítés. Budapest XIV. kerületben lakom, de az I-VII. kerületbe is bemegyek. Ajánlatokat várok árban is, minőségi munkát keresek.',
        'category'    => 'Körmös',
        'city'        => 'Budapest',
        'county'      => 'Budapest',
        'zipCode'     => '1141',
        'startDate'   => '2026-07-20',
        'deadline'    => '2026-12-31',
        'posterName'  => 'Nagy Réka',
        'phone'       => '+36 30 987 6543',
        'email'       => 'nagy.reka.kormos@gmail.com',
        'whatsappPhone' => null,
        'viberPhone'  => '+36309876543',
        'images'      => [],
        'approved'    => false,
        'rejected'    => false,
        'createdAt'   => $now,
        '_seeded'     => true,
        '_unknownCategory' => true,
    ],
    [
        'id'          => $nextId++,
        'title'       => 'Irodatakarítás – heti 2x, 300 m² iroda, Váci út',
        'description' => 'Takarítócéget vagy egyéni takarítót keresünk 300 m²-es irodahelyiség rendszeres (hétfő + csütörtök) takarítására. Feladatok: padlófelmosás, WC-k fertőtlenítése, tárgyalók tisztítása, konyha rendben tartása. Eszközök és vegyszerek biztosítottak. Megbízható, diszkrét munkavégzés szükséges.',
        'category'    => 'Takarítás',
        'city'        => 'Budapest',
        'county'      => 'Budapest',
        'zipCode'     => '1138',
        'startDate'   => '2026-08-01',
        'deadline'    => '2026-12-31',
        'posterName'  => 'BudaOffice Kft.',
        'phone'       => '+36 1 234 5678',
        'email'       => 'hr@budaoffice.hu',
        'whatsappPhone' => null,
        'viberPhone'  => null,
        'images'      => [],
        'approved'    => false,
        'rejected'    => false,
        'createdAt'   => $now,
        '_seeded'     => true,
        '_unknownCategory' => true,
    ],
];

$merged = array_merge($existing, $newJobs);

if (file_put_contents($jobsFile, json_encode($merged, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT))) {
    @unlink(__FILE__); // Script self-destructs
    echo json_encode([
        'ok'      => true,
        'added'   => count($newJobs),
        'total'   => count($merged),
        'msg'     => 'Teszt hirdetések sikeresen hozzáadva. Script törölve.',
        'seeded'  => array_map(fn($j) => ['id' => $j['id'], 'title' => $j['title'], 'category' => $j['category']], $newJobs),
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
} else {
    echo json_encode(['ok' => false, 'msg' => 'Írási hiba — ellenőrizze a jogosultságokat.']);
}
