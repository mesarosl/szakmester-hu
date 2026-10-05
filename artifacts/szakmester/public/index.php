<?php
// SITE CONTENT PROTECTION PHP
require_once __DIR__ . '/php/content-protection/guard.php';
\Szakmester\Security\guardPublicDocument();

// ═══════════════════════════════════════════════════════════
//  Szakmester.hu — Dinamikus SEO meta injector v2
//  Placeholder-alapú str_replace — Loopia PHP 7/8 kompatibilis
//  Az index.html-ben __SZ_TITLE__, __SZ_DESC__, __SZ_KW__,
//  __SZ_CANON__, __SZ_NOSCRIPT__ helyőrzők vannak.
// ═══════════════════════════════════════════════════════════

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = rtrim($uri ?: '/', '/') ?: '/';
if ($uri === '/regisztracio/munkas') {
  header('Location: /munkakereso-jelentkezes.php', true, 302);
  exit;
}
if ($uri === '/regisztracio/mester' || $uri === '/regisztracio/megrendelo') {
  $accountRole = $uri === '/regisztracio/mester' ? 'master' : 'megrendelo';
  $originalQuery = array();
  parse_str((string)(parse_url($_SERVER['REQUEST_URI'], PHP_URL_QUERY) ?: ''), $originalQuery);
  $accountQuery = 'role=' . $accountRole;
  foreach (array('worker_verify', 'worker_reset') as $tokenType) {
    if (isset($originalQuery[$tokenType]) && is_string($originalQuery[$tokenType])
      && preg_match('/^[a-f0-9]{64}$/', $originalQuery[$tokenType])) {
      $accountQuery .= '&' . $tokenType . '=' . rawurlencode($originalQuery[$tokenType]);
    }
  }
  header('Location: /account-jelentkezes.php?' . $accountQuery, true, 302);
  exit;
}
$masterBasePath = '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester';
$jobBasePath = '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok';
if ($uri === '/szakmesterek' || preg_match('#^/szakmesterek/[a-zA-Z0-9-]+$#', $uri)) {
  $legacyQuery = parse_url($_SERVER['REQUEST_URI'], PHP_URL_QUERY);
  header('Location: ' . $masterBasePath . substr($uri, strlen('/szakmesterek'))
    . ($legacyQuery === null ? '' : '?' . str_replace(array("\r", "\n"), '', $legacyQuery)), true, 301);
  exit;
}
if ($uri === '/munkaborze' || preg_match('#^/munkaborze/[a-zA-Z0-9-]+$#', $uri)) {
  $legacyQuery = parse_url($_SERVER['REQUEST_URI'], PHP_URL_QUERY);
  header('Location: ' . $jobBasePath . substr($uri, strlen('/munkaborze'))
    . ($legacyQuery === null ? '' : '?' . str_replace(array("\r", "\n"), '', $legacyQuery)), true, 301);
  exit;
}
if ($uri === '/reklamanyagok') {
  header('Location: /kontakt', true, 301);
  exit;
}
$qs  = array();
parse_str(parse_url($_SERVER['REQUEST_URI'], PHP_URL_QUERY) ?: '', $qs);

$rawVaros = $qs['varos'] ?? '';
$varos = is_string($rawVaros) && strlen($rawVaros) <= 160
  ? (preg_replace('/[\x00-\x1F\x7F]/', '', trim($rawVaros)) ?? '')
  : '';
$rawKatSlug = $qs['kategoria'] ?? '';
$katSlug = is_string($rawKatSlug)
  ? preg_replace('/[^a-z]/', '', strtolower(trim($rawKatSlug)))
  : '';

$kat = array(
  'villanyszerelo' => 'Villanyszerelo',
  'vizszerelo'     => 'Vizszerelo',
  'komuves'        => 'Komuves',
  'festo'          => 'Festo',
  'acs'            => 'Acs',
  'burkolo'        => 'Burkolo',
  'gazszerelo'     => 'Gazszerelo',
  'tetofedo'       => 'Tetofedo',
  'klimaszerelo'   => 'Klimaszerelo',
  'asztalos'       => 'Asztalos',
  'kertesz'        => 'Kertesz',
  'autoszerelo'    => 'Autoszerelo',
);

