<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/at-employment-context.php';
require_once __DIR__ . '/worker-professions-core.php';

// Source: Szakmester's hu-employment-core.php. Identifiers and approval rules are preserved;
// only country boundaries, Austrian geography, time zone and German messages differ.
function atEmploymentText(array $input, string $key, int $min, int $max): string
{
    $v = $input[$key] ?? '';
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')
        || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $v)
        || $v !== strip_tags($v) || mb_strlen(trim($v)) < $min || mb_strlen(trim($v)) > $max) {
        throw new InvalidArgumentException('Bitte prüfen Sie das Feld: ' . $key);
    }
    return trim($v);
}

function atEmploymentCatalog(): array
{
    atEmploymentHost();
    if (defined('COUNTRY') && strtolower((string)COUNTRY) !== 'at') {
        throw new DomainException('Der Berufskatalog gehört nicht zu Österreich.');
    }
    $hadScope = array_key_exists('_cm_worker_country', $GLOBALS);
    $previous = $GLOBALS['_cm_worker_country'] ?? null;
    $GLOBALS['_cm_worker_country'] = 'at';
    try {
        $active = workerProfessionActiveNames();
        $categories = [];
        $children = [];
        foreach ($active as $slug => $name) $categories[] = ['slug' => $slug, 'name' => $name];
        foreach (workerProfessionChildren() as $row) {
            if (($row['isActive'] ?? true) && isset($active[$row['parentSlug'] ?? ''])) {
                $children[] = ['parentSlug' => $row['parentSlug'], 'slug' => $row['slug'], 'name' => $row['name']];
            }
        }
        usort($categories, static fn($a, $b) => strcmp($a['name'], $b['name']));
        return ['categories' => $categories, 'subcategories' => $children];
    } finally {
        if ($hadScope) $GLOBALS['_cm_worker_country'] = $previous;
        else unset($GLOBALS['_cm_worker_country']);
    }
}

