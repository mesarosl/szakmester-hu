<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/CategoryStore.php';

final class CategoryUpdateController {
    private CategoryStore $store;
    private const HOSTS = [
        'szakmester.hu' => ['hu'], 'fachmeister.eu' => ['de', 'at'],
        'mojmajstor.eu' => ['hr', 'si', 'ba', 'me', 'mk', 'rs-lat', 'rs-cyr'],
        'werkbijons.eu' => ['nl'], 'masterbun.ro' => ['ro'],
        'dobrymistrz.pl' => ['pl'], 'mastrolavoro.it' => ['it'],
    ];
    public readonly string $host;
    public readonly array $locales;
    private string $data;
    private string $admin;
    private string $scope;
    private ?array $nativeConfig = null;

    public function __construct(string $root, string $host, string $scope = '') {
        $host = preg_replace('/:\d+$/', '', strtolower($host));
        $host = preg_replace('/^www\./', '', $host);
        if (!isset(self::HOSTS[$host])) throw new InvalidArgumentException('Ismeretlen országoldal.');
        $this->host = $host;
        if ($host === 'mojmajstor.eu' && in_array($scope,['rs-lat','rs-cyr'],true)) $scope='rs';
        if ($scope === '' && count(self::HOSTS[$host])>1 && is_dir($root . '/data-' . self::HOSTS[$host][0])) $scope=self::HOSTS[$host][0];
        if ($scope !== '' && !in_array($scope, self::HOSTS[$host], true) && !($host === 'mojmajstor.eu' && $scope === 'rs')) throw new InvalidArgumentException('Hibás országjogosultság.');
        $this->scope = $scope;
        $this->locales = $scope === 'rs' ? ['rs-lat','rs-cyr'] : ($scope !== '' ? [$scope] : self::HOSTS[$host]);
        $suffix = $scope !== '' && is_dir($root . '/data-' . $scope) ? '-' . $scope : '';
        $this->data = 'data' . $suffix;
        $this->admin = is_dir($root . '/admin-data' . $suffix) ? 'admin-data' . $suffix : 'admin-data';
        $this->store = new CategoryStore(rtrim($root, '/'), $this->admin);
    }

    private function paths(string $catalogue): array {
        if ($catalogue === 'master') return [$this->data . '/categories.json', $this->admin . '/subcategories.json', $this->admin . '/category-pages.json'];
        if ($catalogue === 'worker') return [$this->data . '/worker-professions.json', $this->data . '/worker-profession-specialties.json', $this->admin . '/worker-category-pages.json'];
        throw new InvalidArgumentException('Ismeretlen kategóriafül.');
    }

    private function load(string $catalogue): array {
        [$categories, $children, $pages] = $this->paths($catalogue);
        return [
            $categories => $this->store->read($categories, $catalogue === 'worker' ? $this->store->read('data/worker-professions.json', []) : null),
            $children => $this->store->read($children, $catalogue === 'worker' ? $this->store->read('data/worker-profession-specialties.json', []) : []),
            $pages => $this->store->read($pages, $catalogue === 'master' ? $this->store->read($this->data . '/category-pages.json', []) : []),
            $this->admin . '/category-manager-aliases.json' => $this->store->read($this->admin . '/category-manager-aliases.json', []),
        ];
    }

    private function locale(string $locale): void {
        if (!in_array($locale, $this->locales, true)) throw new InvalidArgumentException('Másik ország nyelve nem szerkeszthető itt.');
    }

    public static function slug(string $text): string {
        $cyr = ['а'=>'a','б'=>'b','в'=>'v','г'=>'g','д'=>'d','ђ'=>'dj','е'=>'e','ж'=>'z','з'=>'z','и'=>'i','ј'=>'j','к'=>'k','л'=>'l','љ'=>'lj','м'=>'m','н'=>'n','њ'=>'nj','о'=>'o','п'=>'p','р'=>'r','с'=>'s','т'=>'t','ћ'=>'c','у'=>'u','ф'=>'f','х'=>'h','ц'=>'c','ч'=>'c','џ'=>'dz','ш'=>'s','ы'=>'y','ь'=>'','ъ'=>'','э'=>'e','ю'=>'yu','я'=>'ya'];
        $text = function_exists('mb_strtolower') ? mb_strtolower($text, 'UTF-8') : strtolower($text);
        $text = strtr($text, $cyr);
        $text = (string)iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
        return trim(substr((string)preg_replace('/[^a-z0-9]+/', '-', strtolower($text)), 0, 160), '-');
    }