$katNevRaw = isset($kat[$katSlug]) ? $kat[$katSlug] : '';

$katNevHu = array(
  'villanyszerelo' => 'Villanyszerelo',
  'vizszerelo'     => 'Vizszerelo',
  'komuves'        => 'Komuves',
  'festo'          => 'Festo',
  'acs'            => 'Acs',
  'burkolo'        => 'Burkolo',
  'gazszerelo'     => 'Gazszerelo',
  'tetofedo'       => 'Tetofedo',
  'klimaszerelo'   => 'Klimaszerelo',
  'asztalos'       => 'Asztalos',
  'kertesz'        => 'Kertesz',
  'autoszerelo'    => 'Autoszerelo',
);

$katNev = isset($katNevHu[$katSlug]) ? $katNevHu[$katSlug] : '';

$BASE = 'https://www.szakmester.hu';

// A tiszta kategória-URL-ek metaadatai ugyanabból az élő katalógusból és
// védett admin-leírásból származnak, mint a nyilvános kategória-végpont.
$categoryBasePath = '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai';
$categoryPath = rawurldecode($uri);
if ($categoryPath === '/mesterségek'
  || preg_match('#^/mesterségek(?:/[a-z0-9]+(?:-[a-z0-9]+)*){1,2}$#u', $categoryPath)) {
  header('Location: ' . $categoryBasePath . substr($categoryPath, strlen('/mesterségek')), true, 301);
  exit;
}
$categoryIndex = $categoryPath === $categoryBasePath;
$categorySlug = null;
$categoryParent = null;
$categoryChild = null;
if (preg_match('#^' . preg_quote($categoryBasePath, '#') . '/([a-z0-9]+(?:-[a-z0-9]+)*)(?:/([a-z0-9]+(?:-[a-z0-9]+)*))?$#', $categoryPath, $categoryMatch)) {
  $categoryParent = $categoryMatch[1];
  $categoryChild = $categoryMatch[2] ?? null;
  if ($categoryChild === null) $categorySlug = $categoryParent;
}
$categoryItems = array();
$categoryPages = array();
$categoryItem = null;
$categoryPage = null;
$subcategoryItem = null;
$robots = 'index, follow';
if ($categoryIndex || $categoryParent !== null) {
  $catalogue = json_decode((string)@file_get_contents(__DIR__ . '/data/categories.json'), true);
  if (!is_array($catalogue)) {
    http_response_code(503);
    $robots = 'noindex, follow';
  } else {
    foreach ($catalogue as $item) {
      if (is_array($item) && !empty($item['slug']) && !empty($item['name']) && ($item['isActive'] ?? true)) {
        $categoryItems[$item['slug']] = $item;
      }
    }
    if ($categoryParent !== null && !isset($categoryItems[$categoryParent])) {
      foreach ($categoryItems as $currentSlug => $item) {
        if (in_array($categoryParent, is_array($item['aliases'] ?? null) ? $item['aliases'] : [], true)) {
          header('Location: ' . $categoryBasePath . '/' . rawurlencode($currentSlug)
            . ($categoryChild === null ? '' : '/' . rawurlencode($categoryChild)), true, 301);
          exit;
        }
      }
    }
  }
  $protectedPages = __DIR__ . '/admin-data/category-pages.json';
  $pageFile = is_file($protectedPages) ? $protectedPages : __DIR__ . '/data/category-pages.json';
  $loadedPages = json_decode((string)@file_get_contents($pageFile), true);
  if (is_array($loadedPages)) {
    foreach ($loadedPages as $item) {
      if (is_array($item) && isset($categoryItems[$item['slug'] ?? ''])) {
        $categoryPages[$item['slug']] = $item;
      }
    }
  }
  if ($categorySlug !== null) {
    $categoryItem = $categoryItems[$categorySlug] ?? null;
    $categoryPage = $categoryPages[$categorySlug] ?? null;
    if ($categoryItem === null) {
      http_response_code(404);
      $robots = 'noindex, follow';
    } elseif (trim((string)($categoryPage['description'] ?? '')) === ''
      && trim((string)($categoryPage['shortDescription'] ?? '')) === '') {
      // Amíg a tulajdonos nem ír leírást, ne indexeljünk üres, generált lapot.
      $robots = 'noindex, follow';
    }
  }
  if ($categoryChild !== null) {
    $children = json_decode((string)@file_get_contents(__DIR__ . '/admin-data/subcategories.json'), true);
    if (is_array($children)) {
      foreach ($children as $child) {
        if (is_array($child) && ($child['parentSlug'] ?? '') === $categoryParent
          && ($child['slug'] ?? '') === $categoryChild) {
          $subcategoryItem = $child;
          break;
        }
      }
    }
    if (!isset($categoryItems[$categoryParent]) || $subcategoryItem === null) {
      http_response_code(404);
      $robots = 'noindex, follow';
    } elseif (trim((string)($subcategoryItem['description'] ?? '')) === ''
      && trim((string)($subcategoryItem['shortDescription'] ?? '')) === '') {
      $robots = 'noindex, follow';
    }
  }
}