function atEmploymentValidateOffer(array $input, ?int $now = null, ?array $catalog = null): array
{
    $now ??= time();
    $r = ['country' => 'AT'];
    if (isset($input['country']) && $input['country'] !== 'AT') {
        throw new InvalidArgumentException('Das Inserat muss für Österreich bestimmt sein.');
    }
    foreach (['title' => [5, 120], 'company' => [2, 120], 'description' => [40, 5000], 'city' => [2, 100]] as $key => [$min, $max]) {
        $r[$key] = atEmploymentText($input, $key, $min, $max);
    }
    $r['county'] = atEmploymentCounty(atEmploymentText($input, 'county', 2, 100));
    if (!in_array($r['county'], atEmploymentCounties(), true)) throw new InvalidArgumentException('Bitte wählen Sie ein österreichisches Bundesland.');
    $category = atEmploymentText($input, 'category', 1, 100);
    $subcategory = atEmploymentText($input, 'subcategory', 0, 210);
    $parts = $subcategory === '' ? [] : explode('/', $subcategory);
    if ($parts && (count($parts) !== 2 || $parts[0] !== $category)) {
        throw new InvalidArgumentException('Die Spezialisierung gehört nicht zum gewählten Beruf.');
    }
    $catalog ??= atEmploymentCatalog();
    if (!in_array($category, array_column($catalog['categories'], 'slug'), true)) {
        throw new InvalidArgumentException('Bitte wählen Sie einen verfügbaren Beruf.');
    }
    $r['categorySlugs'] = [$category];
    $r['subcategories'] = [];
    if ($parts) {
        foreach ($catalog['subcategories'] as $child) {
            if ($child['parentSlug'] === $category && $child['slug'] === $parts[1]) {
                $r['subcategories'][] = $child;
                break;
            }
        }
        if (!$r['subcategories']) throw new InvalidArgumentException('Diese Spezialisierung ist nicht verfügbar.');
    }
    $type = atEmploymentText($input, 'workType', 1, 20);
    if (!in_array($type, ['full', 'part', 'occasional'], true)) throw new InvalidArgumentException('Bitte wählen Sie die Beschäftigungsart.');
    $r['workTypes'] = [$type];
    $positions = $input['positions'] ?? 1;
    if ((!is_int($positions) && !is_string($positions)) || !preg_match('/^[0-9]{1,4}$/D', (string)$positions)
        || (int)$positions < 1 || (int)$positions > 1000) {
        throw new InvalidArgumentException('Die Zahl der offenen Stellen muss zwischen 1 und 1.000 liegen.');
    }
    $r['positions'] = (int)$positions;
    $r['phone'] = atEmploymentText($input, 'phone', 0, 40);
    $r['email'] = atEmploymentText($input, 'email', 0, 254);
    if ($r['phone'] !== '' && !preg_match('/^\+?[0-9 ()\/.-]{6,40}$/D', $r['phone'])) throw new InvalidArgumentException('Bitte prüfen Sie die Telefonnummer.');
    if ($r['email'] !== '' && !filter_var($r['email'], FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Bitte prüfen Sie die E-Mail-Adresse.');
    if ($r['phone'] === '' && $r['email'] === '') throw new InvalidArgumentException('Bitte geben Sie mindestens eine öffentliche Kontaktmöglichkeit an.');
    if (($input['consent'] ?? null) !== true) throw new InvalidArgumentException('Die Veröffentlichung des Inserats und der Kontaktdaten erfordert Ihre Zustimmung.');
    $date = atEmploymentText($input, 'expiresAt', 10, 10);
    $expiry = DateTimeImmutable::createFromFormat('!Y-m-d', $date, new DateTimeZone('Europe/Vienna'));
    if (!$expiry || $expiry->format('Y-m-d') !== $date || $expiry->setTime(23, 59, 59)->getTimestamp() <= $now
        || $expiry->getTimestamp() > $now + 91 * 86400) {
        throw new InvalidArgumentException('Das Ablaufdatum muss in den nächsten 90 Tagen liegen.');
    }
    $r['expiresAt'] = $date;
    $r['consent'] = true;
    return $r;
}

function atEmploymentOfferPublic(array $row, ?int $now = null): ?array
{
    $now ??= time();
    $expiry = $row['expiresAt'] ?? '';
    if (($row['country'] ?? null) !== 'AT' || ($row['status'] ?? '') !== 'approved' || ($row['consent'] ?? false) !== true
        || !is_string($expiry) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $expiry)
        || !preg_match('/^e_[a-f0-9]{32}$/D', (string)($row['id'] ?? ''))
        || !is_string($row['approvedAt'] ?? null)) return null;
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $expiry, new DateTimeZone('Europe/Vienna'));
    $approved = strtotime($row['approvedAt']);
    if (!$date || $date->format('Y-m-d') !== $expiry || $date->setTime(23, 59, 59)->getTimestamp() < $now
        || $approved === false || $approved > $now) return null;
    foreach (['title', 'company', 'description', 'city', 'county'] as $key) {
        if (!is_string($row[$key] ?? null)) return null;
    }
    if (!in_array($row['county'], atEmploymentCounties(), true)) return null;
    return ['id' => $row['id'], 'country' => 'AT', 'title' => $row['title'], 'displayName' => $row['company'],
        'company' => $row['company'], 'description' => $row['description'], 'county' => $row['county'], 'city' => $row['city'],
        'categorySlugs' => $row['categorySlugs'] ?? [], 'subcategories' => $row['subcategories'] ?? [],
        'workTypes' => $row['workTypes'] ?? [], 'publicContacts' => ['phone' => $row['phone'] ?? '', 'email' => $row['email'] ?? ''],
        'publishedAt' => $row['approvedAt'], 'expiresAt' => $expiry,
        'positions' => max(1, min(1000, (int)($row['positions'] ?? 1))), 'avatarUrl' => '', 'href' => ''];
}

function atEmploymentSubmit(array &$state, array $draft, string $owner, int $now): array
{
    if (($draft['country'] ?? null) !== 'AT') throw new DomainException('Falsches Land.');
    $recent = 0;
    $active = 0;
    foreach ($state['offers'] as $r) {
        if (($r['ownerId'] ?? '') !== $owner) continue;
        if (($r['createdTs'] ?? 0) > $now - 86400) $recent++;
        if (in_array($r['status'] ?? '', ['pending', 'approved'], true)) $active++;
    }
    if ($recent >= 10 || $active >= 50) throw new DomainException('Sie haben das tägliche Limit oder die Höchstzahl aktiver Inserate erreicht.');
    $id = 'e_' . bin2hex(random_bytes(16));
    // Server-owned fields must not be overridden by an input array.
    $row = array_merge($draft, ['id' => $id, 'country' => 'AT', 'ownerId' => $owner, 'status' => 'pending',
        'createdTs' => $now, 'createdAt' => gmdate('c', $now), 'updatedAt' => gmdate('c', $now)]);
    $state['offers'][$id] = $row;
    return $row;
}

function atEmploymentWithdraw(array &$state, string $id, string $owner, int $now): array
{
    $r = $state['offers'][$id] ?? null;
    if (!is_array($r) || ($r['country'] ?? null) !== 'AT' || !hash_equals((string)($r['ownerId'] ?? ''), $owner)) {
        throw new DomainException('Dieses Inserat gehört nicht zu Ihrem österreichischen Konto.');
    }
    $r['status'] = 'withdrawn';
    $r['updatedAt'] = gmdate('c', $now);
    return $state['offers'][$id] = $r;
}