    private static function folded(string $text): string {
        return str_replace('-', '', self::slug($text));
    }

    private function key(array $row, string $kind): string {
        return $kind . ':' . (string)($row['id'] ?? (($row['parentSlug'] ?? '') . '/' . $row['slug']));
    }

    private function nativeName(array $row, string $locale): string {
        $language = ['at'=>'de','si'=>'sl','ba'=>'bs','rs-lat'=>'sr-Latn','rs-cyr'=>'sr-Cyrl'][$locale] ?? $locale;
        if (isset($row['names'][$locale])) return (string)$row['names'][$locale];
        if (isset($row['names'][$language])) return (string)$row['names'][$language];
        if (isset($row['name_' . str_replace('-', '_', $locale)])) return (string)$row['name_' . str_replace('-', '_', $locale)];
        $file = $this->store->root . '/data/map-finder-config.json';
        if ($locale !== 'hu' && is_file($file)) {
            $config = $this->nativeConfig ??= (json_decode((string)file_get_contents($file), true) ?: []);
            foreach ($config['variants'][$locale]['categories'] ?? [] as $candidate) {
                if ((string)($candidate['id'] ?? '') === (string)($row['id'] ?? '')
                    || (string)($candidate['id'] ?? '') === ($row['slug'] ?? '')
                    || in_array($row['slug'] ?? '', $candidate['aliases'] ?? [], true)) {
                    return (string)$candidate['name'];
                }
            }
        }
        return (string)($row['name'] ?? '');
    }

    private function snapshotFrom(string $catalogue, string $locale, array $files): array {
        [$categories, $children, $pages] = $this->paths($catalogue);
        $pageMap = [];
        foreach ($files[$pages] as $page) {
            $key = ($page['parentSlug'] ?? '') . '/' . ($page['slug'] ?? '');
            if (!isset($pageMap[$key])) $pageMap[$key] = $page;
        }
        $parentMap = [];
        foreach ($files[$categories] as $parent) {
            if (!isset($parentMap[$parent['slug'] ?? ''])) $parentMap[$parent['slug'] ?? ''] = $parent;
        }
        $nodes = [];
        foreach ([$categories => 'category', $children => 'subcategory'] as $file => $kind) {
            foreach ($files[$file] as $row) {
                $page = $row;
                $p = $pageMap[($row['parentSlug'] ?? '') . '/' . ($row['slug'] ?? '')] ?? null;
                if ($p !== null) $page = array_merge($row, $p, $p['translations'][$locale] ?? []);
                $parent = $parentMap[$row['parentSlug'] ?? ''] ?? [];
                $nodes[] = [
                    'key' => $this->key($row, $kind), 'kind' => $kind, 'id' => $row['id'] ?? null,
                    'name' => $this->nativeName($row, $locale), 'slug' => $row['slug'],
                    'group' => $row['group'] ?? $parent['group'] ?? 'egyeb', 'parentSlug' => $row['parentSlug'] ?? '',
                    'sortOrder' => (int)($row['sortOrder'] ?? 0), 'isActive' => (bool)($row['isActive'] ?? true),
                    'metaTitle' => (string)($page['metaTitle'] ?? ''), 'metaDescription' => (string)($page['metaDescription'] ?? ''),
                    'shortDescription' => (string)($page['shortDescription'] ?? ''),
                    'longDescription' => (string)($page['longDescription'] ?? $page['description'] ?? ''),
                    'managed' => (bool)($row['cmManaged'] ?? false),
                    'servicesOffered' => (string)($page['servicesOffered'] ?? ''),
                    'avgPrice' => (string)($page['avgPrice'] ?? ''),
                ];
            }
        }
        usort($nodes, static fn($a, $b) => [$a['group'], $a['sortOrder'], $a['key']] <=> [$b['group'], $b['sortOrder'], $b['key']]);
        return ['ok' => true, 'catalogue' => $catalogue, 'locale' => $locale, 'locales' => $this->locales,
            'revision' => hash('sha256', json_encode($files, JSON_THROW_ON_ERROR)), 'nodes' => $nodes];
    }