if ($uri === $masterBasePath) {
  if ($varos && $katNev) {
    $title = $katNev . ' ' . $varos . ' - Megbizhato szakember kereses | SZAKMESTER.HU';
    $desc  = 'Keress ellenorzott ' . $katNev . '-t ' . $varos . ' es kozeleben! Tapasztalt mesterek, ingyenes arajanlat, kozvetlen kapcsolatfelvetel. Szakmester.hu - Magyarorszag #1 szakember-keresoje.';
    $kw    = $katNev . ' ' . $varos . ', megbizhato ' . $katNev . ' ' . $varos . ', olcso ' . $katNev . ' ' . $varos . ', legjobb ' . $katNev . ' ' . $varos . ', szakember ' . $varos . ', mester ' . $varos . ', felujitas ' . $varos;
    $canon = $BASE . $masterBasePath . '?varos=' . rawurlencode($varos) . '&kategoria=' . $katSlug;
  } elseif ($varos) {
    $title = 'Szakemberek ' . $varos . ' - Villanyszerelo, Komuves, Festo es 70+ szakma | SZAKMESTER.HU';
    $desc  = 'Megbizhato mesteremberek ' . $varos . ' es kozeleben: villanyszerelo, vizszerelo, komuves, festo, burkolo, gazszerelo es 70+ mas szakma. Ingyenes kapcsolatfelvetel. Szakmester.hu.';
    $kw    = 'szakember ' . $varos . ', mester ' . $varos . ', villanyszerelo ' . $varos . ', vizszerelo ' . $varos . ', komuves ' . $varos . ', festo ' . $varos . ', burkolo ' . $varos . ', szaki ' . $varos . ', felujitas ' . $varos;
    $canon = $BASE . $masterBasePath . '?varos=' . rawurlencode($varos);
  } elseif ($katNev) {
    $title = $katNev . ' kereses - Ellenorzott ' . $katNev . 'ok Magyarorszagon | SZAKMESTER.HU';
    $desc  = 'Talaldd meg a legjobb ' . $katNev . '-t Magyarorszag barmelyik varosaban! Ellenorzott, tapasztalt mesterek, ingyenes arajanlat. Szakmester.hu.';
    $kw    = $katNev . ', megbizhato ' . $katNev . ', olcso ' . $katNev . ', legjobb ' . $katNev . ', ' . $katNev . ' Budapest, ' . $katNev . ' Debrecen, ' . $katNev . ' Pecs';
    $canon = $BASE . $masterBasePath . '?kategoria=' . $katSlug;
  } else {
    $title = 'Szakember kereses - Villanyszerelo, Komuves, Festo es 70+ szakma | SZAKMESTER.HU';
    $desc  = 'Magyarorszag legnagyobb szakember-keresoje. Villanyszerelo, vizszerelo, komuves, festo, burkolo, gazszerelo - 70+ szakma, 1400+ helyszin. Ellenorzott mesterek, ingyenes ajanlatkeresz.';
    $kw    = 'szakember kereso, mesterember kereso, villanyszerelo, vizszerelo, komuves, festo, burkolo, gazszerelo, acs, tetofedo, klimaszerelo, asztalos, kertesz, autoszerelo, megbizhato mester, jo szaki, joszaki';
    $canon = $BASE . $masterBasePath;
  }
} elseif (preg_match('#^' . preg_quote($masterBasePath, '#') . '/[a-zA-Z0-9-]+$#', $uri)) {
  // A nyilvános profilok szünetelnek; ne indexeljünk személyes adat nélküli héjoldalt.
  $title = 'Szakmesterprofil – jelenleg nem elérhető | SZAKMESTER.HU';
  $desc = 'A szakmesterprofilok nyilvános megjelenítése jelenleg szünetel.';
  $kw = 'szakmesterprofil';
  $canon = $BASE . $uri;
  $robots = 'noindex, follow';
} elseif ($uri === $jobBasePath) {
  if ($varos) {
    $title = 'Munkaborze ' . $varos . ' - Szakmai hirdetesek | SZAKMESTER.HU';
    $desc  = $varos . ' es kozeleben feladott munkahirdetek - komuves, festo, villanyszerelo es mas szakmak. Adj fel ingyen hirdetest. Szakmester.hu';
    $kw    = 'munkaborze ' . $varos . ', munka ' . $varos . ', szakmai munka ' . $varos . ', felujitasi munka ' . $varos;
    $canon = $BASE . $jobBasePath . '?varos=' . rawurlencode($varos);
  } else {
    $title = 'Munkaborze - Szakmai munkahirdetek Magyarorszagon | SZAKMESTER.HU';
    $desc  = 'Bongeszd Magyarorszag szakmai munkahirdetekeit! Komuves, festo, villanyszerelo es mas szakmak munkai. Adj fel ingyen hirdetest. Szakmester.hu';
    $kw    = 'munkaborze, szakmai munka, mester munka, villanyszerelo munka, komuves munka, festo munka, ingyenes munkahirdetes';
    $canon = $BASE . $jobBasePath;
  }
} elseif (preg_match('#^' . preg_quote($jobBasePath, '#') . '/[a-zA-Z0-9-]+$#', $uri)) {
  $title = 'Munkahirdetés – jelenleg nem elérhető | SZAKMESTER.HU';
  $desc = 'A munkahirdetések nyilvános megjelenítése jelenleg szünetel.';
  $kw = 'munkahirdetés';
  $canon = $BASE . $uri;
  $robots = 'noindex, follow';
} elseif ($uri === '/munkat-keresok') {
  $title = 'Munkat keresok - Szakemberek oneletrajzai | SZAKMESTER.HU';
  $desc  = 'Bongeszd Magyarorszag szakmai munkakeresiket! Villanyszerelok, komuvesek, festok es mas mesterek, akik munkat keresnek. Szakmester.hu';
  $kw    = 'munkat kereso szakember, villanyszerelo munkat keres, komuves munkat keres, festo munkat keres, mester profil';
  $canon = $BASE . '/munkat-keresok';
} elseif ($uri === '/tippek-trukkok') {
  $title = 'Tippek es Trukkök - Szakmai tanacsok haztulajdonosoknak | SZAKMESTER.HU';
  $desc  = 'Hasznos tippek: mikor hivj szakembert, mit csinallj egyedul, hogyan valassz megbizhato mestert. Villanyszerelo, festo, komuves tanacsok. Szakmester.hu.';
  $kw    = 'villanyszerelo tippek, felujitas tippek, mesterember tanacsok, komuves tanacsok, haztartas trukkök, lakasfelujitas utmutato';
  $canon = $BASE . '/tippek-trukkok';
} elseif ($uri === '/hirdetes-feladasa') {
  $title = 'Hirdetes feladasa - Keress szakembert ingyen | SZAKMESTER.HU';
  $desc  = 'Adj fel ingyen munkahirdetest! Ere el a legjobb szakembereket gyorsan - villanyszerelo, komuves, festo es 70+ szakma. Szakmester.hu.';
  $kw    = 'hirdetes feladas, ingyenes hirdetes, szakmai munkahirdetes, mesterember kereses';
  $canon = $BASE . '/hirdetes-feladasa';
} elseif (strpos($uri, '/regisztracio') === 0) {
  $title = 'Regisztracio - Legyen lathato mesterkent | SZAKMESTER.HU';
  $desc  = 'Regisztraljoon mesterkent a Szakmester.hu-n! Ingyenes regisztracio - ere el a potencialis megrendeloket. Szakmester.hu.';
  $kw    = 'mester regisztracio, szakember regisztracio, regisztraliok mesternek, mesterember profil';
  $canon = $BASE . '/regisztracio';
} elseif ($uri === '/kontakt') {
  $title = 'Kapcsolat - Irjon nekunk | SZAKMESTER.HU';
  $desc  = 'Kapcsolatfelvetel a Szakmester.hu csapataval. Telefon: +36 30 654 7123. E-mail: info@szakmester.hu.';
  $kw    = 'szakmester kapcsolat, szakmester telefon, szakmester email, kapcsolatfelvetel';
  $canon = $BASE . '/kontakt';
} elseif ($categoryIndex) {
  $title = 'Mesterségek leírása – szakmakategóriák | SZAKMESTER.HU';
  $desc = 'Ismerje meg a szakmakategóriákat és a mesterségek leírását. Válasszon kategóriát a részletes tudnivalókhoz.';
  $kw = 'mesterségek, szakmák leírása, szakmakategóriák';
  $canon = $BASE . $categoryBasePath;
} elseif ($categorySlug !== null) {
  $name = $categoryItem['name'] ?? 'Ismeretlen kategória';
  $title = trim((string)($categoryPage['metaTitle'] ?? '')) ?: $name . ' – szakma leírása | SZAKMESTER.HU';
  $desc = trim((string)($categoryPage['metaDescription'] ?? ''))
    ?: (trim((string)($categoryPage['shortDescription'] ?? '')) ?: $name . ' kategória a Szakmester.hu-n.');
  $kw = trim((string)($categoryPage['keywords'] ?? '')) ?: $name;
  $canon = $BASE . $categoryBasePath . '/' . rawurlencode($categorySlug);
} elseif ($categoryChild !== null) {
  $name = $subcategoryItem['name'] ?? 'Ismeretlen alkategória';
  $title = trim((string)($subcategoryItem['metaTitle'] ?? '')) ?: $name . ' – alkategória | SZAKMESTER.HU';
  $desc = trim((string)($subcategoryItem['metaDescription'] ?? ''))
    ?: (trim((string)($subcategoryItem['shortDescription'] ?? '')) ?: $name . ' alkategória a Szakmester.hu-n.');
  $kw = trim((string)($subcategoryItem['keywords'] ?? '')) ?: $name;
  $canon = $BASE . $categoryBasePath . '/' . rawurlencode($categoryParent) . '/' . rawurlencode($categoryChild);
} else {
  $title = 'SZAKMESTER.HU - Jo mesterek, top szakemberek Magyarorszagon';
  $desc  = 'Szakmester.hu - Magyarorszag #1 mesterember-keresoje. Jo mesterek, ugyes szakik, olcso mesteremberek - 70+ szakma, ingyenes kereses. Villanyszerelo, vizszerelo, komuves, festo es mas szakemberek.';
  $kw    = 'jo mesterek, jo szaki, top mesterek, ugyes mesterek, olcso mesterek, joszaki, Magyarorszag top mesterei, mesterember kereso, villanyszerelo, vizszerelo, komuves, festo, acs, burkolo, gazszerelo, tetofedo, klimaszerelo, asztalos, kertesz, autoszerelo, ingyenes szakember kereses, szakmester.hu';
  $canon = $BASE . '/';
}