function atEmploymentVersion(array $row): string
{
    return hash('sha256', json_encode($row, JSON_THROW_ON_ERROR));
}

function atEmploymentModerate(array &$state, string $id, string $action, string $version, string $actor, int $now, ?array $catalog = null): void
{
    $r = $state['offers'][$id] ?? null;
    if (!is_array($r) || ($r['country'] ?? null) !== 'AT' || !hash_equals(atEmploymentVersion($r), $version)) {
        throw new DomainException('Das Inserat wurde inzwischen geändert. Bitte laden Sie es erneut.');
    }
    if (!in_array($action, ['approve', 'reject', 'hide'], true)) throw new InvalidArgumentException('Unbekannte Aktion.');
    if ($action === 'approve') {
        if (($r['status'] ?? '') !== 'pending') throw new DomainException('Nur eingereichte Inserate können freigegeben werden.');
        atEmploymentValidateOffer($r + ['category' => $r['categorySlugs'][0] ?? '',
            'subcategory' => isset($r['subcategories'][0]) ? $r['subcategories'][0]['parentSlug'] . '/' . $r['subcategories'][0]['slug'] : '',
            'workType' => $r['workTypes'][0] ?? ''], $now, $catalog);
        $r['approvedAt'] = gmdate('c', $now);
    }
    $r['status'] = ['approve' => 'approved', 'reject' => 'rejected', 'hide' => 'hidden'][$action];
    $r['updatedAt'] = gmdate('c', $now);
    $r['reviewedBy'] = $actor;
    $state['offers'][$id] = $r;
}

function atEmploymentFilters(array $query): array
{
    $out = [];
    foreach (['mode', 'county', 'city', 'category', 'subcategory', 'workType', 'professionMode', 'workerStatus', 'country', 'workCounty', 'search'] as $key) {
        $v = $query[$key] ?? '';
        if (!is_string($v) || !mb_check_encoding($v, 'UTF-8') || mb_strlen($v) > 210) throw new InvalidArgumentException('Ungültige Suchangabe.');
        $out[$key] = trim($v);
    }
    if ($out['mode'] === '') $out['mode'] = 'seekers';
    if ($out['professionMode'] === '') $out['professionMode'] = 'desired';
    $out['county'] = atEmploymentCounty($out['county']);
    $out['workCounty'] = atEmploymentCounty($out['workCounty']);
    if (!in_array($out['mode'], ['seekers', 'offers'], true)
        || ($out['county'] !== '' && !in_array($out['county'], atEmploymentCounties(), true))
        || ($out['workCounty'] !== '' && !in_array($out['workCounty'], atEmploymentCounties(), true))
        || !in_array($out['professionMode'], ['desired', 'experience'], true)
        || !in_array($out['workerStatus'], ['', 'other', 'student', 'retired'], true)
        || ($out['country'] !== '' && !preg_match('/^[A-Z]{2}$/D', $out['country']))) throw new InvalidArgumentException('Ungültiger Suchfilter.');
    if ($out['workType'] !== '') {
        $selected = explode(',', $out['workType']);
        if (count($selected) > 4 || count(array_unique($selected)) !== count($selected)
            || array_diff($selected, ['full', 'part', 'occasional', 'side'])) throw new InvalidArgumentException('Ungültige Beschäftigungsart.');
    }
    $offset = $query['offset'] ?? '0';
    if ((!is_int($offset) && !is_string($offset)) || !preg_match('/^\d{1,6}$/D', (string)$offset)) throw new InvalidArgumentException('Ungültige Seitenauswahl.');
    $out['offset'] = (int)$offset;
    if (isset($query['limit']) && ((!is_string($query['limit']) && !is_int($query['limit'])) || (string)$query['limit'] !== '20')) {
        throw new InvalidArgumentException('Pro Seite werden 20 Treffer geladen.');
    }
    return $out;
}

