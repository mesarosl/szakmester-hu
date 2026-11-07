<?php
declare(strict_types=1);

/* Shared, public-read-only banner configuration. Writes exist only in the authenticated admin include. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function networkAdMarkets(): array {
    return [
        'hu'=>['szakmester.hu','Szakmester.hu','hu'], 'de'=>['fachmeister.eu','Fachmeister.eu','de'],
        'at'=>['fachmeister.eu','Fachmeister.eu','de'], 'si'=>['mojmajstor.eu','MojMajstor.eu','sl'],
        'hr'=>['mojmajstor.eu','MojMajstor.eu','hr'], 'ba'=>['mojmajstor.eu','MojMajstor.eu','hr'],
        'me'=>['mojmajstor.eu','MojMajstor.eu','sr'], 'rs'=>['mojmajstor.eu','MojMajstor.eu','sr'],
        'rs-cyr'=>['mojmajstor.eu','MojMajstor.eu','sr-cyr'], 'mk'=>['mojmajstor.eu','MojMajstor.eu','mk'],
        'nl'=>['werkbijons.eu','WerkBijOns.eu','nl'], 'ro'=>['masterbun.ro','MasterBun.ro','ro'],
        'pl'=>['dobrymistrz.pl','DobryMistrz.pl','pl'], 'it'=>['mastrolavoro.it','MastroLavoro.it','it'],
    ];
}
function networkAdText(string $market): array {
    $lang = networkAdMarkets()[$market][2];
    $rows = [
        'hu'=>['Hirdetés','Előző hirdetés','Következő hirdetés','Szünet','Folytat','hirdetés','automatikus váltás szüneteltetve','automatikus váltás {seconds} mp múlva','automatikus váltás folytatva','3 hirdetés','Részletek','Megnyitás a YouTube-on','Ismerje meg az oldalt','Tájékozódjon a szakmákról és a lehetőségekről.','Bemutató hirdetés','Tiszta ablak, profi mozdulat.','Bemutató videó: Unger Consumer – ablakmosási útmutató az érdeklődőknek.','saját tájékoztatója az érdeklődőknek.','Szakember a műhelyben','Videó lejátszása'],
        'de'=>['Werbung','Vorherige Anzeige','Nächste Anzeige','Pause','Weiter','Anzeige','automatischer Wechsel pausiert','automatischer Wechsel in {seconds} Sek.','automatischer Wechsel fortgesetzt','3 Anzeigen','Mehr erfahren','Auf YouTube öffnen','Lernen Sie die Website kennen','Informationen zu Berufen und Möglichkeiten.','Beispielanzeige','Saubere Fenster, professionelle Handgriffe.','Beispielvideo: Unger Consumer – Anleitung zur Fensterreinigung.','eigene Informationen für Interessierte.','Fachkraft in der Werkstatt','Video abspielen'],
        'sl'=>['Oglas','Prejšnji oglas','Naslednji oglas','Premor','Nadaljuj','oglas','samodejno menjavanje ustavljeno','samodejna menjava čez {seconds} s','samodejno menjavanje nadaljevano','3 oglasi','Več informacij','Odpri na YouTubu','Spoznajte spletno stran','Informacije o poklicih in možnostih.','Predstavitveni oglas','Čista okna, strokovni gibi.','Predstavitveni video: Unger Consumer – navodila za čiščenje oken.','lastne informacije za obiskovalce.','Mojster v delavnici','Predvajaj video'],
        'hr'=>['Reklama','Prethodna reklama','Sljedeća reklama','Pauza','Nastavi','reklama','automatska izmjena zaustavljena','automatska izmjena za {seconds} s','automatska izmjena nastavljena','3 reklame','Više informacija','Otvori na YouTubeu','Upoznajte stranicu','Informacije o zanimanjima i mogućnostima.','Primjer reklame','Čisti prozori, stručni pokreti.','Primjer videa: Unger Consumer – upute za pranje prozora.','vlastite informacije za posjetitelje.','Majstor u radionici','Pokreni video'],
        'sr'=>['Reklama','Prethodna reklama','Sledeća reklama','Pauza','Nastavi','reklama','automatska promena zaustavljena','automatska promena za {seconds} s','automatska promena nastavljena','3 reklame','Više informacija','Otvori na YouTube-u','Upoznajte stranicu','Informacije o zanimanjima i mogućnostima.','Primer reklame','Čisti prozori, stručni pokreti.','Primer videa: Unger Consumer – uputstvo za pranje prozora.','sopstvene informacije za posetioce.','Majstor u radionici','Pokreni video'],
        'sr-cyr'=>['Реклама','Претходна реклама','Следећа реклама','Пауза','Настави','реклама','аутоматска промена заустављена','аутоматска промена за {seconds} с','аутоматска промена настављена','3 рекламе','Више информација','Отвори на YouTube-у','Упознајте страницу','Информације о занимањима и могућностима.','Пример рекламе','Чисти прозори, стручни покрети.','Пример видеа: Unger Consumer – упутство за прање прозора.','сопствене информације за посетиоце.','Мајстор у радионици','Покрени видео'],
        'mk'=>['Реклама','Претходна реклама','Следна реклама','Пауза','Продолжи','реклама','автоматското менување е запрено','автоматска промена за {seconds} с','автоматското менување е продолжено','3 реклами','Повеќе информации','Отвори на YouTube','Запознајте ја страницата','Информации за професиите и можностите.','Пример реклама','Чисти прозорци, професионални движења.','Пример видео: Unger Consumer – упатство за миење прозорци.','сопствени информации за посетителите.','Мајстор во работилница','Пушти видео'],
        'nl'=>['Advertentie','Vorige advertentie','Volgende advertentie','Pauze','Verder','advertentie','automatisch wisselen gepauzeerd','automatisch wisselen over {seconds} s','automatisch wisselen hervat','3 advertenties','Meer informatie','Openen op YouTube','Maak kennis met de website','Informatie over beroepen en mogelijkheden.','Voorbeeldadvertentie','Schone ramen, professionele bewegingen.','Voorbeeldvideo: Unger Consumer – uitleg over ramen wassen.','eigen informatie voor bezoekers.','Vakman in de werkplaats','Video afspelen'],
        'ro'=>['Publicitate','Anunțul anterior','Anunțul următor','Pauză','Continuă','anunț','schimbarea automată este oprită','schimbare automată în {seconds} s','schimbarea automată este reluată','3 anunțuri','Mai multe informații','Deschide pe YouTube','Descoperiți site-ul','Informații despre meserii și oportunități.','Anunț demonstrativ','Ferestre curate, mișcări profesionale.','Videoclip demonstrativ: Unger Consumer – ghid pentru spălarea ferestrelor.','informații proprii pentru vizitatori.','Meșter în atelier','Redă videoclipul'],
        'pl'=>['Reklama','Poprzednia reklama','Następna reklama','Pauza','Dalej','reklama','automatyczna zmiana wstrzymana','automatyczna zmiana za {seconds} s','automatyczna zmiana wznowiona','3 reklamy','Więcej informacji','Otwórz w YouTube','Poznaj stronę','Informacje o zawodach i możliwościach.','Przykładowa reklama','Czyste okna, fachowe ruchy.','Przykładowy film: Unger Consumer – instrukcja mycia okien.','własne informacje dla odwiedzających.','Fachowiec w warsztacie','Odtwórz film'],
        'it'=>['Pubblicità','Annuncio precedente','Annuncio successivo','Pausa','Continua','annuncio','rotazione automatica in pausa','rotazione automatica tra {seconds} s','rotazione automatica ripresa','3 annunci','Ulteriori informazioni','Apri su YouTube','Scopri il sito','Informazioni sui mestieri e sulle opportunità.','Annuncio dimostrativo','Finestre pulite, gesti professionali.','Video dimostrativo: Unger Consumer – guida alla pulizia delle finestre.','informazioni proprie per i visitatori.','Artigiano in officina','Riproduci video'],
    ];
    return array_combine(['label','previous','next','pause','resume','ad','paused','nextIn','resumed','series','details','youtube','explore','intro','demo','videoTitle','videoCaption','siteCaption','alt','play'], $rows[$lang]);
}
function networkAdHost(): string {
    return preg_replace('/^www\./', '', strtolower(explode(':', (string)($_SERVER['HTTP_HOST'] ?? 'szakmester.hu'))[0]));
}
function networkAdStore(string $market, string $root): string {
    if (!isset(networkAdMarkets()[$market])) throw new InvalidArgumentException('Ismeretlen ország.');
    $host = networkAdHost();
    if ($host === 'fachmeister.eu' && in_array($market, ['at','de'], true)) return $root.'/admin-data-'.$market.'/ad-slider.json';
    if ($host === 'mojmajstor.eu' && in_array($market, ['si','hr','ba','me','rs','rs-cyr','mk'], true)) {
        return $root.'/admin-data-'.($market === 'rs-cyr' ? 'rs' : $market).'/ad-slider'.($market === 'rs-cyr' ? '-cyr' : '').'.json';
    }
    if ($host === 'szakmester.hu' || in_array($host, ['localhost','127.0.0.1'], true)) {
        if (!in_array($market, ['hu','nl','ro','pl','it'], true)) throw new InvalidArgumentException('Ez az ország a saját adminjában kezelhető.');
        return $root.'/admin-data/ad-slider'.($market === 'hu' ? '' : '-'.$market).'.json';
    }
    throw new InvalidArgumentException('Nem megfelelő országos tárhely.');
}
function networkAdYoutube(string $input): string {
    $url = parse_url($input);
    if (!is_array($url) || ($url['scheme'] ?? '') !== 'https' || isset($url['user'], $url['pass']) || isset($url['user']) || isset($url['pass']) || isset($url['port'])) return '';
    $host = strtolower($url['host'] ?? '');
    $id = '';
    if ($host === 'youtu.be') $id = trim($url['path'] ?? '', '/');
    elseif (in_array($host, ['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'], true)) {
        if (($url['path'] ?? '') === '/watch') { parse_str($url['query'] ?? '', $query); $id = $query['v'] ?? ''; }
        elseif (preg_match('#^/(?:embed|shorts|live)/([A-Za-z0-9_-]{11})/?$#D', $url['path'] ?? '', $match)) $id = $match[1];
    }
    return is_string($id) && preg_match('/^[A-Za-z0-9_-]{11}$/D', $id) ? $id : '';
}
function networkAdDuration(mixed $value): ?int {
    if ($value === null || $value === '') return null;
    if ((!is_string($value) && !is_int($value)) || !preg_match('/^\d{1,5}$/D',(string)$value) || (int)$value < 1 || (int)$value > 86400) {
        throw new InvalidArgumentException('A videó megjelenési ideje egész másodperc legyen, 1 és 86400 között, vagy hagyja üresen (15 másodperc).');
    }
    return (int)$value;
}
function networkAdUrl(string $value): bool {
    if ($value === '') return true;
    if (preg_match('/[\x00-\x20\\\\]/', $value) || strlen($value) > 2000) return false;
    if ($value[0] === '/' && !str_starts_with($value, '//')) {
        $decoded = rawurldecode(explode('?', $value)[0]);
        return !preg_match('#(?:^|/)\.\.(?:/|$)|[\\\\\x00]#', $decoded);
    }
    $parts = parse_url($value);
    return filter_var($value, FILTER_VALIDATE_URL) && is_array($parts)
        && in_array($parts['scheme'] ?? '', ['https','http'], true) && !isset($parts['user']) && !isset($parts['pass']);
}
function networkAdDefaults(string $market, string $root): array {
    [$domain,$brand] = networkAdMarkets()[$market];
    $t = networkAdText($market);
    $image = 'https://www.szakmester.hu/images/hero-3.png';
    $base = ['kind'=>'image','imageUrl'=>$image,'youtubeUrl'=>'','youtubeId'=>'','linkUrl'=>'https://www.'.$domain.'/','altText'=>$t['alt'],'title'=>$t['explore'],'body'=>$t['intro'],'caption'=>$brand.' – '.$t['siteCaption']];
    $first = $base;
    if ($market === 'hu' && is_file($root.'/admin-data/banners.json')) {
        $zone = new DateTimeZone('Europe/Vienna');
        $now = new DateTimeImmutable('now',$zone);
        $old = json_decode(file_get_contents($root.'/admin-data/banners.json'), true);
        foreach (is_array($old) ? $old : [] as $b) {
            if (empty($b['active']) || !in_array($b['page'] ?? '', ['home_hero','/','all','*','all_leaderboard'], true)) continue;
            if (($b['slot'] ?? 'top') === 'studio' ? (int)($b['studioPosition'] ?? 0) !== 1 : !in_array($b['slot'] ?? 'top',['top',''],true)) continue;
            try {
                if (!empty($b['startsAt']) && new DateTimeImmutable($b['startsAt'],$zone) > $now) continue;
                if (!empty($b['expiresAt'])) {
                    $until = $b['expiresAt'];
                    if (preg_match('/^\d{4}-\d{2}-\d{2}$/D', $until)) $until .= 'T23:59:59';
                    if (new DateTimeImmutable($until,$zone) <= $now) continue;
                }
            } catch (Throwable $e) { continue; }
            if (!empty($b['imageUrl']) && networkAdUrl((string)$b['imageUrl'])) $first['imageUrl'] = $b['imageUrl'];
            foreach (['title','body','linkUrl','altText'] as $key) if (!empty($b[$key]) && is_string($b[$key])) $first[$key] = $b[$key];
            break;
        }
        $first['caption'] = 'Szakmester.hu saját tájékoztatója – a szakmakategóriákat kereső látogatóknak.';
    }
    $video = array_replace($base, ['kind'=>'video','title'=>$t['videoTitle'],'body'=>'Unger Consumer','caption'=>$t['videoCaption'],'imageUrl'=>'','youtubeUrl'=>'https://www.youtube.com/watch?v=HtTHf3ZGrgo','youtubeId'=>'HtTHf3ZGrgo','linkUrl'=>'']);
    $third = array_replace($base, ['title'=>$brand,'body'=>$t['intro'],'caption'=>$t['demo'].': '.$brand.' – '.$t['siteCaption']]);
    return ['active'=>true,'slides'=>[$first,$video,$third]];
}
function networkAdLoad(string $market, string $root): array {
    $file = networkAdStore($market, $root);
    if (!is_file($file)) return ['record'=>networkAdDefaults($market,$root),'revision'=>'initial'];
    $raw = file_get_contents($file);
    if ($raw === false) throw new RuntimeException('A hirdetés nem olvasható.');
    $decoded = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
    if (!is_array($decoded) || !isset($decoded['slides']) || count($decoded['slides']) !== 3) throw new RuntimeException('Sérült hirdetési adat.');
    return ['record'=>$decoded,'revision'=>hash('sha256',$raw)];
}
function networkAdDecorate(array $record, string $market): array {
    $record['brand'] = networkAdMarkets()[$market][1];
    $record['i18n'] = networkAdText($market);
    $record['market'] = $market;
    $record['prototype'] = false;
    foreach ($record['slides'] as &$slide) {
        $slide['durationSeconds'] = ($slide['kind'] ?? '') === 'video' ? networkAdDuration($slide['durationSeconds'] ?? null) : null;
        $slide['youtubeId'] = networkAdYoutube((string)($slide['youtubeUrl'] ?? ''));
        foreach (['imageUrl','linkUrl'] as $key) {
            $url = (string)($slide[$key] ?? '');
            if ($url !== '' && $url[0] === '/') $slide[$key] = 'https://www.'.networkAdMarkets()[$market][0].$url;
        }
    }
    unset($slide);
    return $record;
}
if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('Access-Control-Allow-Origin: *');
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') { http_response_code(405); echo '{"error":"Read only"}'; exit; }
    try {
        $market = (string)($_GET['market'] ?? 'hu');
        $data = networkAdLoad($market, dirname(__DIR__));
        echo json_encode(['record'=>networkAdDecorate($data['record'],$market),'revision'=>$data['revision']], JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
    } catch (Throwable $e) { http_response_code(503); echo '{"error":"Advertisement configuration unavailable"}'; }
}