// ─── index.html beolvasasa ────────────────────────────────
$htmlFile = __DIR__ . '/index.html';
if (!file_exists($htmlFile)) {
  header('HTTP/1.1 503 Service Unavailable');
  echo '<!DOCTYPE html><html lang="hu"><head><meta charset="UTF-8"><title>Hamarosan - Szakmester.hu</title></head><body><h1>Szakmester.hu - Hamarosan</h1><p>Telefon: +36 30 654 7123</p></body></html>';
  exit;
}

$html = file_get_contents($htmlFile);
if ($html === false) {
  header('HTTP/1.1 503 Service Unavailable');
  echo '<!DOCTYPE html><html lang="hu"><head><meta charset="UTF-8"><title>Hiba</title></head><body><h1>Hiba</h1></body></html>';
  exit;
}

// ─── Noscript blokk ───────────────────────────────────────
$ns = '<noscript><div style="font-family:Arial,sans-serif;max-width:1100px;margin:0 auto;padding:20px">'
  . '<h1 style="color:#0f1f4a">' . $title . '</h1>'
  . '<p>' . $desc . '</p>'
  . '<h2 style="color:#1e3a8a">Szakma kategoriak</h2>'
  . '<ul>'
  . '<li><a href="/szakmesterek?kategoria=villanyszerelo" style="color:#f97316">Villanyszerelo</a></li>'
  . '<li><a href="/szakmesterek?kategoria=vizszerelo" style="color:#f97316">Vizszerelo</a></li>'
  . '<li><a href="/szakmesterek?kategoria=komuves" style="color:#f97316">Komuves</a></li>'
  . '<li><a href="/szakmesterek?kategoria=festo" style="color:#f97316">Festo</a></li>'
  . '<li><a href="/szakmesterek?kategoria=acs" style="color:#f97316">Acs</a></li>'
  . '<li><a href="/szakmesterek?kategoria=burkolo" style="color:#f97316">Burkolo</a></li>'
  . '<li><a href="/szakmesterek?kategoria=gazszerelo" style="color:#f97316">Gazszerelo</a></li>'
  . '<li><a href="/szakmesterek?kategoria=tetofedo" style="color:#f97316">Tetofedo</a></li>'
  . '<li><a href="/szakmesterek?kategoria=klimaszerelo" style="color:#f97316">Klimaszerelo</a></li>'
  . '<li><a href="/szakmesterek?kategoria=asztalos" style="color:#f97316">Asztalos</a></li>'
  . '<li><a href="/szakmesterek?kategoria=kertesz" style="color:#f97316">Kertesz</a></li>'
  . '<li><a href="/szakmesterek?kategoria=autoszerelo" style="color:#f97316">Autoszerelo</a></li>'
  . '</ul>'
  . '<h2 style="color:#1e3a8a">Szakemberek varosonkent</h2>'
  . '<ul>'
  . '<li><a href="/szakmesterek?varos=Budapest">Szakember Budapest</a></li>'
  . '<li><a href="/szakmesterek?varos=Debrecen">Szakember Debrecen</a></li>'
  . '<li><a href="/szakmesterek?varos=Pecs">Szakember Pecs</a></li>'
  . '<li><a href="/szakmesterek?varos=Gyor">Szakember Gyor</a></li>'
  . '<li><a href="/szakmesterek?varos=Miskolc">Szakember Miskolc</a></li>'
  . '<li><a href="/szakmesterek?varos=Szeged">Szakember Szeged</a></li>'
  . '<li><a href="/szakmesterek?varos=Nyiregyhaza">Szakember Nyiregyhaza</a></li>'
  . '<li><a href="/szakmesterek?varos=Kecskemet">Szakember Kecskemet</a></li>'
  . '</ul>'
  . '<p><a href="/">Fooldal</a> | <a href="' . $masterBasePath . '">Osszes szakember</a> | <a href="' . $jobBasePath . '">Munkaborze</a></p>'
  . '<p>Telefon: <a href="tel:+36306547123">+36 30 654 7123</a> | Email: <a href="mailto:info@szakmester.hu">info@szakmester.hu</a></p>'
  . '</div></noscript>';