/** Both modes use HU's identical filter/pagination/statistics sequence, with Austrian scope. */
function atEmploymentSearch(array $records, array $filters, array $catalog = [], ?int $now = null): array
{
    $now ??= time();
    $mode = $filters['mode'] ?? 'seekers';
    $categoryNames = array_column($catalog['categories'] ?? [], 'name', 'slug');
    $cityOptions = [];
    $matched = [];
    foreach ($records as $r) {
        if (($r['country'] ?? null) !== 'AT') continue;
        $county = atEmploymentCounty((string)($r['county'] ?? ''));
        $city = trim((string)($r['city'] ?? ''));
        $r['county'] = $county;
        $r['city'] = $city;
        if ($city !== '' && in_array($county, atEmploymentCounties(), true) && (!$filters['county'] || $filters['county'] === $county)) {
            $cityOptions[$county . '|' . $city] = ['name' => $city, 'county' => $county];
        }
        if ($filters['county'] !== '' && $county !== $filters['county']) continue;
        if ($filters['city'] !== '' && mb_strtolower($city) !== mb_strtolower($filters['city'])) continue;
        $slugs = $mode === 'seekers' && ($filters['professionMode'] ?? 'desired') === 'experience'
            ? ($r['experienceCategorySlugs'] ?? []) : ($r['categorySlugs'] ?? []);
        if ($filters['category'] !== '' && !in_array($filters['category'], $slugs, true)) continue;
        if ($filters['subcategory'] !== '' && !in_array($filters['subcategory'],
            array_map(static fn($c) => ($c['parentSlug'] ?? '') . '/' . ($c['slug'] ?? ''), $r['subcategories'] ?? []), true)) continue;
        if ($filters['workType'] !== '' && !array_intersect(explode(',', $filters['workType']), $r['workTypes'] ?? [])) continue;
        if ($mode === 'seekers' && $filters['workerStatus'] !== '' && ($r['workerStatus'] ?? '') !== $filters['workerStatus']) continue;
        if ($mode === 'seekers' && $filters['workCounty'] !== ''
            && (!in_array('AT', $r['workCountries'] ?? [], true)
                || (!empty($r['workCounties']) && !in_array($filters['workCounty'], array_map('atEmploymentCounty', $r['workCounties']), true)))) continue;
        if ($filters['country'] !== '' && !in_array($filters['country'], $r['workCountries'] ?? ['AT'], true)) continue;
        if ($filters['search'] !== '') {
            $haystack = mb_strtolower(implode(' ', [$r['title'] ?? '', $r['displayName'] ?? '', $r['company'] ?? '',
                $r['description'] ?? '', $r['experienceDescription'] ?? '', $city, $county, implode(' ', $slugs),
                implode(' ', array_map(static fn($slug) => $categoryNames[$slug] ?? '', $slugs)),
                implode(' ', array_column($r['subcategories'] ?? [], 'name'))]));
            foreach (preg_split('/\s+/u', mb_strtolower(trim($filters['search']))) as $term) {
                if (!str_contains($haystack, $term)) continue 2;
            }
        }
        $matched[] = $r;
    }
    usort($matched, static fn($a, $b) => strcmp($b['publishedAt'] ?? $b['approvedAt'] ?? '', $a['publishedAt'] ?? $a['approvedAt'] ?? '')
        ?: strcmp((string)$a['id'], (string)$b['id']));
    $counts = array_fill_keys(atEmploymentCounties(), 0);
    $types = ['full' => 0, 'part' => 0, 'occasional' => 0, 'side' => 0];
    $cities = [];
    $new = 0;
    $demo = 0;
    $real = 0;
    foreach ($matched as $r) {
        if (($r['isTest'] ?? false) || ($r['isFictional'] ?? false)) { $demo++; continue; }
        $weight = $mode === 'offers' ? max(1, min(1000, (int)($r['positions'] ?? 1))) : 1;
        $real += $weight;
        if (isset($counts[$r['county']])) $counts[$r['county']] += $weight;
        if ($r['city'] !== '') $cities[$r['city']] = ($cities[$r['city']] ?? 0) + $weight;
        foreach (array_keys($types) as $type) if (in_array($type, $r['workTypes'] ?? [], true)) $types[$type] += $weight;
        $time = strtotime($r['publishedAt'] ?? $r['approvedAt'] ?? '');
        if ($time !== false && $time <= $now && $time >= $now - 7 * 86400) $new += $weight;
    }
    uksort($cities, static fn($a, $b) => ($cities[$b] <=> $cities[$a]) ?: strcmp($a, $b));
    $first = array_key_first($cities);
    $offset = $filters['offset'];
    $items = array_slice($matched, $offset, 20);
    usort($cityOptions, static fn($a, $b) => strcmp($a['name'], $b['name']));
    return ['ok' => true, 'country' => 'AT', 'mode' => $mode, 'items' => $items, 'total' => count($matched),
        'hasMore' => $offset + count($items) < count($matched), 'nextOffset' => $offset + count($items),
        'stats' => ['total' => $real, 'newCount' => $new, 'demoCount' => $demo,
            'topCity' => $first === null ? null : ['name' => $first, 'count' => $cities[$first]],
            'workTypes' => $types, 'countyCounts' => $counts],
        'options' => ['counties' => atEmploymentCounties(), 'cities' => array_values($cityOptions),
            'categories' => $catalog['categories'] ?? [], 'subcategories' => $catalog['subcategories'] ?? []]];
}