    public function snapshot(string $catalogue, string $locale): array {
        $this->locale($locale);
        $dependencies = array_unique([...$this->paths($catalogue),
            $this->admin.'/category-manager-aliases.json', 'data/map-finder-config.json',
            'data/worker-professions.json', 'data/worker-profession-specialties.json',
            'admin/category-manager/CategoryUpdateController.php', 'admin/category-manager/CategoryStore.php']);
        return $this->store->cached($catalogue.':'.$locale.':'.$this->scope, $dependencies,
            fn() => $this->snapshotFrom($catalogue, $locale, $this->load($catalogue)));
    }

    private function fields(array $fields): array {
        $result = [];
        foreach (['name'=>180,'slug'=>160,'group'=>12,'parentSlug'=>160,'metaTitle'=>180,'metaDescription'=>350,'shortDescription'=>3000,'longDescription'=>50000] as $key => $limit) {
            if (!array_key_exists($key, $fields) || !is_string($fields[$key])) throw new InvalidArgumentException('Hiányzó vagy hibás mező: ' . $key);
            $value = trim($fields[$key]);
            if (strlen($value) > $limit * 4 || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', $value)) throw new InvalidArgumentException('Túl hosszú vagy hibás szöveg: ' . $key);
            $result[$key] = $value;
        }
        $result['slug'] = self::slug($result['slug']);
        if ($result['name'] === '' || $result['slug'] === '') throw new InvalidArgumentException('A név és az URL-azonosító nem lehet üres.');
        if (!in_array($result['group'], ['haz','auto','egyeb'], true)) throw new InvalidArgumentException('Csak Ház, Autó és Egyéb főcsoport használható.');
        $order = filter_var($fields['sortOrder'] ?? null, FILTER_VALIDATE_INT);
        if ($order === false || $order < 0 || $order > 1000000) throw new InvalidArgumentException('A sorrend 0 és 1000000 közötti egész szám legyen.');
        $result['sortOrder'] = $order;
        if (!is_bool($fields['isActive'] ?? null)) throw new InvalidArgumentException('Hiányzó aktív állapot.');
        $result['isActive'] = $fields['isActive'];
        return $result;
    }

    public function mutate(array $request): array {
        $catalogue = (string)($request['catalogue'] ?? '');
        $locale = (string)($request['locale'] ?? '');
        $this->locale($locale);
        return $this->store->lock(function() use ($request, $catalogue, $locale) {
            $files = $this->load($catalogue);
            $before = $this->snapshotFrom($catalogue, $locale, $files);
            if (!is_string($request['revision'] ?? null) || !hash_equals($before['revision'], $request['revision'])) {
                throw new DomainException('Másik mentés módosította a listát. Frissítse, majd próbálja újra.');
            }
            [$categories, $children, $pages] = $this->paths($catalogue);
            $operation = $request['operation'] ?? '';
            if ($operation === 'reorder') {
                $keys = $request['keys'] ?? null;
                $existing = array_merge(array_map(fn($row) => $this->key($row, 'category'), $files[$categories]),
                    array_map(fn($row) => $this->key($row, 'subcategory'), $files[$children]));
                if (!is_array($keys) || !array_is_list($keys) || count($keys) !== count($existing)
                    || count(array_unique($keys)) !== count($keys) || array_diff($keys, $existing)) throw new InvalidArgumentException('A rendezés nem tartalmazza pontosan a kategóriákat.');
                foreach ($files[$categories] as &$row) $row['sortOrder'] = (int)array_search($this->key($row, 'category'), $keys, true) + 1;
                unset($row);
                foreach ($files[$children] as &$row) $row['sortOrder'] = (int)array_search($this->key($row, 'subcategory'), $keys, true) + 1;
                unset($row);
            } elseif (in_array($operation, ['save','delete'], true)) {
                $key = (string)($request['key'] ?? '');
                $kind = str_starts_with($key, 'subcategory:') ? 'subcategory' : 'category';
                if ($key === '' && ($request['fields']['kind'] ?? '') === 'subcategory') $kind = 'subcategory';
                $file = $kind === 'category' ? $categories : $children;
                $index = null; $old = [];
                foreach ($files[$file] as $i => $row) if ($this->key($row, $kind) === $key) { $index = $i; $old = $row; break; }
                if ($key !== '' && $index === null) throw new InvalidArgumentException('A kiválasztott tétel már nem létezik.');
                if ($operation === 'delete') {
                    if (($request['confirmation'] ?? '') !== 'DELETE' || $index === null) throw new InvalidArgumentException('A törlést külön meg kell erősíteni.');
                    foreach (array_merge($files[$categories], $files[$children]) as $child) {
                        if (($child['isActive'] ?? true) && ($child['parentSlug'] ?? '') === $old['slug']) throw new InvalidArgumentException('Előbb helyezze át az aktív alkategóriákat másik szülő alá.');
                    }
                    // Tombstones keep historic profile references meaningful without exposing deleted nodes.
                    $files[$file][$index]['isActive'] = false;
                    $files[$file][$index]['deletedAt'] = gmdate('c');
                } else {
                    $fields = $this->fields(is_array($request['fields'] ?? null) ? $request['fields'] : []);
                    if ($old && ($request['fields']['slug'] ?? '') === $old['slug'] && preg_match('/^[a-z0-9][a-z0-9-]*$/D',$old['slug'])) $fields['slug']=$old['slug'];
                    $parent = $fields['parentSlug'];
                    if ($kind === 'subcategory' && $parent === '') throw new InvalidArgumentException('Az alkategóriához szülőt kell választani.');
                    if ($parent !== '') {
                        $parents = array_column($files[$categories], null, 'slug');
                        if (!isset($parents[$parent]) || !($parents[$parent]['isActive'] ?? true) || $parent === ($old['slug'] ?? $fields['slug'])) throw new InvalidArgumentException('Hibás vagy önmagára mutató szülő.');
                        $seen = [$old['slug'] ?? $fields['slug'] => true]; $cursor = $parent;
                        while ($cursor !== '') {
                            if (isset($seen[$cursor])) throw new InvalidArgumentException('A besorolás körkörös lenne.');
                            $seen[$cursor] = true; $cursor = (string)($parents[$cursor]['parentSlug'] ?? '');
                        }
                        $fields['group'] = $parents[$parent]['group'];
                    }
                    foreach ($files[$file] as $i => $other) {
                        if ($i === $index) continue;
                        if ($other['slug'] === $fields['slug'] && ($kind === 'category' || ($other['parentSlug'] ?? '') === $parent)) throw new InvalidArgumentException('Ez az URL-azonosító már foglalt.');
                        if (self::folded($this->nativeName($other, $locale)) === self::folded($fields['name'])
                            && (!$old || self::folded($this->nativeName($old,$locale)) !== self::folded($fields['name']))) throw new InvalidArgumentException('Már létezik ugyanilyen nevű tétel ezen a fülön.');
                    }
                    foreach ($files[$this->admin . '/category-manager-aliases.json'] as $alias) {
                        if (($alias['catalogue'] ?? '') === $catalogue && ($alias['kind'] ?? '') === $kind
                            && ($alias['oldSlug'] ?? '') === $fields['slug'] && ($alias['newSlug'] ?? '') !== ($old['slug'] ?? '')) {
                            throw new InvalidArgumentException('Ez az URL régi hivatkozásként már egy másik tételhez tartozik.');
                        }
                    }
                    $id = $old['id'] ?? (max(array_merge([0], array_map(static fn($r) => is_numeric($r['id'] ?? null) ? (int)$r['id'] : 0, $files[$file]))) + 1);
                    $row = array_merge($old, array_intersect_key($fields, array_flip(['name','slug','group','parentSlug','sortOrder','isActive'])));
                    $language = ['at'=>'de','si'=>'sl','ba'=>'bs','rs-lat'=>'sr-Latn','rs-cyr'=>'sr-Cyrl'][$locale] ?? $locale;
                    $oldView = current(array_filter($before['nodes'],static fn($n)=>$n['key']===$key)) ?: [];
                    $seoTouched=false;
                    foreach (['metaTitle','metaDescription','shortDescription','longDescription'] as $seoField) if ($fields[$seoField] !== ($oldView[$seoField] ?? '')) $seoTouched=true;
                    $row['id'] = $id; $row['cmManaged'] = (bool)($old['cmManaged'] ?? false) || !$old || $seoTouched;
                    $row['names'][$locale] = $fields['name']; $row['names'][$language] = $fields['name'];
                    if ($catalogue === 'worker' && $kind === 'category' && !$old) $row['professionCode']='admin-' . ($this->scope ?: $this->locales[0]) . '-' . $id;
                    $row['name_' . strtolower(str_replace('-', '_', $language))] = $fields['name'];
                    $row['referenceSlug'] = $old['referenceSlug'] ?? $old['slug'] ?? $fields['slug'];
                    if ($old && ($old['slug'] !== $row['slug'] || ($old['parentSlug'] ?? '') !== $parent)) {
                        $row['legacySlugs'] = array_values(array_unique(array_merge($old['legacySlugs'] ?? [], [$old['slug']])));
                        $files[$this->admin . '/category-manager-aliases.json'][] = ['catalogue'=>$catalogue,'kind'=>$kind,'oldSlug'=>$old['slug'],'newSlug'=>$row['slug'],'oldParent'=>$old['parentSlug'] ?? '', 'newParent'=>$parent];
                        if ($kind === 'category') {
                            foreach ($files[$children] as &$child) if (($child['parentSlug'] ?? '') === $old['slug']) {
                                if ($old['slug'] !== $row['slug']) $files[$this->admin . '/category-manager-aliases.json'][]=['catalogue'=>$catalogue,'kind'=>'subcategory','oldSlug'=>$child['slug'],'newSlug'=>$child['slug'],'oldParent'=>$old['slug'],'newParent'=>$row['slug']];
                                $child['parentSlug'] = $row['slug'];
                            }
                            unset($child);
                            foreach ($files[$pages] as &$childPage) if (($childPage['parentSlug'] ?? '') === $old['slug']) $childPage['parentSlug'] = $row['slug'];
                            unset($childPage);
                            foreach ($files[$categories] as &$child) if (($child['parentSlug'] ?? '') === $old['slug']) {
                                if ($old['slug'] !== $row['slug']) $files[$this->admin . '/category-manager-aliases.json'][]=['catalogue'=>$catalogue,'kind'=>'category','oldSlug'=>$child['slug'],'newSlug'=>$child['slug'],'oldParent'=>$old['slug'],'newParent'=>$row['slug']];
                                $child['parentSlug'] = $row['slug'];
                            }
                            unset($child);
                        }
                    }
                    if ($index === null) $files[$file][] = $row; else $files[$file][$index] = $row;
                    // Group changes carry the child hierarchy with their parent.
                    foreach ($files[$children] as &$child) if (($child['parentSlug'] ?? '') === $row['slug']) $child['group'] = $row['group'];
                    unset($child);
                    $pageIndex = null;
                    foreach ($files[$pages] as $i => $p) if (($p['slug'] ?? '') === ($old['slug'] ?? $row['slug']) && ($p['parentSlug'] ?? '') === ($old['parentSlug'] ?? $parent)) { $pageIndex=$i; break; }
                    $page = $pageIndex === null ? ['id'=>$id] : $files[$pages][$pageIndex];
                    $seo = array_intersect_key($fields, array_flip(['metaTitle','metaDescription','shortDescription','longDescription']));
                    if ($locale !== $this->locales[0] && !isset($page['translations'][$this->locales[0]])) {
                        $defaultSeo=[];
                        foreach (array_keys($seo) as $seoField) $defaultSeo[$seoField]=(string)($page[$seoField] ?? ($seoField==='longDescription' ? ($page['description'] ?? '') : ''));
                        $page['translations'][$this->locales[0]]=$defaultSeo;
                    }
                    $page = array_merge($page, $seo, ['slug'=>$row['slug'],'parentSlug'=>$parent,'name'=>$row['name'],'description'=>$fields['longDescription'],'updatedAt'=>gmdate('c')]);
                    $page['translations'][$locale] = $seo;
                    if ($pageIndex === null) $files[$pages][] = $page; else $files[$pages][$pageIndex] = $page;
                    if ($kind === 'subcategory') {
                        $target = $index ?? array_key_last($files[$file]);
                        $files[$file][$target] = array_merge($files[$file][$target], $seo, ['description'=>$fields['longDescription']]);
                    }
                }
            } else throw new InvalidArgumentException('Ismeretlen mentési művelet.');
            // Resolve all descendant groups, not just the directly edited node.
            for ($pass=0; $pass<count($files[$categories]); $pass++) {
                $parents = array_column($files[$categories], null, 'slug'); $changed = false;
                foreach ($files[$categories] as &$row) {
                    $parent = $parents[$row['parentSlug'] ?? ''] ?? null;
                    if ($parent && $row['group'] !== $parent['group']) { $row['group']=$parent['group']; $changed=true; }
                }
                unset($row); if (!$changed) break;
            }
            $parents = array_column($files[$categories], null, 'slug');
            foreach ($files[$children] as &$row) if (isset($parents[$row['parentSlug'] ?? ''])) $row['group']=$parents[$row['parentSlug']]['group'];
            unset($row);
            $ranks=['haz'=>0,'auto'=>1,'egyeb'=>2];
            usort($files[$categories], static fn($a,$b) => [$ranks[$a['group']] ?? 2,(int)($a['sortOrder'] ?? 0),(int)($a['id'] ?? 0)]
                <=> [$ranks[$b['group']] ?? 2,(int)($b['sortOrder'] ?? 0),(int)($b['id'] ?? 0)]);
            usort($files[$children], static fn($a,$b) => [$a['parentSlug'] ?? '',(int)($a['sortOrder'] ?? 0),(int)($a['id'] ?? 0)]
                <=> [$b['parentSlug'] ?? '',(int)($b['sortOrder'] ?? 0),(int)($b['id'] ?? 0)]);
            $this->syncMap($catalogue, $files, $categories);
            if ($catalogue === 'master' && $this->data !== 'data') $files[$this->data . '/category-pages.json']=$files[$pages];
            $this->syncSitemap($files, $catalogue);
            $this->store->commit($files);
            return $this->snapshotFrom($catalogue, $locale, $this->load($catalogue));
        });
    }

    private function syncMap(string $catalogue, array &$changes, string $categories): void {
        if ($catalogue !== 'master') return;
        $file = $this->store->root . '/data/map-finder-config.json';
        if (!is_file($file)) return;
        $config = json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
        foreach ($config['variants'] ?? [] as $locale => $variant) {
            if ($this->scope !== '' && !in_array($locale,$this->locales,true)) continue;
            $choices = [];
            foreach ($changes[$categories] as $row) {
                if (!($row['isActive'] ?? true)) continue;
                $original = $row['referenceSlug'] ?? $row['slug'];
                $prior = current(array_filter($variant['categories'] ?? [], static fn($c) =>
                    (string)$c['id'] === (string)$row['id'] || $c['id'] === $original || in_array($original, $c['aliases'] ?? [], true))) ?: [];
                $choices[] = ['id'=>(string)($prior['id'] ?? $row['id']), 'name'=>$this->nativeName($row, $locale),
                    'aliases'=>array_values(array_unique(array_merge($prior['aliases'] ?? [], [(string)$row['id'], $row['slug'], $original], $row['legacySlugs'] ?? [])))];
            }
            $config['variants'][$locale]['categories'] = $choices;
        }
        $changes['data/map-finder-config.json'] = json_encode($config, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    }

    public function url(string $catalogue, array $node): string {
        $locale = $this->scope === 'rs' ? 'rs-lat' : ($this->scope ?: $this->locales[0]);
        $prefixes = ['hu'=>['kategoria','munkas-szakma'],'de'=>['kategorie','beruf'],'at'=>['kategorie','beruf'],
            'nl'=>['vakgebied','beroep'],'pl'=>['kategoria','zawod'],'ro'=>['categorie','profesie'],'it'=>['categoria','professione'],
            'hr'=>['kategorija','zanimanje'],'si'=>['kategorija','poklic'],'ba'=>['kategorija','zanimanje'],'me'=>['kategorija','zanimanje'],
            'mk'=>['kategorija','profesija'],'rs-lat'=>['kategorija','zanimanje'],'rs-cyr'=>['kategorija','zanimanje']];
        $prefix = $prefixes[$locale][$catalogue === 'master' ? 0 : 1];
        $countryPath = count(self::HOSTS[$this->host]) > 1 ? '/' . ($this->scope ?: $locale) : '';
        return $countryPath . '/' . $prefix . '/' . (($node['parentSlug'] ?? '') !== '' ? $node['parentSlug'] . '/' : '') . $node['slug'];
    }

    private function syncSitemap(array &$changes, string $current): void {
        $all = $current === 'master' ? ['master'=>$changes, 'worker'=>$this->load('worker')] : ['worker'=>$changes, 'master'=>$this->load('master')];
        $urls = [];
        foreach ($all as $catalogue => $files) {
            if ($catalogue === 'worker' && $this->host === 'szakmester.hu') continue;
            [$categories,$children] = $this->paths($catalogue);
            foreach (array_merge($files[$categories], $files[$children]) as $row) {
                if (!($row['isActive'] ?? true) || !($row['cmManaged'] ?? false)) continue;
                $urls[] = '<url><loc>' . htmlspecialchars('https://www.' . $this->host . $this->url($catalogue, $row), ENT_XML1, 'UTF-8') . '</loc><lastmod>' . gmdate('Y-m-d') . '</lastmod></url>';
            }
        }
        $suffix = $this->scope !== '' && preg_match('/^[a-z]{2}$/D', $this->scope) ? '-' . $this->scope : '';
        $managed = 'sitemap-category-manager' . $suffix . '.xml';
        $changes[$managed] = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . implode('', array_unique($urls)) . '</urlset>';
        $mainFile = $this->store->root . '/sitemap.xml';
        if (!is_file($mainFile)) return;
        $main = (string)file_get_contents($mainFile);
        if (str_contains($main, '</sitemapindex>')) {
            $url = 'https://www.' . $this->host . '/' . $managed;
            if (!str_contains($main, $url)) $main = str_replace('</sitemapindex>', '<sitemap><loc>' . $url . '</loc></sitemap></sitemapindex>', $main);
        } elseif (str_contains($main, '</urlset>')) {
            $oldPaths = [];
            foreach ($all as $catalogue => $files) {
                foreach ($files[$this->admin . '/category-manager-aliases.json'] as $alias) {
                    if (($alias['catalogue'] ?? '') === $catalogue) $oldPaths[$this->url($catalogue, ['slug'=>$alias['oldSlug'],'parentSlug'=>$alias['oldParent']])] = true;
                }
                [$categories,$children] = $this->paths($catalogue);
                foreach (array_merge($files[$categories],$files[$children]) as $node) {
                    if (!($node['isActive'] ?? true) || ($catalogue === 'worker' && $this->host === 'szakmester.hu')) $oldPaths[$this->url($catalogue,$node)] = true;
                }
            }
            $main = (string)preg_replace_callback('~<url\b[^>]*>.*?</url>~s', static function($match) use ($oldPaths) {
                if (preg_match('~<loc>(.*?)</loc>~s',$match[0],$loc)) {
                    $path = parse_url(html_entity_decode($loc[1], ENT_XML1, 'UTF-8'), PHP_URL_PATH);
                    if (isset($oldPaths[$path])) return '';
                }
                return $match[0];
            }, $main);
            $add = [];
            foreach (array_unique($urls) as $entry) {
                preg_match('~<loc>(.*?)</loc>~', $entry, $loc);
                if (!str_contains($main, '<loc>' . $loc[1] . '</loc>')) $add[]=$entry;
            }
            $main = str_replace('</urlset>', implode('', $add) . '</urlset>', $main);
        } else throw new RuntimeException('A meglévő sitemap formátuma nem ismerhető fel.');
        $changes['sitemap.xml'] = $main;
    }
}