// Public listings are paused; do not expose historical listing claims to no-JS visitors.
$ns = '<noscript><p>A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek. '
    . '<a href="' . $categoryBasePath . '">Kategóriák</a></p></noscript>';
if ($categoryIndex || $categorySlug !== null || $categoryChild !== null) {
  $escapeContent = static function ($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
  };
  if ($categoryIndex) {
    $ns = '<noscript><main><h1>Mesterségek leírása</h1><ul>';
    foreach ($categoryItems as $slug => $item) {
      $ns .= '<li><a href="' . $categoryBasePath . '/' . rawurlencode($slug) . '">'
        . $escapeContent($item['name']) . '</a>';
      if (!empty($categoryPages[$slug]['shortDescription'])) {
        $ns .= ' – ' . $escapeContent($categoryPages[$slug]['shortDescription']);
      }
      $ns .= '</li>';
    }
    $ns .= '</ul></main></noscript>';
  } elseif ($categorySlug !== null) {
    $ns = '<noscript><main><h1>' . $escapeContent($categoryItem['name'] ?? 'A kategória nem található')
      . '</h1>';
    if ($categoryPage && !empty($categoryPage['description'])) {
      $ns .= '<p>' . nl2br($escapeContent($categoryPage['description'])) . '</p>';
    } elseif ($categoryPage && !empty($categoryPage['shortDescription'])) {
      $ns .= '<p>' . $escapeContent($categoryPage['shortDescription']) . '</p>';
    }
    $ns .= '<p><a href="' . $categoryBasePath . '">Összes mesterség</a></p></main></noscript>';
  } else {
    $ns = '<noscript><main><h1>' . $escapeContent($subcategoryItem['name'] ?? 'Az alkategória nem található') . '</h1>';
    if (!empty($subcategoryItem['description'])) {
      $ns .= '<p>' . nl2br($escapeContent($subcategoryItem['description'])) . '</p>';
    } elseif (!empty($subcategoryItem['shortDescription'])) {
      $ns .= '<p>' . $escapeContent($subcategoryItem['shortDescription']) . '</p>';
    }
    $ns .= '<p><a href="' . $categoryBasePath . '/' . rawurlencode($categoryParent)
      . '">Vissza a kategóriához</a></p></main></noscript>';
  }
}

