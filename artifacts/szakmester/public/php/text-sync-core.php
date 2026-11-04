<?php
declare(strict_types=1);

/*
 * Native HU admin text save/rollback. The existing admin JSON files remain the
 * content source of truth; the private sidecar stores only versions/history.
 */

function huTextSyncRoot(): string {
    $testRoot = getenv('HU_TEXT_SYNC_TEST_ROOT');
    return is_string($testRoot) && $testRoot !== '' ? rtrim($testRoot, '/') : dirname(__DIR__);
}

function huTextSyncAdminDir(): string {
    return huTextSyncRoot() . '/admin-data';
}

function huTextSyncNoStore(): void {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, max-age=0');
    header('X-Content-Type-Options: nosniff');
    if (!headers_sent()) header_remove('X-Powered-By');
}

function huTextSyncReply(int $status, array $body): never {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function huTextSyncAdminPrincipal(): ?array {
    static $checked = false;
    static $principal = null;
    if ($checked) return $principal;
    $checked = true;
    $cookie = $_COOKIE['sz_adm4'] ?? null;
    if (!is_string($cookie) || $cookie === '') return null;
    $root = huTextSyncRoot();
    $credentialsFile = huTextSyncAdminDir() . '/admin-credentials.php';
    if (!is_file($credentialsFile)) return null;
    try { $credentials = require $credentialsFile; } catch (Throwable) { return null; }
    if (!is_array($credentials) || !is_string($credentials['sessionKey'] ?? null)
        || !preg_match('/^[a-f0-9]{64}$/D', $credentials['sessionKey'])
        || !is_string($credentials['passwordHash'] ?? null)) return null;

    $user = null;
    $actorType = 'native-main-admin';
    $actorId = 'owner';
    // The shared native guard normally inherits these bindings from admin/index.php.
    // Standalone endpoints must provide the same HU-only context before invoking it.
    if (!defined('AUTH_COOKIE')) define('AUTH_COOKIE', 'sz_adm4');
    if (!defined('COUNTRY')) define('COUNTRY', 'hu');
    if (AUTH_COOKIE !== 'sz_adm4' || strtolower((string)COUNTRY) !== 'hu') return null;
    $guard = $root . '/services/adriagroup/module/native-guard.php';
    if (is_file($guard)) {
        require_once $guard;
        if (function_exists('adr_nexus_current_user')) {
            $staff = adr_nexus_current_user();
            if (is_array($staff)) {
                $user = $staff;
                $actorType = 'adriagroup-admin';
                $staffId = $staff['id'] ?? $staff['user_id'] ?? null;
                if ((is_int($staffId) || (is_string($staffId) && preg_match('/\A[a-zA-Z0-9_-]{1,64}\z/D', $staffId)))
                    && (string)$staffId !== '') $actorId = (string)$staffId;
            } elseif (str_starts_with($cookie, 'adr:')) return null;
        }
    } elseif (str_starts_with($cookie, 'adr:')) {
        return null;
    }

    if ($user === null) {
        $expected = hash_hmac('sha256', 'szakmester:admin:v2', $credentials['sessionKey']);
        if (!hash_equals($expected, $cookie)) return null;
        $user = ['role' => 'admin'];
    }
    if (($user['role'] ?? null) !== 'admin' || !empty($user['must_change_password'])) return null;

    $bridgeMarker = huTextSyncAdminDir() . '/adriagroup-bridge/config.php';
    if (is_file($bridgeMarker)) {
        if (!is_file($guard)) return null;
        require_once $guard;
        if (!function_exists('adr_nexus_filter_auth')) return null;
        $user = adr_nexus_filter_auth($user);
        if (!is_array($user) || ($user['role'] ?? null) !== 'admin' || !empty($user['must_change_password'])) return null;
        if (!empty($user['nexus_managed'])) {
            $actorType = 'adriagroup-admin';
            $staffId = $user['id'] ?? $user['user_id'] ?? null;
            if ((is_int($staffId) || (is_string($staffId) && preg_match('/\A[a-zA-Z0-9_-]{1,64}\z/D', $staffId)))
                && (string)$staffId !== '') $actorId = (string)$staffId;
        }
    }
    $principal = ['type' => $actorType, 'id' => $actorId];
    return $principal;
}

function huTextSyncAdminIsValid(): bool {
    return huTextSyncAdminPrincipal() !== null;
}

function huTextSyncLegacyActor(string $store): ?array {
    $principal = huTextSyncAdminPrincipal();
    if ($principal !== null) return $principal;
    if (!function_exists('getAuthUser') || !function_exists('canDo')) return null;
    $user = getAuthUser();
    if (!is_array($user) || ($user['role'] ?? null) !== 'moderator') return null;
    $permission = match ($store) {
        'articles' => 'articles',
        'news' => 'news',
        'subcategories' => 'subcategories',
        'category-pages' => 'categories',
        'banners' => 'banners',
        default => null,
    };
    if ($permission === null || !canDo($permission)) return null;
    $id = $user['uname'] ?? $user['username'] ?? null;
    return ['type' => 'native-moderator', 'id' => is_string($id) && $id !== '' ? $id : 'moderator'];
}

function huTextSyncOriginAllowed(bool $allowNativeAdminReadReferer = false): bool {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
    if ($host !== 'www.szakmester.hu') return false;
    if (is_string($origin) && $origin !== '') return hash_equals('https://www.szakmester.hu', $origin);
    if (!$allowNativeAdminReadReferer || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') !== 'same-origin') return false;
    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    if (!is_string($referer) || $referer === '') return false;
    $parts = parse_url($referer);
    return is_array($parts) && strtolower((string)($parts['scheme'] ?? '')) === 'https'
        && strtolower((string)($parts['host'] ?? '')) === 'www.szakmester.hu'
        && !isset($parts['user']) && !isset($parts['pass'])
        && (!isset($parts['port']) || (int)$parts['port'] === 443)
        && preg_match('/\A\/admin(?:\/|$)/', (string)($parts['path'] ?? '')) === 1;
}

function huTextSyncCsrfValid(): bool {
    $cookie = $_COOKIE['sz_adm4'] ?? '';
    $submitted = $_SERVER['HTTP_X_ADMIN_CSRF'] ?? '';
    if (!is_string($cookie) || $cookie === '' || !is_string($submitted) || $submitted === '') return false;
    return hash_equals(hash_hmac('sha256', 'szakmester-text-sync', $cookie), $submitted);
}

/** The registry is deliberately data-model based, never a caller-supplied path. */
function huTextSyncStoreMap(): array {
    return [
        'site-config' => [
            'file' => 'site-config.json',
            'id' => 'site',
            'fields' => ['phone', 'email', 'insurance_email', 'address', 'slogan', 'header_registration_label', 'insurance_title', 'insurance_description', 'info_messages'],
        ],
        'articles' => [
            'file' => 'articles.json', 'key' => 'id',
            'fields' => ['title', 'subtitle', 'excerpt', 'content'],
            'nested' => ['sections' => ['heading', 'body', 'linkLabel']],
        ],
        'news' => ['file' => 'news.json', 'key' => 'id', 'fields' => ['title', 'body', 'linkLabel']],
        'banners' => [
            'file' => 'banners.json', 'key' => 'id',
            'fields' => ['title', 'body', 'altText', 'studioExtra', 'studioCta', 'metaTitle', 'metaDescription', 'metaKeywords'],
        ],
        'category-pages' => [
            'file' => 'category-pages.json', 'key' => 'slug',
            'fields' => ['name', 'groupLabel', 'shortDescription', 'description', 'servicesOffered', 'metaTitle', 'metaDescription', 'keywords'],
        ],
        'subcategories' => [
            'file' => 'subcategories.json', 'key' => 'slug',
            'fields' => ['name', 'shortDescription', 'description', 'metaTitle', 'metaDescription', 'keywords'],
        ],
        'pricing' => [
            'file' => 'pricing.json', 'key' => 'slug',
            'fields' => ['name', 'description', 'metaTitle', 'metaDescription'],
            'textArray' => ['features'],
        ],
        'settings' => [
            'file' => 'settings.json', 'id' => 'site',
            'fields' => ['site_name', 'tagline', 'footer_note'],
        ],
    ];
}

function huTextSyncReadStore(string $store): array {
    $map = huTextSyncStoreMap();
    if (!isset($map[$store])) throw new RuntimeException('A kért tartalomtípus nem támogatott.');
    $path = huTextSyncAdminDir() . '/' . $map[$store]['file'];
    if (is_link($path)) throw new RuntimeException('A tartalomfájl biztonsági ellenőrzése sikertelen.');
    if (!is_file($path)) throw new RuntimeException('A meglévő tartalomfájl nem található.');
    $raw = @file_get_contents($path);
    if (!is_string($raw)) throw new RuntimeException('A tartalom átmenetileg nem olvasható.');
    try { $data = json_decode($raw, true, 64, JSON_THROW_ON_ERROR); }
    catch (Throwable) { throw new RuntimeException('A meglévő tartalomfájl JSON-formátuma hibás.'); }
    if (!is_array($data)) throw new RuntimeException('A meglévő tartalomfájl szerkezete hibás.');
    return $data;
}

function huTextSyncElementId(string $store, string $record, string $field): string {
    return $store . ':' . $record . ':' . $field;
}

function huTextSyncContentLimit(string $elementId): int {
    if (!preg_match('/\A[a-z-]+:[a-zA-Z0-9_-]{1,80}:[a-zA-Z0-9_.-]{1,80}\z/D', $elementId)) return 0;
    [, $record, $field] = explode(':', $elementId, 3);
    if (str_starts_with($elementId, 'pricing:')) {
        return match ($field) {
            'name' => 80,
            'description' => 400,
            'metaTitle' => 150,
            'metaDescription' => 300,
            default => preg_match('/\Afeatures\.([0-9])\z/D', $field) ? 160 : 0,
        };
    }
    if (str_starts_with($elementId, 'category-pages:')) {
        return match ($field) {
            'metaTitle' => 180, 'metaDescription' => 350, 'shortDescription' => 3000,
            'description', 'servicesOffered' => 20_000, 'keywords' => 250, 'name' => 180,
            'groupLabel' => 100, default => 1000,
        };
    }
    if (str_starts_with($elementId, 'subcategories:')) {
        return match ($field) {
            'name' => 150, 'metaTitle' => 160, 'metaDescription' => 320,
            'shortDescription', 'description' => 20_000, 'keywords' => 1000,
            default => 1000,
        };
    }
    if (str_starts_with($field, 'compactLabel.')) return 24;
    if (str_starts_with($record, 'hero-')) {
        return ['label' => 45, 'eyebrow' => 80, 'heading' => 110, 'description' => 600, 'cta' => 55][$field] ?? 24;
    }
    if (str_starts_with($record, 'slider-')) return 1000;
    return match ($field) {
        'phone' => 80,
        'email', 'insurance_email' => 254,
        'address' => 500,
        'slogan' => 120,
        'header_registration_label' => 55,
        'insurance_title' => 160,
        'insurance_description' => 600,
        'site_name' => 100,
        'tagline' => 250,
        'footer_note' => 1000,
        'info_messages.0', 'info_messages.1', 'info_messages.2', 'info_messages.3',
        'info_messages.4', 'info_messages.5', 'info_messages.6', 'info_messages.7',
        'info_messages.8', 'info_messages.9', 'info_messages.10', 'info_messages.11' => 200,
        'title' => str_starts_with($elementId, 'news:') ? 120 : (str_starts_with($elementId, 'banners:') ? 180 : 180),
        'subtitle' => 240,
        'excerpt' => 700,
        'content' => 20_000,
        'body' => str_starts_with($elementId, 'news:') ? 4000
            : (str_contains($elementId, ':sections.') ? 3000 : 2500),
        'linkLabel' => str_starts_with($elementId, 'news:') ? 60 : 100,
        'heading' => str_contains($elementId, ':sections.') ? 140 : 1000,
        'studioExtra' => 400,
        'studioCta' => 90,
        'metaTitle' => str_starts_with($elementId, 'banners:') ? 150 : 200,
        'metaDescription' => 300,
        'metaKeywords', 'keywords' => 250,
        'altText' => 300,
        'name' => 180,
        'groupLabel' => 100,
        'shortDescription' => 700,
        'description' => 3000,
        'servicesOffered' => 3000,
        'avgPrice' => 500,
        default => 1000,
    };
}

function huTextSyncValidateContent(string $elementId, string $content): ?string {
    if (!preg_match('/\A[a-z-]+:[a-zA-Z0-9_-]{1,80}:[a-zA-Z0-9_.-]{1,80}\z/D', $elementId)) {
        return 'A szövegelem azonosító formátuma nem érvényes.';
    }
    if (preg_match('//u', $content) !== 1 || strlen($content) > 20_000
        || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $content)) {
        return 'A szöveg érvénytelen UTF-8 tartalmat vagy tiltott vezérlőkaraktert tartalmaz.';
    }
    $max = huTextSyncContentLimit($elementId);
    $length = function_exists('mb_strlen') ? mb_strlen($content, 'UTF-8') : preg_match_all('/./us', $content);
    if (!is_int($length) || $length > $max) return 'A szöveg meghaladja az adott adminmező megengedett hosszát (' . $max . ' karakter).';
    if (preg_match('/\Asite-config:site:info_messages\.(\d+)\z/D', $elementId, $message) && (int)$message[1] > 11) {
        return 'Az infósáv legfeljebb 12 üzenetet tartalmazhat.';
    }
    if (preg_match('/\Asite-config:hero-[a-zA-Z0-9_-]+:(label|heading|cta|compactLabel\.[01])\z/D', $elementId, $required)
        && trim($content) === '') return 'A főoldali menü kötelező szövegmezője nem lehet üres.';
    if (str_contains($elementId, ':compactLabel.') && trim($content) === '') {
        return 'A rövid főoldali menüfelirat nem lehet üres.';
    }
    if (preg_match('/\A(?:site-config:site:email|site-config:site:insurance_email|settings:site:contact_email)\z/D', $elementId)
        && $content !== '' && !filter_var($content, FILTER_VALIDATE_EMAIL)) return 'Érvényes e-mail-cím szükséges.';
    return null;
}

function huTextSyncValues(string $store, array $data): array {
    $map = huTextSyncStoreMap()[$store] ?? null;
    if (!is_array($map)) return [];
    $out = [];
    if ($store === 'pricing') {
        $plans = is_array($data['plans'] ?? null) ? $data['plans'] : [];
        if (is_array($data['lucky'] ?? null)) $plans[] = $data['lucky'];
        foreach ($plans as $plan) {
            if (!is_array($plan) || !is_string($plan['slug'] ?? null)) continue;
            $record = $plan['slug'];
            if ($record === '' || strlen($record) > 80 || !preg_match('/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/D', $record)) continue;
            foreach ($map['fields'] as $field) {
                if (is_string($plan[$field] ?? null)) $out[huTextSyncElementId($store, $record, $field)] = $plan[$field];
            }
            foreach (($plan['features'] ?? []) as $index => $feature) {
                if (is_int($index) && $index < 10 && is_string($feature)) {
                    $out[huTextSyncElementId($store, $record, 'features.' . $index)] = $feature;
                }
            }
        }
        return $out;
    }
    if (isset($map['id'])) {
        foreach ($map['fields'] as $field) {
            if (is_string($data[$field] ?? null)) $out[huTextSyncElementId($store, $map['id'], $field)] = $data[$field];
        }
        if ($store === 'site-config' && is_array($data['info_messages'] ?? null)) {
            foreach ($data['info_messages'] as $index => $message) {
                if (is_int($index) && is_string($message)) {
                    $out[huTextSyncElementId($store, 'site', 'info_messages.' . $index)] = $message;
                }
            }
        }
        if ($store === 'site-config' && is_array($data['sliders'] ?? null)) {
            foreach ($data['sliders'] as $index => $slide) {
                if (!is_array($slide)) continue;
                foreach (['title', 'subtitle', 'badge', 'cta', 'ctaSecondary'] as $field) {
                    if (is_string($slide[$field] ?? null)) {
                        $out[huTextSyncElementId($store, 'slider-' . $index, $field)] = $slide[$field];
                    }
                }
            }
            $defaultsFile = huTextSyncRoot() . '/data/home-hero-defaults.json';
            $defaults = is_file($defaultsFile) ? json_decode((string)@file_get_contents($defaultsFile), true) : [];
            $byId = [];
            foreach (($data['homeHero']['entries'] ?? []) as $entry) {
                if (is_array($entry) && is_string($entry['id'] ?? null)) $byId[$entry['id']] = $entry;
            }
            foreach (($defaults['entries'] ?? []) as $default) {
                if (!is_array($default) || !is_string($default['id'] ?? null)) continue;
                $entry = array_merge($default, $byId[$default['id']] ?? []);
                foreach (['label', 'eyebrow', 'heading', 'description', 'cta'] as $field) {
                    if (is_string($entry[$field] ?? null)) {
                        $out[huTextSyncElementId($store, 'hero-' . $default['id'], $field)] = $entry[$field];
                    }
                }
                foreach (($entry['compactLabel'] ?? []) as $index => $line) {
                    if (is_int($index) && is_string($line)) {
                        $out[huTextSyncElementId($store, 'hero-' . $default['id'], 'compactLabel.' . $index)] = $line;
                    }
                }
            }
        }
    } else {
        foreach ($data as $row) {
            if (!is_array($row) || !is_scalar($row[$map['key']] ?? null)) continue;
            $record = (string)$row[$map['key']];
            if ($record === '' || strlen($record) > 80 || !preg_match('/\A[a-zA-Z0-9_-]+\z/D', $record)) continue;
            foreach ($map['fields'] as $field) {
                if (is_string($row[$field] ?? null)) $out[huTextSyncElementId($store, $record, $field)] = $row[$field];
            }
            foreach (($map['nested'] ?? []) as $collection => $fields) {
                foreach (($row[$collection] ?? []) as $index => $child) {
                    if (!is_int($index) || !is_array($child)) continue;
                    foreach ($fields as $field) {
                        if (is_string($child[$field] ?? null)) {
                            $out[huTextSyncElementId($store, $record, $collection . '.' . $index . '.' . $field)] = $child[$field];
                        }
                    }
                }
            }
        }
    }
    return $out;
}

function huTextSyncGet(string $elementId): ?array {
    if (!preg_match('/\A([a-z-]+):([a-zA-Z0-9_-]{1,80}):([a-zA-Z0-9_.-]{1,80})\z/D', $elementId, $match)) return null;
    $store = $match[1];
    if (!isset(huTextSyncStoreMap()[$store])) return null;
    $values = huTextSyncValues($store, huTextSyncReadStore($store));
    return array_key_exists($elementId, $values) ? ['store' => $store, 'content' => $values[$elementId]] : null;
}

function huTextSyncSet(array &$data, string $elementId, string $content): bool {
    $target = huTextSyncGet($elementId);
    if ($target === null) return false;
    [, $record, $field] = explode(':', $elementId, 3);
    if ($target['store'] === 'site-config') {
        if ($record === 'site' && in_array($field, huTextSyncStoreMap()['site-config']['fields'], true)) {
            $data[$field] = $content;
            if ($field === 'phone') {
                $digits = preg_replace('/\D/', '', $content);
                $data['phone_href'] = 'tel:+36' . ltrim((string)$digits, '36');
            }
            return true;
        }
        if ($record === 'site' && preg_match('/\Ainfo_messages\.(\d+)\z/D', $field, $message)
            && isset($data['info_messages'][(int)$message[1]]) && is_string($data['info_messages'][(int)$message[1]])) {
            $data['info_messages'][(int)$message[1]] = $content;
            return true;
        }
        if (preg_match('/\Aslider-(\d+)\z/D', $record, $slider) && preg_match('/\A(?:title|subtitle|badge|cta|ctaSecondary)\z/D', $field)) {
            $index = (int)$slider[1];
            if (!isset($data['sliders'][$index]) || !is_array($data['sliders'][$index])) return false;
            $data['sliders'][$index][$field] = $content;
            return true;
        }
        if (preg_match('/\Ahero-([a-zA-Z0-9_-]+)\z/D', $record, $hero)
            && preg_match('/\A(?:label|eyebrow|heading|description|cta|compactLabel\.[01])\z/D', $field)) {
            $entries = $data['homeHero']['entries'] ?? [];
            if (!is_array($entries)) $entries = [];
            $found = false;
            foreach ($entries as &$entry) {
                if (is_array($entry) && ($entry['id'] ?? null) === $hero[1]) {
                    if (str_starts_with($field, 'compactLabel.')) {
                        $line = (int)substr($field, strlen('compactLabel.'));
                        $entry['compactLabel'][$line] = $content;
                    } else $entry[$field] = $content;
                    $found = true;
                    break;
                }
            }
            unset($entry);
            if (!$found) {
                $defaultsPath = huTextSyncRoot() . '/data/home-hero-defaults.json';
                $defaults = is_file($defaultsPath) ? json_decode((string)@file_get_contents($defaultsPath), true) : [];
                foreach (($defaults['entries'] ?? []) as $default) {
                    if (is_array($default) && ($default['id'] ?? null) === $hero[1]) {
                        if (str_starts_with($field, 'compactLabel.')) {
                            $line = (int)substr($field, strlen('compactLabel.'));
                            $default['compactLabel'][$line] = $content;
                        } else $default[$field] = $content;
                        $entries[] = $default;
                        $found = true;
                        break;
                    }
                }
            }
            if (!$found) return false;
            $data['homeHero']['entries'] = array_values($entries);
            return true;
        }
        return false;
    }
    $map = huTextSyncStoreMap()[$target['store']];
    if ($target['store'] === 'pricing') {
        $rowMatches = static function (array &$row) use ($record, $field, $content, $map): bool {
            if ((string)($row['slug'] ?? '') !== $record) return false;
            if (in_array($field, $map['fields'], true)) {
                $row[$field] = $content;
                return true;
            }
            if (preg_match('/\Afeatures\.([0-9])\z/D', $field, $feature)
                && isset($row['features'][(int)$feature[1]]) && is_string($row['features'][(int)$feature[1]])) {
                $row['features'][(int)$feature[1]] = $content;
                return true;
            }
            return false;
        };
        if (is_array($data['plans'] ?? null)) {
            foreach ($data['plans'] as &$plan) {
                if (is_array($plan) && $rowMatches($plan)) { unset($plan); return true; }
            }
            unset($plan);
        }
        if (is_array($data['lucky'] ?? null) && $rowMatches($data['lucky'])) return true;
        return false;
    }
    foreach ($data as &$row) {
        if (!is_array($row) || (string)($row[$map['key']] ?? '') !== $record) continue;
        if (in_array($field, $map['fields'], true)) {
            $row[$field] = $content;
            unset($row);
            return true;
        }
        if (preg_match('/\Asections\.(\d+)\.(heading|body|linkLabel)\z/D', $field, $nested)
            && in_array('sections', array_keys($map['nested'] ?? []), true)) {
            $index = (int)$nested[1];
            if (!isset($row['sections'][$index]) || !is_array($row['sections'][$index])) break;
            $row['sections'][$index][$nested[2]] = $content;
            unset($row);
            return true;
        }
    }
    unset($row);
    return false;
}

function huTextSyncStatePath(): string { return huTextSyncAdminDir() . '/.text-sync-state.json'; }
function huTextSyncLockPath(): string { return huTextSyncAdminDir() . '/.text-sync.lock'; }
function huTextSyncJournalPath(): string { return huTextSyncAdminDir() . '/.text-sync-journal.json'; }
function huTextSyncPublicSettingsPath(): string { return huTextSyncRoot() . '/data/site-settings.json'; }
function &huTextSyncMirrorWrittenFlag(): bool {
    static $written = false;
    return $written;
}
function huTextSyncSetMirrorWritten(bool $value): void {
    $written = &huTextSyncMirrorWrittenFlag();
    $written = $value;
}
function huTextSyncMirrorWasWritten(): bool {
    $written = &huTextSyncMirrorWrittenFlag();
    return $written;
}

function huTextSyncFilePath(string $name): ?string {
    if ($name === 'site-settings.json') return huTextSyncPublicSettingsPath();
    foreach (huTextSyncStoreMap() as $map) {
        if ($map['file'] === $name) return huTextSyncAdminDir() . '/' . $name;
    }
    return null;
}

function huTextSyncMirrorForConfig(array $config): string {
    $path = huTextSyncPublicSettingsPath();
    if (is_link($path) || !is_file($path)) throw new RuntimeException('A nyilvános oldal beállításfájlja hiányzik vagy nem biztonságos.');
    $current = json_decode((string)@file_get_contents($path), true);
    if (!is_array($current)) throw new RuntimeException('A nyilvános oldal beállításfájlja hibás.');
    foreach (['phone', 'email', 'insurance_email', 'address', 'slogan', 'header_registration_visible',
        'header_registration_label', 'info_messages', 'insurance_title', 'insurance_description', 'sliders'] as $field) {
        if (array_key_exists($field, $config)) $current[$field] = $config[$field];
    }
    if (is_string($config['phone'] ?? null)) {
        $digits = preg_replace('/\D/', '', $config['phone']);
        $current['phone_href'] = 'tel:+36' . ltrim((string)$digits, '36');
    }
    unset($current['homeHero']);
    return json_encode($current, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
}

function huTextSyncShouldMirror(string $elementId): bool {
    return str_starts_with($elementId, 'site-config:site:')
        || str_starts_with($elementId, 'site-config:slider-');
}

function huTextSyncPrivateStoreProtected(): bool {
    $directory = huTextSyncAdminDir();
    $rules = $directory . '/.htaccess';
    if (!is_dir($directory) || is_link($directory) || !is_file($rules) || is_link($rules)) return false;
    $text = @file_get_contents($rules);
    if (!is_string($text)) return false;
    if (preg_match('/(?:^|\s)(?:deny\s+from\s+all|require\s+all\s+denied)(?:\s|$)/im', $text) === 1) return true;
    // Loopia's verified private directory uses an unconditional rewrite denial.
    // Accept only the complete two-directive form, not a conditional rewrite.
    $lines = array_values(array_filter(array_map('trim', preg_split('/\r?\n/', $text)),
        static fn(string $line): bool => $line !== '' && !str_starts_with($line, '#')));
    return count($lines) === 2
        && preg_match('/\ARewriteEngine\s+On\z/i', $lines[0]) === 1
        && preg_match('/\ARewriteRule\s+\^\s+-\s+\[(?:F,L|L,F)\]\z/i', $lines[1]) === 1;
}

function huTextSyncAtomicJson(string $path, array $data): bool {
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    return huTextSyncAtomicBytes($path, $json);
}

function huTextSyncAtomicBytes(string $path, string $bytes): bool {
    $dir = dirname($path);
    $tmp = @tempnam($dir, '.text-sync-');
    if ($tmp === false) return false;
    @chmod($tmp, 0600);
    $written = @file_put_contents($tmp, $bytes);
    if ($written !== strlen($bytes) || !@rename($tmp, $path)) {
        @unlink($tmp);
        return false;
    }
    @chmod($path, 0600);
    return true;
}

function huTextSyncLoadState(): array {
    $path = huTextSyncStatePath();
    if (!is_file($path)) return ['elements' => [], 'history' => []];
    $decoded = json_decode((string)@file_get_contents($path), true);
    if (!is_array($decoded) || !is_array($decoded['elements'] ?? null) || !is_array($decoded['history'] ?? null)) {
        throw new RuntimeException('A verzióelőzmény sérült; a mentés biztonsági okból leállt.');
    }
    return $decoded;
}

function huTextSyncRecoverJournal(): void {
    $path = huTextSyncJournalPath();
    if (!is_file($path)) return;
    $journal = json_decode((string)@file_get_contents($path), true);
    if (!is_array($journal) || !is_array($journal['files'] ?? null) || $journal['files'] === []
        || !is_array($journal['nextState'] ?? null)) {
        throw new RuntimeException('Félbeszakadt szövegmentés-journal; kézi ellenőrzés szükséges.');
    }
    foreach ($journal['files'] as $entry) {
        if (!is_array($entry) || !is_string($entry['name'] ?? null) || !is_string($entry['beforeHash'] ?? null)
            || !is_string($entry['afterRaw'] ?? null) || !is_string($entry['afterHash'] ?? null)
            || !hash_equals($entry['afterHash'], hash('sha256', $entry['afterRaw']))) {
            throw new RuntimeException('A félbeszakadt szövegmentés-journal sérült.');
        }
        $file = huTextSyncFilePath($entry['name']);
        if ($file === null || is_link($file)) throw new RuntimeException('A mentési journal célja nem engedélyezett.');
        $raw = is_file($file) ? @file_get_contents($file) : false;
        if (!is_string($raw)) throw new RuntimeException('A mentési journal forrásfájlja nem olvasható.');
        $currentHash = hash('sha256', $raw);
        if (hash_equals($entry['beforeHash'], $currentHash)) {
            if (!huTextSyncAtomicBytes($file, $entry['afterRaw'])) {
                throw new RuntimeException('A félbeszakadt tartalommentés nem fejezhető be.');
            }
        } elseif (!hash_equals($entry['afterHash'], $currentHash)) {
            throw new RuntimeException('A tartalom a megszakadt mentés óta külön is módosult; kézi összevetés szükséges.');
        }
    }
    if (!huTextSyncAtomicJson(huTextSyncStatePath(), $journal['nextState'])) {
        throw new RuntimeException('A félbeszakadt mentés verzióelőzménye nem állítható helyre.');
    }
    @unlink($path);
}

function huTextSyncPrepareJournal(array $files, array $state): bool {
    if ($files === []) return false;
    foreach ($files as &$file) $file['afterHash'] = hash('sha256', $file['afterRaw']);
    unset($file);
    return huTextSyncAtomicJson(huTextSyncJournalPath(), ['files' => $files, 'nextState' => $state]);
}

function huTextSyncCommitJournalFiles(array $files, array $state): bool {
    foreach ($files as $entry) {
        $path = huTextSyncFilePath($entry['name']);
        if ($path === null || is_link($path)) return false;
        $raw = is_file($path) ? @file_get_contents($path) : false;
        if (!is_string($raw)) return false;
        $currentHash = hash('sha256', $raw);
        $afterHash = hash('sha256', $entry['afterRaw']);
        if (hash_equals($afterHash, $currentHash)) continue;
        if (!hash_equals($entry['beforeHash'], $currentHash)
            || !huTextSyncAtomicBytes($path, $entry['afterRaw'])) return false;
    }
    if (!huTextSyncAtomicJson(huTextSyncStatePath(), $state)) return false;
    @unlink(huTextSyncJournalPath());
    return true;
}

function huTextSyncHistoryAppend(
    array &$state,
    string $id,
    int $version,
    string $content,
    string $operation = 'external',
    ?array $actor = null,
    ?int $rollbackTarget = null
): void {
    $state['history'][$id] ??= [];
    $state['history'][$id][] = [
        'version' => $version,
        'content' => $content,
        'saved_at' => gmdate('c'),
        'actor' => $actor ?? ['type' => 'external', 'id' => 'unattributed'],
        'operation' => $operation,
        'rollback_target_version' => $rollbackTarget,
    ];
}

function huTextSyncRecordExternalChanges(array &$state, array $before, array $after, string $operation = 'external', ?array $actor = null): void {
    foreach (array_unique(array_merge(array_keys($before), array_keys($after))) as $id) {
        $old = $before[$id] ?? null;
        $new = $after[$id] ?? null;
        if (!is_string($old) || !is_string($new) || hash_equals(hash('sha256', $old), hash('sha256', $new))) continue;
        $record = $state['elements'][$id] ?? null;
        if (is_array($record) && is_string($record['content'] ?? null) && is_int($record['version'] ?? null)) {
            if ($record['version'] >= 2147483647) throw new RuntimeException('A szöveg verziója elérte a megengedett felső határt.');
            huTextSyncHistoryAppend($state, $id, $record['version'], $record['content'], $operation, $actor);
            $version = $record['version'] < 2147483647 ? $record['version'] + 1 : 2147483647;
        } elseif (is_string($old)) {
            // First observed edit still preserves the exact pre-edit text as v0.
            huTextSyncHistoryAppend($state, $id, 0, $old, $operation, $actor);
            $version = 1;
        } else $version = 0;
        $state['elements'][$id] = ['version' => $version, 'content' => $new, 'hash' => hash('sha256', $new)];
    }
}

function huTextSyncReconcileKnownValues(array &$state, array $current): void {
    foreach ($current as $id => $content) {
        $record = $state['elements'][$id] ?? null;
        if (!is_array($record) || !is_string($record['hash'] ?? null) || !is_string($record['content'] ?? null)
            || hash_equals($record['hash'], hash('sha256', $content))) continue;
        if (!is_int($record['version'] ?? null) || $record['version'] >= 2147483647) {
            throw new RuntimeException('A szöveg verziója elérte a megengedett felső határt.');
        }
        huTextSyncHistoryAppend($state, $id, $record['version'], $record['content'], 'external');
        $state['elements'][$id] = ['version' => $record['version'] + 1, 'content' => $content, 'hash' => hash('sha256', $content)];
    }
}

function huTextSyncLock(): mixed {
    if (!huTextSyncPrivateStoreProtected()) return null;
    $handle = @fopen(huTextSyncLockPath(), 'c');
    if (!$handle || !flock($handle, LOCK_EX)) {
        if (is_resource($handle)) fclose($handle);
        return null;
    }
    @chmod(huTextSyncLockPath(), 0600);
    try { huTextSyncRecoverJournal(); }
    catch (Throwable) { flock($handle, LOCK_UN); fclose($handle); return null; }
    return $handle;
}

function huTextSyncUnlock(mixed $handle): void {
    if (is_resource($handle)) { flock($handle, LOCK_UN); fclose($handle); }
}

function &huTextSyncReadHashes(): array {
    static $hashes = [];
    return $hashes;
}

function huTextSyncStoreForPath(string $path): ?string {
    $adminDir = realpath(huTextSyncAdminDir());
    $fileDir = realpath(dirname($path));
    if ($adminDir === false || $fileDir === false || $fileDir !== $adminDir) return null;
    foreach (huTextSyncStoreMap() as $store => $map) {
        if ($map['file'] === basename($path)) return $store;
    }
    return null;
}

function huTextSyncRememberRead(string $path, ?string $raw): void {
    if (realpath($path) !== false && realpath($path) === realpath(huTextSyncPublicSettingsPath())) {
        $hashes = &huTextSyncReadHashes();
        $hashes['@public-site-settings'] = $raw === null ? null : hash('sha256', $raw);
        return;
    }
    if (huTextSyncStoreForPath($path) === null) return;
    $hashes = &huTextSyncReadHashes();
    $fileName = basename($path);
    $hashes[$fileName] = $raw === null ? null : hash('sha256', $raw);
    if ($raw === null || huTextSyncAdminPrincipal() === null) return;
    static $seeded = [];
    if (isset($seeded[$fileName])) return;
    $seeded[$fileName] = true;
    $store = huTextSyncStoreForPath($path);
    if ($store === null) return;
    $lock = huTextSyncLock();
    if (!$lock) return;
    try {
        $source = huTextSyncAdminDir() . '/' . $fileName;
        if (is_link($source) || !is_file($source)) return;
        $currentRaw = @file_get_contents($source);
        if (!is_string($currentRaw)) return;
        $data = json_decode($currentRaw, true);
        if (!is_array($data)) return;
        $state = huTextSyncLoadState();
        $changed = false;
        foreach (huTextSyncValues($store, $data) as $id => $content) {
            $hash = hash('sha256', $content);
            $record = $state['elements'][$id] ?? null;
            if (!is_array($record)) {
                $state['elements'][$id] = ['version' => 0, 'content' => $content, 'hash' => $hash];
                $changed = true;
            } elseif (is_string($record['hash'] ?? null) && !hash_equals($record['hash'], $hash)
                && is_string($record['content'] ?? null) && is_int($record['version'] ?? null)
                && $record['version'] < 2147483647) {
                huTextSyncHistoryAppend($state, $id, $record['version'], $record['content'], 'external');
                $state['elements'][$id] = ['version' => $record['version'] + 1, 'content' => $content, 'hash' => $hash];
                $changed = true;
            }
        }
        if ($changed && !huTextSyncAtomicJson(huTextSyncStatePath(), $state)) {
            throw new RuntimeException('A text baseline cannot be persisted.');
        }
    } catch (Throwable) {
        // Reads remain available; any subsequent content mutation still fails closed on the store/journal.
    } finally { huTextSyncUnlock($lock); }
}

function huTextSyncLegacyFailure(int $status, string $message): never {
    if (!headers_sent()) {
        huTextSyncNoStore();
        header('Allow: POST');
    }
    huTextSyncReply($status, ['success' => false, 'error' => $message]);
}

function huTextSyncWritePublicSettings(string $path, array $data): ?bool {
    if (realpath($path) === false || realpath($path) !== realpath(huTextSyncPublicSettingsPath())) return null;
    if (huTextSyncAdminPrincipal() === null) {
        huTextSyncLegacyFailure(403, 'A nyilvános oldalbeállításait csak a Szakmester főadmin módosíthatja.');
    }
    if (huTextSyncMirrorWasWritten()) return true;
    $hashes = &huTextSyncReadHashes();
    if (!array_key_exists('@public-site-settings', $hashes)) {
        $baseline = @file_get_contents(huTextSyncPublicSettingsPath());
        if (!is_string($baseline)) huTextSyncLegacyFailure(503, 'A nyilvános oldal beállításai nem olvashatók; a mentés nem történt meg.');
        $hashes['@public-site-settings'] = hash('sha256', $baseline);
    }
    $lock = huTextSyncLock();
    if (!$lock) huTextSyncLegacyFailure(503, 'A tartalommódosítási zár nem érhető el; a mentés nem történt meg.');
    try {
        $raw = @file_get_contents(huTextSyncPublicSettingsPath());
        $expected = $hashes['@public-site-settings'];
        if (!is_string($raw) || !is_string($expected) || !hash_equals($expected, hash('sha256', $raw))) {
            huTextSyncLegacyFailure(409, 'A nyilvános oldal beállítása közben másik mentés történt; frissítse az adminoldalt.');
        }
        $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if (!is_string($json) || !huTextSyncAtomicBytes(huTextSyncPublicSettingsPath(), $json)) {
            huTextSyncLegacyFailure(503, 'A nyilvános oldal beállításainak mentése nem sikerült.');
        }
        $hashes['@public-site-settings'] = hash('sha256', $json);
        return true;
    } finally { huTextSyncUnlock($lock); }
}

/**
 * Atomic, compare-and-swap bridge for existing native PHP admin writers.
 * Returns null for unrelated files, false for stale/failed writes, true on save.
 */
function huTextSyncWriteLegacy(string $path, array $data): ?bool {
    $publicResult = huTextSyncWritePublicSettings($path, $data);
    if ($publicResult !== null) return $publicResult;
    $store = huTextSyncStoreForPath($path);
    if ($store === null) return null;
    if ($store === 'site-config') huTextSyncSetMirrorWritten(false);
    $fileName = huTextSyncStoreMap()[$store]['file'];
    $hashes = &huTextSyncReadHashes();
    $actor = huTextSyncLegacyActor($store);
    if ($actor === null) huTextSyncLegacyFailure(403, 'A natív Szakmester adminisztrátori szerepkör és mezőjogosultság ellenőrzése sikertelen.');
    if (!array_key_exists($fileName, $hashes)) huTextSyncLegacyFailure(409, 'A mentéshez hiányzik a kérés elején rögzített tartalomverzió; frissítse az adminoldalt.');
    $target = huTextSyncAdminDir() . '/' . $fileName;
    if (is_link($target)) huTextSyncLegacyFailure(503, 'A tartalomfájl biztonsági ellenőrzése sikertelen.');
    $lock = huTextSyncLock();
    if (!$lock) huTextSyncLegacyFailure(503, 'A tartalommódosítási zár nem érhető el; a mentés nem történt meg.');
    try {
        $beforeRaw = is_file($target) ? @file_get_contents($target) : null;
        if ($beforeRaw !== null && !is_string($beforeRaw)) huTextSyncLegacyFailure(503, 'A tartalomfájl nem olvasható; a mentés nem történt meg.');
        $expected = $hashes[$fileName];
        if (($expected === null && $beforeRaw !== null)
            || (is_string($expected) && (!is_string($beforeRaw) || !hash_equals($expected, hash('sha256', $beforeRaw))))) {
            huTextSyncLegacyFailure(409, 'A szöveg egy másik adminmunkamenetben módosult. Frissítse az adminoldalt, majd ellenőrizze a tartalmat.');
        }
        $before = [];
        if (is_string($beforeRaw)) {
            $decoded = json_decode($beforeRaw, true);
            if (!is_array($decoded)) huTextSyncLegacyFailure(503, 'A meglévő tartalomfájl szerkezete hibás; a mentés nem történt meg.');
            $before = huTextSyncValues($store, $decoded);
        }
        $after = huTextSyncValues($store, $data);
        $state = huTextSyncLoadState();
        $previousState = $state;
        huTextSyncReconcileKnownValues($state, $before);
        huTextSyncRecordExternalChanges($state, $before, $after, 'legacy-admin', $actor);
        $newRaw = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if (!is_string($newRaw)) huTextSyncLegacyFailure(503, 'A tartalom nem alakítható biztonságos JSON formátumba.');
        $changedText = $previousState !== $state;
        $files = [];
        if ($changedText) {
            if (!is_string($beforeRaw)) huTextSyncLegacyFailure(503, 'A meglévő tartalom hiányzik; a mentés biztonsági okból leállt.');
            $files[] = ['name' => $fileName, 'beforeHash' => hash('sha256', $beforeRaw), 'afterRaw' => $newRaw];
        }
        $mirrorFile = null;
        if ($store === 'site-config' && $changedText) {
            $mirrorRaw = huTextSyncMirrorForConfig($data);
            $mirrorPath = huTextSyncPublicSettingsPath();
            $beforeMirror = @file_get_contents($mirrorPath);
            if (!is_string($beforeMirror)) huTextSyncLegacyFailure(503, 'A nyilvános oldal beállításai nem olvashatók.');
            $files[] = ['name' => 'site-settings.json', 'beforeHash' => hash('sha256', $beforeMirror), 'afterRaw' => $mirrorRaw];
            $mirrorFile = $mirrorPath;
        }
        if ($changedText && !huTextSyncPrepareJournal($files, $state)) {
            huTextSyncLegacyFailure(503, 'A változáselőzmény nem írható; a tartalom változatlan maradt.');
        }
        if ($changedText) {
            if (!huTextSyncCommitJournalFiles($files, $state)) {
                huTextSyncLegacyFailure(503, 'A tartalom vagy verzióelőzmény helyreállításra vár; frissítse az oldalt, majd ellenőrizze a mentést.');
            }
            if ($mirrorFile !== null) {
                $hashes['@public-site-settings'] = hash('sha256', $mirrorRaw);
                huTextSyncSetMirrorWritten(true);
            }
        } elseif (!huTextSyncAtomicBytes($target, $newRaw)) {
            huTextSyncLegacyFailure(503, 'A tartalom mentése sikertelen; az előző adat megmaradt.');
        }
        $hashes[$fileName] = hash('sha256', $newRaw);
        return true;
    } catch (Throwable) {
        huTextSyncLegacyFailure(503, 'A tartalom mentése biztonsági okból leállt.');
    } finally { huTextSyncUnlock($lock); }
}

function huTextSyncEnumerate(array &$state): array {
    $records = [];
    foreach (huTextSyncStoreMap() as $store => $definition) {
        if (!is_file(huTextSyncAdminDir() . '/' . $definition['file'])) continue;
        $data = huTextSyncReadStore($store);
        foreach (huTextSyncValues($store, $data) as $id => $content) {
            $hash = hash('sha256', $content);
            if (!isset($state['elements'][$id])) {
                $state['elements'][$id] = ['version' => 0, 'content' => $content, 'hash' => $hash];
            } elseif (!hash_equals((string)($state['elements'][$id]['hash'] ?? ''), $hash)) {
                $record = $state['elements'][$id];
                if (!is_int($record['version'] ?? null) || $record['version'] >= 2147483647 || !is_string($record['content'] ?? null)) {
                    throw new RuntimeException('A szöveg verziója elérte a megengedett felső határt.');
                }
                huTextSyncHistoryAppend($state, $id, $record['version'], $record['content']);
                $state['elements'][$id] = ['version' => $record['version'] + 1, 'content' => $content, 'hash' => $hash];
            }
            $version = (int)$state['elements'][$id]['version'];
            $records[] = ['element_id' => $id, 'content' => $content, 'version' => $version];
        }
    }
    usort($records, static fn(array $a, array $b): int => strcmp($a['element_id'], $b['element_id']));
    return $records;
}

function huTextSyncRun(string $operation): never {
    huTextSyncNoStore();
    $method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? ''));
    if (!huTextSyncOriginAllowed($method === 'GET')) huTextSyncReply(403, ['success' => false, 'error' => 'Csak a kanonikus Szakmester admin-origin engedélyezett.']);
    if (!huTextSyncAdminIsValid()) huTextSyncReply(401, ['success' => false, 'error' => 'Érvényes Szakmester főadmin munkamenet szükséges.']);
    if ($method === 'GET') {
        $lock = huTextSyncLock();
        if (!$lock) huTextSyncReply(503, ['success' => false, 'error' => 'A tartalomzár nem érhető el.']);
        try {
            $state = huTextSyncLoadState();
            $records = huTextSyncEnumerate($state);
            if (!huTextSyncAtomicJson(huTextSyncStatePath(), $state)) throw new RuntimeException('A verzióállapot nem menthető.');
            $id = $_GET['element_id'] ?? null;
            if (is_string($id) && $id !== '') {
                $record = current(array_filter($records, static fn(array $r): bool => $r['element_id'] === $id)) ?: null;
                if ($record === null) huTextSyncReply(404, ['success' => false, 'error' => 'A szövegelem nem található vagy nem engedélyezett.']);
                $record['history'] = $state['history'][$id] ?? [];
                huTextSyncReply(200, ['success' => true, 'csrf_token' => hash_hmac('sha256', 'szakmester-text-sync', (string)$_COOKIE['sz_adm4']), 'item' => $record]);
            }
            huTextSyncReply(200, ['success' => true, 'csrf_token' => hash_hmac('sha256', 'szakmester-text-sync', (string)$_COOKIE['sz_adm4']), 'items' => $records]);
        } catch (Throwable $error) {
            huTextSyncReply(503, ['success' => false, 'error' => $error instanceof RuntimeException
                ? $error->getMessage() : 'A szövegverziók ideiglenesen nem olvashatók.']);
        } finally { huTextSyncUnlock($lock); }
    }
    if ($method !== 'POST') {
        header('Allow: GET, POST');
        huTextSyncReply(405, ['success' => false, 'error' => 'Csak GET vagy POST kérés engedélyezett.']);
    }
    if (!huTextSyncCsrfValid()) huTextSyncReply(403, ['success' => false, 'error' => 'Az admin művelethez érvényes szöveg-szerkesztési CSRF token szükséges.']);
    $length = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($length > 50 * 1024) huTextSyncReply(413, ['success' => false, 'error' => 'A kérés legfeljebb 50 KiB lehet.']);
    $contentType = strtolower(trim(explode(';', (string)($_SERVER['CONTENT_TYPE'] ?? ''))[0]));
    if ($contentType !== 'application/json') huTextSyncReply(415, ['success' => false, 'error' => 'A kérés Content-Type értéke application/json legyen.']);
    $stream = fopen('php://input', 'rb');
    $raw = is_resource($stream) ? stream_get_contents($stream, 50 * 1024 + 1) : false;
    if (is_resource($stream)) fclose($stream);
    if (!is_string($raw) || strlen($raw) > 50 * 1024) huTextSyncReply(413, ['success' => false, 'error' => 'A kérés törzse érvénytelen vagy túl nagy.']);
    try { $input = json_decode($raw, true, 32, JSON_THROW_ON_ERROR); }
    catch (Throwable) { huTextSyncReply(400, ['success' => false, 'error' => 'Érvénytelen JSON.']); }
    if (!is_array($input) || array_is_list($input)) huTextSyncReply(400, ['success' => false, 'error' => 'A kérés JSON objektum legyen.']);
    $id = $input['element_id'] ?? null;
    if (!is_string($id) || $id === '' || strlen($id) > 100 || preg_match('//u', $id) !== 1) {
        huTextSyncReply(400, ['success' => false, 'error' => 'Az element_id kötelező, UTF-8 szöveg és legfeljebb 100 bájt lehet.']);
    }
    if ($operation === 'save') {
        $content = $input['updated_content'] ?? null;
        $version = $input['last_known_version'] ?? null;
        if (!is_string($content) || preg_match('//u', $content) !== 1 || strlen($content) > 20000
            || !is_int($version) || $version < 0 || $version > 2147483646) {
            huTextSyncReply(400, ['success' => false, 'error' => 'Hibás tartalom vagy verzió; a szöveg UTF-8 formátumú és legfeljebb 20000 bájt lehet.']);
        }
        $contentError = huTextSyncValidateContent($id, $content);
        if ($contentError !== null) huTextSyncReply(400, ['success' => false, 'error' => $contentError]);
    } else {
        $target = $input['target_version'] ?? null;
        $version = $input['current_known_version'] ?? null;
        if (!is_int($target) || $target < 0 || $target > 2147483647
            || !is_int($version) || $version < 0 || $version > 2147483646) {
            huTextSyncReply(400, ['success' => false, 'error' => 'Hibás visszaállítási verzió.']);
        }
    }

    $lock = huTextSyncLock();
    if (!$lock) huTextSyncReply(503, ['success' => false, 'error' => 'A tartalomzár nem érhető el.']);
    try {
        $resolved = huTextSyncGet($id);
        if ($resolved === null) huTextSyncReply(404, ['success' => false, 'error' => 'A szövegelem nem található vagy nem engedélyezett.']);
        $data = huTextSyncReadStore($resolved['store']);
        $fileName = huTextSyncStoreMap()[$resolved['store']]['file'];
        $filePath = huTextSyncAdminDir() . '/' . $fileName;
        $beforeRaw = @file_get_contents($filePath);
        if (!is_string($beforeRaw)) throw new RuntimeException('A tartalomfájl nem olvasható.');
        $state = huTextSyncLoadState();
        if (!isset($state['elements'][$id])) {
            $state['elements'][$id] = ['version' => 0, 'content' => $resolved['content'], 'hash' => hash('sha256', $resolved['content'])];
        }
        $record = $state['elements'][$id];
        if (!is_int($record['version'] ?? null) || !is_string($record['hash'] ?? null)) {
            throw new RuntimeException('A szövegelem verzióadata sérült.');
        }
        $currentHash = hash('sha256', $resolved['content']);
        if (!hash_equals($record['hash'], $currentHash)) {
            huTextSyncReply(409, ['success' => false, 'error' => 'A szöveg a legutóbbi verzióolvasás óta módosult; frissítse a verziót, majd próbálja újra.', 'current_version' => $record['version']]);
        }
        if ($record['version'] !== $version) {
            huTextSyncReply(409, ['success' => false, 'error' => 'Verzióütközés: a szöveg időközben megváltozott.', 'current_version' => $record['version']]);
        }
        if ($record['version'] >= 2147483647) huTextSyncReply(409, ['success' => false, 'error' => 'A szöveg verziója elérte a biztonságos felső határt.']);
        if ($operation === 'save') {
            $replacement = $content;
        } else {
            $history = $state['history'][$id] ?? [];
            $found = null;
            foreach ($history as $entry) if (($entry['version'] ?? null) === $target) { $found = $entry['content'] ?? null; break; }
            if (!is_string($found)) huTextSyncReply(404, ['success' => false, 'error' => 'A visszaállítandó verzió nem található az előzményekben.']);
            $replacement = $found;
        }
        if (huTextSyncValidateContent($id, $replacement) !== null) {
            huTextSyncReply(409, ['success' => false, 'error' => 'Az előzmény nem felel meg a jelenlegi mezőkorlátnak.']);
        }
        if ($replacement === $resolved['content']) {
            huTextSyncReply(409, ['success' => false, 'error' => 'A megadott szöveg megegyezik a jelenlegivel; nem jött létre új verzió.']);
        }
        if (!huTextSyncSet($data, $id, $replacement)) huTextSyncReply(404, ['success' => false, 'error' => 'A szövegelem már nem érhető el.']);
        $newVersion = $record['version'] + 1;
        huTextSyncHistoryAppend(
            $state,
            $id,
            $record['version'],
            $resolved['content'],
            $operation,
            huTextSyncAdminPrincipal(),
            $operation === 'rollback' ? $target : null
        );
        $state['elements'][$id] = ['version' => $newVersion, 'content' => $replacement, 'hash' => hash('sha256', $replacement)];
        $newRaw = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        $files = [['name' => $fileName, 'beforeHash' => hash('sha256', $beforeRaw), 'afterRaw' => $newRaw]];
        if ($resolved['store'] === 'site-config' && huTextSyncShouldMirror($id)) {
            $mirrorPath = huTextSyncPublicSettingsPath();
            $mirrorBefore = @file_get_contents($mirrorPath);
            if (!is_string($mirrorBefore)) throw new RuntimeException('A nyilvános oldal beállításai nem olvashatók; a mentés nem történt meg.');
            $files[] = [
                'name' => 'site-settings.json',
                'beforeHash' => hash('sha256', $mirrorBefore),
                'afterRaw' => huTextSyncMirrorForConfig($data),
            ];
        }
        if (!huTextSyncPrepareJournal($files, $state)) throw new RuntimeException('A mentési journal nem írható; a tartalom változatlan maradt.');
        if (!huTextSyncCommitJournalFiles($files, $state)) {
            throw new RuntimeException('A tartalommentés helyreállításra vár; a következő kérés megkísérli a biztonságos befejezést.');
        }
        huTextSyncReply(200, ['success' => true, 'new_version' => $newVersion, 'message' => $operation === 'save' ? 'A szöveg elmentve.' : 'A korábbi szöveg új verzióként visszaállítva.']);
    } catch (Throwable $error) {
        huTextSyncReply(500, ['success' => false, 'error' => $error instanceof RuntimeException
            ? $error->getMessage() : 'A szöveg mentése sikertelen; a rendszer nem írta ki a belső hibát.']);
    } finally { huTextSyncUnlock($lock); }
}