// ─── Placeholder csere (str_replace — nincs regex hiba) ──
$escapeMeta = static function ($value) {
  return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};
$html = str_replace('__SZ_TITLE__',    $escapeMeta($title), $html);
$html = str_replace('__SZ_DESC__',     $escapeMeta($desc),  $html);
$html = str_replace('__SZ_KW__',       $escapeMeta($kw),    $html);
$html = str_replace('__SZ_CANON__',    $escapeMeta($canon), $html);
$html = str_replace('__SZ_ROBOTS__',   $escapeMeta($robots), $html);
$html = str_replace('__SZ_NOSCRIPT__', $ns,       $html);
// The reviewed live bundle predates the subcategory filter. This small bridge
// is inert once a newer bundle renders its own select-subcategory control.
$html = str_replace('</body>', '<script defer src="/js/master-subcategory-live-v1.js"></script></body>', $html);
$html = str_replace('</body>', '<link rel="stylesheet" href="/css/job-search-live-v1.css"><script defer src="/js/job-search-live-v1.js"></script></body>', $html);
$html = str_replace('</body>', '<link rel="stylesheet" href="/css/worker-search-live-v1.css"><script defer src="/js/worker-search-live-v1.js"></script></body>', $html);
$html = str_replace('</body>', '<script defer src="/js/home-hero-zoom.js"></script></body>', $html);
if (!str_contains($html, 'ad-slider-trial.css')) $html = str_replace('</head>', '<link rel="stylesheet" href="/css/banner-studio.css?v=1"><link rel="stylesheet" href="/css/ad-slider-trial.css?v=network-2"></head>', $html);
if (!str_contains($html, 'banner-studio-live.js')) $html = str_replace('</body>', '<script defer src="/js/banner-studio-text.js?v=1"></script><script defer src="/js/ad-slider-trial.js?v=network-2"></script><script defer src="/js/banner-studio-live.js?v=network-1"></script></body>', $html);
if (!str_contains($html, 'network-ad-slider.js?v=package-modern-5')) $html = str_replace('</body>', '<script defer data-site="szakmester.hu" data-api="/php/ad-slider.php" src="/js/network-ad-slider.js?v=package-modern-5"></script></body>', $html);
$html = str_replace('</head>', '<link rel="stylesheet" href="/css/home-middle-live-v1.css"></head>', $html);
$html = str_replace('</body>', '<script defer src="/js/home-middle-live-v1.js"></script></body>', $html);
$html = str_replace('</body>', '<script defer src="/js/insurance-bottom-live-v1.js"></script></body>', $html);
$html = str_replace('</body>', '<script defer src="/js/account-route-live-v1.js"></script></body>', $html);
if ($uri === '/tippek-trukkok' || str_starts_with($uri, '/tippek-trukkok/')) {
  $html = str_replace('</head>', '<link rel="stylesheet" href="/css/article-designs.css?v=1"></head>', $html);
}

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0, s-maxage=0');
header('Pragma: no-cache');
header('Expires: 0');
header('Vary: Accept-Encoding');

echo \Szakmester\Security\protectHtml($html);
