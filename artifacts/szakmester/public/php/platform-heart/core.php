<?php
declare(strict_types=1);

/** Server adapter for the Python release contract. Never writes business/account data. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class PlatformHeart
{
    private string $root;
    private string $private;
    private const MAPS = ['endpoints', 'modules', 'messages', 'files', 'guardFiles'];
    private const BLOCKED = ['admin-data','data','uploads','node_modules','vendor','email-registration-vendor','.git'];

    public function __construct(string $root)
    {
        $this->root = realpath($root) ?: throw new RuntimeException('Hiányzó oldalgyökér.');
        $this->private = $this->root.'/admin-data/platform-heart';
        if (!is_dir($this->private) && !mkdir($this->private, 0700, true) && !is_dir($this->private)) {
            throw new RuntimeException('A rendszervédelem privát tára nem írható.');
        }
        $accessFile = $this->private.'/.htaccess';
        $denial = "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n";
        if (!is_file($accessFile) || file_get_contents($accessFile) === "Deny from all\n") $this->atomic($accessFile, $denial);
    }

    public static function canonical(mixed $value, string $key = ''): string
    {
        $sort = static function ($v, $key = '') use (&$sort) {
            if (!is_array($v)) return $v;
            if ($v === [] && in_array($key, self::MAPS, true)) return (object)[];
            if (!array_is_list($v)) ksort($v, SORT_STRING);
            foreach ($v as $k => $child) $v[$k] = $sort($child, (string)$k);
            return $v;
        };
        return json_encode($sort($value, $key), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_LINE_TERMINATORS | JSON_THROW_ON_ERROR);
    }

    public static function digest(array $value): string { return hash('sha256', self::canonical($value)); }

    public static function safePath(string $name): string
    {
        if (!preg_match('~^[A-Za-z0-9_-]+(?:/[A-Za-z0-9_.-]+)*\.[a-z0-9]+$~D', $name)) throw new InvalidArgumentException('Érvénytelen fájlútvonal.');
        foreach (explode('/', $name) as $part) if (in_array($part, self::BLOCKED, true) || str_starts_with($part, '.') || str_contains($part, '..')) {
            throw new InvalidArgumentException('Védett adattár nem módosítható.');
        }
        if (str_starts_with($name, 'platform-heart/') && str_ends_with($name, '.json')) return $name;
        if (!in_array(pathinfo($name, PATHINFO_EXTENSION), ['html','js','css','php'], true)) throw new InvalidArgumentException('Nem kiadható fájltípus.');
        return $name;
    }

    private function path(string $name): string
    {
        self::safePath($name);
        $path = $this->root;
        foreach (explode('/', $name) as $part) {
            $path .= '/'.$part;
            if (is_link($path)) throw new RuntimeException('Szimbolikus hivatkozás nem használható.');
        }
        return $path;
    }

    private function read(string $path): array
    {
        $bytes = file_get_contents($path);
        if ($bytes === false || strlen($bytes) > 8000000) throw new RuntimeException('A vezérlő adata nem olvasható.');
        $value = json_decode($bytes, true, 64, JSON_THROW_ON_ERROR);
        if (!is_array($value)) throw new RuntimeException('Hibás vezérlőadat.');
        return $value;
    }

    private function atomic(string $path, string $bytes, int $mode = 0600): void
    {
        $dir = dirname($path);
        $directoryMode = str_starts_with($dir, $this->private) ? 0700 : 0755;
        if (!is_dir($dir) && !mkdir($dir, $directoryMode, true) && !is_dir($dir)) throw new RuntimeException('Nem hozható létre a tároló.');
        $tmp = tempnam($this->private, 'heart-');
        if ($tmp === false) throw new RuntimeException('Nincs ideiglenes tárhely.');
        try {
            if (file_put_contents($tmp, $bytes, LOCK_EX) !== strlen($bytes)) throw new RuntimeException('A teljes fájl mentése nem sikerült.');
            chmod($tmp, $mode);
            if (!rename($tmp, $path)) throw new RuntimeException('A mentés nem sikerült.');
        } finally { if (is_file($tmp)) unlink($tmp); }
    }

    private function locked(callable $work): mixed
    {
        $lock = fopen($this->private.'/operation.lock', 'c');
        if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) {
            if ($lock) fclose($lock);
            throw new RuntimeException('Másik ellenőrzés vagy kiadás folyamatban van.');
        }
        try { return $work(); } finally { flock($lock, LOCK_UN); fclose($lock); }
    }

    public function active(): ?array
    {
        if (!is_file($this->private.'/active.json')) return null;
        $record = $this->read($this->private.'/active.json');
        if (!hash_equals((string)($record['version'] ?? ''), self::digest($record['manifest'] ?? []))) throw new RuntimeException('Sérült jóváhagyási rekord.');
        return $record;
    }

    private function fingerprint(string $path): array
    {
        if (!is_file($path) || is_link($path)) throw new RuntimeException('Hiányzó vagy nem szabályos programfájl.');
        clearstatcache(true, $path);
        $size = filesize($path);
        if ($size === false || $size > 32000000) throw new RuntimeException('Túl nagy programfájl.');
        $sha = hash_file('sha256', $path);
        if ($sha === false) throw new RuntimeException('A fájl nem ellenőrizhető.');
        return ['sha256'=>$sha,'size'=>$size];
    }

    public function inventory(): array
    {
        $files = [];
        foreach (scandir($this->root) ?: [] as $name) {
            if (preg_match('~^[A-Za-z0-9_-]+\.(?:html|php)$~D', $name)) $files[$name] = $this->fingerprint($this->path($name));
        }
        foreach (['js','css','assets','php','admin','platform-heart'] as $folder) {
            if (!is_dir($this->root.'/'.$folder)) continue;
            $directory = new RecursiveDirectoryIterator($this->root.'/'.$folder, FilesystemIterator::SKIP_DOTS);
            $filter = new RecursiveCallbackFilterIterator($directory, static fn($file) => !$file->isLink() && !in_array($file->getFilename(), self::BLOCKED, true) && !str_starts_with($file->getFilename(), '.'));
            foreach (new RecursiveIteratorIterator($filter) as $file) {
                if (!$file->isFile()) continue;
                $name = substr($file->getPathname(), strlen($this->root) + 1);
                try { self::safePath($name); } catch (InvalidArgumentException) { continue; }
                $files[$name] = $this->fingerprint($this->path($name));
                if (count($files) > 5000) throw new RuntimeException('A védett programkészlet túl nagy.');
            }
        }
        ksort($files, SORT_STRING);
        $guard = [];
        foreach (['.htaccess','.user.ini'] as $name) $guard[$name] = is_file($this->root.'/'.$name) ? $this->fingerprint($this->root.'/'.$name) : null;
        return ['files'=>$files,'guardFiles'=>$guard];
    }

    private function config(): array
    {
        $config = $this->read($this->root.'/platform-heart/registry.json');
        $locale = (string)($config['locale'] ?? '');
        if (!preg_match('~^[a-z]{2}(?:-[A-Za-z]{2,8})?$~D', $locale)) throw new InvalidArgumentException('Hibás nyelv.');
        $language = $this->read($this->root.'/platform-heart/locales/'.$locale.'.json');
        self::validateConfig($config, $language);
        return ['registry'=>$config,'language'=>$language];
    }

    public static function validateConfig(array $config, array $language): void
    {
        if (($config['schemaVersion'] ?? 0) !== 1 || ($config['approval'] ?? '') !== 'owner') throw new InvalidArgumentException('Tulajdonosi jóváhagyás szükséges.');
        $origin = parse_url((string)($config['origin'] ?? ''));
        if (!is_array($origin) || ($origin['scheme'] ?? '') !== 'https' || empty($origin['host']) || count(array_intersect(['path','user','pass','query','fragment'], array_keys($origin)))) throw new InvalidArgumentException('Hibás eredetcím.');
        if (!preg_match('~^[a-z][a-z0-9-]{1,63}$~D', (string)($config['siteId'] ?? ''))) throw new InvalidArgumentException('Hibás oldalazonosító.');
        if (($config['locale'] ?? null) !== ($language['locale'] ?? null) || !preg_match('~^[a-z]{2}(?:-[A-Za-z]{2,8})?$~D', (string)($config['locale'] ?? ''))) throw new InvalidArgumentException('Hibás fordításnyelv.');
        if (empty($language['messages']) || !is_array($language['messages'])) throw new InvalidArgumentException('Hiányzó fordítás.');
        foreach ($language['messages'] as $key => $value) if (!is_string($key) || !is_string($value) || trim($value) === '') throw new InvalidArgumentException('Hiányos fordítás.');
        if (empty($config['modules']) || !is_array($config['modules'])) throw new InvalidArgumentException('Hiányzó modulkatalógus.');
        foreach ($config['modules'] as $key => $module) {
            if (!preg_match('~^[a-z][a-z0-9-]*$~D', (string)$key) || !is_array($module)) throw new InvalidArgumentException('Hibás modul.');
            $route = $module['route'] ?? '';
            if (!is_string($route) || !preg_match('~^/[^\s<>"#?]*$~D', $route) || str_starts_with($route, '//')) throw new InvalidArgumentException('Hibás útvonal.');
            if (!preg_match('~^[a-z][a-z0-9-]*$~D', (string)($module['adminTab'] ?? ''))) throw new InvalidArgumentException('Hibás adminbekötés.');
            foreach (($module['endpoints'] ?? []) as $action => $endpoint) {
                if (!preg_match('~^[a-z][a-z0-9-]*$~D', (string)$action) || !is_string($endpoint) || !preg_match('~^[A-Za-z0-9_/-]+\.[a-z]+$~D', $endpoint) || str_contains($endpoint, '..')) throw new InvalidArgumentException('Hibás kapcsolódási pont.');
            }
        }
        if (($config['layout']['policy'] ?? '') !== 'preserve-approved-files' || ($config['layout']['publicRedesign'] ?? true) !== false) throw new InvalidArgumentException('A megjelenést meg kell őrizni.');
    }

    private function differences(array $expected, array $actual): array
    {
        $differences = [];
        foreach (array_unique(array_merge(array_keys($expected), array_keys($actual))) as $name) {
            if (($expected[$name] ?? null) !== ($actual[$name] ?? null)) $differences[] = $name;
        }
        return $differences;
    }

    public function status(bool $force = false): array
    {
        $active = $this->active();
        if (!$active) return ['state'=>'awaiting-approval','checkedAt'=>null,'changes'=>[],'protectedFiles'=>0];
        if (!$force && is_file($this->private.'/status.json') && time() - filemtime($this->private.'/status.json') < 300) return $this->read($this->private.'/status.json');
        return $this->locked(function () use ($active) {
            $actual = $this->inventory();
            $changes = $this->differences($active['manifest']['files'], $actual['files']);
            $changes = array_merge($changes, $this->differences($active['manifest']['guardFiles'], $actual['guardFiles']));
            $status = ['state'=>$changes ? 'drift' : 'healthy','checkedAt'=>gmdate('c'),'approvedVersion'=>$active['version'],'protectedFiles'=>count($active['manifest']['files']),'changes'=>$changes];
            $this->atomic($this->private.'/status.json', self::canonical($status));
            return $status;
        });
    }

    public function publicState(): array
    {
        $active = $this->active();
        $config = $active ? ['registry'=>$active['manifest']['registry'],'language'=>$active['manifest']['language']] : $this->config();
        try { $status = $this->status(); }
        catch (Throwable) { $status = ['state'=>'check-error','checkedAt'=>null,'protectedFiles'=>0]; }
        return ['schemaVersion'=>1,'mode'=>'owner-approval','state'=>$status['state'],'checkedAt'=>$status['checkedAt'],'protectedFiles'=>$status['protectedFiles'],'approvedVersion'=>$active['version'] ?? null] + $config;
    }

    public function captureReference(string $reason): string
    {
        return $this->locked(function () use ($reason) {
            if (trim($reason) === '' || mb_strlen($reason) > 500) throw new InvalidArgumentException('Rövid indoklás szükséges.');
            $active = $this->active();
            $manifest = ['schemaVersion'=>1] + $this->inventory() + $this->config();
            $this->validateBindings($manifest, []);
            $request = ['schemaVersion'=>1,'kind'=>'reference','baseVersion'=>$active['version'] ?? null,'reason'=>$reason,'manifest'=>$manifest];
            $id = self::digest($request);
            $this->atomic($this->private.'/pending/'.$id.'/proposal.json', self::canonical(['id'=>$id,'request'=>$request]));
            $this->atomic($this->private.'/pending/'.$id.'/ready', $id);
            return $id;
        });
    }

    public function pending(): array
    {
        $result = [];
        foreach (glob($this->private.'/pending/*/ready') ?: [] as $file) {
            $id = basename(dirname($file));
            if (preg_match('~^[a-f0-9]{64}$~D', $id) && !is_file($this->private.'/decisions/'.$id.'.json')) {
                try { $result[] = $this->read(dirname($file).'/proposal.json'); } catch (Throwable) { /* Invalid entries cannot be approved. */ }
            }
        }
        return $result;
    }

    private function validateBindings(array $manifest, array $staged): void
    {
        self::validateConfig($manifest['registry'], $manifest['language']);
        $expected = "/* Generated by the Python platform heart. */\nwindow.__SZAKMESTER_HEART_CONFIG__=".self::canonical(['registry'=>$manifest['registry'],'language'=>$manifest['language']]).";\n";
        $name = 'js/platform-heart-bindings-v1.js';
        $path = $staged[$name] ?? $this->path($name);
        if (!is_file($path) || file_get_contents($path) !== $expected) throw new RuntimeException('A böngészőbekötést a Python-vezérlővel újra kell generálni.');
        $registryPath = $staged['platform-heart/registry.json'] ?? $this->path('platform-heart/registry.json');
        $localePath = 'platform-heart/locales/'.$manifest['registry']['locale'].'.json';
        $languagePath = $staged[$localePath] ?? $this->path($localePath);
        if (self::canonical($this->read($registryPath)) !== self::canonical($manifest['registry']) || self::canonical($this->read($languagePath)) !== self::canonical($manifest['language'])) throw new RuntimeException('A fordítás vagy a modulkatalógus nincs összhangban a kiadással.');
        foreach ($manifest['registry']['modules'] as $module) foreach (($module['endpoints'] ?? []) as $endpoint) {
            $path = $staged[$endpoint] ?? $this->root.'/'.$endpoint;
            if (!is_file($path)) throw new RuntimeException('Hiányzó modulkapcsolat: '.$endpoint);
        }
    }

    private function inspect(string $id, bool $requireCurrent = true): array
    {
        if (!preg_match('~^[a-f0-9]{64}$~D', $id)) throw new InvalidArgumentException('Hibás változatazonosító.');
        $directory = $this->private.'/pending/'.$id;
        if (!is_file($directory.'/ready') || is_file($this->private.'/decisions/'.$id.'.json')) throw new RuntimeException('A javaslat nem függő vagy már elbírált.');
        $proposal = $this->read($directory.'/proposal.json');
        $request = $proposal['request'] ?? [];
        if (($proposal['id'] ?? '') !== $id || !hash_equals($id, self::digest($request)) || ($request['schemaVersion'] ?? 0) !== 1 || !in_array($request['kind'] ?? '', ['reference','release'], true)) throw new RuntimeException('A javaslat azonosítója nem egyezik.');
        $active = $this->active();
        if ($requireCurrent && ($request['baseVersion'] ?? null) !== ($active['version'] ?? null)) throw new RuntimeException('A javaslat régi alapváltozatra épül; újra kell készíteni.');
        if (!is_string($request['reason'] ?? null) || trim($request['reason']) === '' || mb_strlen($request['reason']) > 500) throw new RuntimeException('Hibás kiadási indoklás.');
        $manifest = $request['manifest'] ?? [];
        if (($manifest['schemaVersion'] ?? 0) !== 1 || !is_array($manifest['files'] ?? null) || !$manifest['files'] || count($manifest['files']) > 5000) throw new RuntimeException('Hibás kiadási jegyzék.');
        foreach ($manifest['files'] as $name => $fingerprint) {
            self::safePath($name);
            if (!preg_match('~^[a-f0-9]{64}$~D', (string)($fingerprint['sha256'] ?? '')) || !is_int($fingerprint['size'] ?? null) || $fingerprint['size'] < 0 || $fingerprint['size'] > 32000000) throw new RuntimeException('Hibás fájllenyomat.');
        }
        if ($active && (($manifest['registry']['siteId'] ?? '') !== $active['manifest']['registry']['siteId'] || ($manifest['registry']['origin'] ?? '') !== $active['manifest']['registry']['origin'])) throw new RuntimeException('Ország vagy domain nem írható át helyi javításként.');
        return [$request, $directory, $active];
    }

    public function approve(string $id, string $confirmation): array
    {
        if ($confirmation !== 'JÓVÁHAGYOM') throw new InvalidArgumentException('A jóváhagyó szöveg nem egyezik.');
        return $this->locked(function () use ($id) {
            [$request, $directory, $active] = $this->inspect($id);
            $manifest = $request['manifest'];
            $actual = $this->inventory();
            $staged = [];
            $changed = [];
            if ($request['kind'] === 'reference') {
                if ($manifest['files'] !== $actual['files'] || $manifest['guardFiles'] !== $actual['guardFiles']) throw new RuntimeException('A fájlok a referenciafelvétel óta megváltoztak.');
            } else {
                if (!$active) throw new RuntimeException('Előbb hivatalos alapváltozatot kell jóváhagyni.');
                if ($actual['files'] !== $active['manifest']['files'] || $actual['guardFiles'] !== $active['manifest']['guardFiles']) throw new RuntimeException('Az éles oldal eltér a jóváhagyott alaptól; kiadás tiltva.');
                if ($manifest['guardFiles'] !== $actual['guardFiles']) throw new RuntimeException('A tárhelyvédelmi beállítás nem írható át.');
                foreach ($active['manifest']['files'] as $name => $_) if (!isset($manifest['files'][$name])) throw new RuntimeException('Meglévő programfájl törlése nem engedélyezett.');
                $changed = $this->differences($actual['files'], $manifest['files']);
                if (count($changed) > 100) throw new RuntimeException('Egy kiadás legfeljebb 100 fájlt érinthet.');
                $sum = 0;
                foreach ($changed as $name) {
                    $path = $directory.'/files/'.$name;
                    if ($this->fingerprint($path) !== $manifest['files'][$name]) throw new RuntimeException('Sérült előkészített fájl: '.$name);
                    $sum += $manifest['files'][$name]['size'];
                    if ($sum > 100000000) throw new RuntimeException('Túl nagy kiadás.');
                    $staged[$name] = $path;
                }
            }
            $this->validateBindings($manifest, $staged);
            $written = [];
            try {
                foreach ($changed as $name) {
                    $target = $this->path($name);
                    $before = is_file($target) ? $this->fingerprint($target) : null;
                    if ($before !== ($actual['files'][$name] ?? null)) throw new RuntimeException('Párhuzamos módosítás miatt a kiadás leállt.');
                    if ($before) {
                        $backupBytes = file_get_contents($target);
                        if (!is_string($backupBytes) || hash('sha256', $backupBytes) !== $before['sha256']) throw new RuntimeException('A mentés forrása időközben megváltozott.');
                        $this->atomic($this->private.'/backups/'.$id.'/'.$name, $backupBytes);
                    }
                    $mode = is_file($target) ? (fileperms($target) & 0777) : 0644;
                    $this->atomic($target, (string)file_get_contents($staged[$name]), $mode);
                    $written[] = $name;
                    if (function_exists('opcache_invalidate')) opcache_invalidate($target, true);
                }
                $after = $this->inventory();
                if ($after['files'] !== $manifest['files'] || $after['guardFiles'] !== $manifest['guardFiles']) throw new RuntimeException('Az éles kiadás visszaellenőrzése sikertelen.');
                $record = ['version'=>self::digest($manifest),'manifest'=>$manifest,'approvedAt'=>gmdate('c'),'approvedBy'=>'owner-admin','proposalId'=>$id];
                $this->atomic($this->private.'/active.json', self::canonical($record));
                $decision = ['id'=>$id,'decision'=>'approved','approvedAt'=>$record['approvedAt'],'version'=>$record['version'],'reason'=>$request['reason'],'files'=>$changed];
                $this->atomic($this->private.'/decisions/'.$id.'.json', self::canonical($decision));
                if (is_file($this->private.'/status.json')) unlink($this->private.'/status.json');
                try { $this->removeStage($directory); }
                catch (Throwable) { $this->atomic($this->private.'/cleanup-required.json', self::canonical(['proposal'=>$id,'at'=>gmdate('c')])); }
                return $decision;
            } catch (Throwable $error) {
                $conflicts = [];
                foreach (array_reverse($written) as $name) {
                    $target = $this->path($name);
                    if (!is_file($target) || $this->fingerprint($target) !== $manifest['files'][$name]) { $conflicts[] = $name; continue; }
                    $backup = $this->private.'/backups/'.$id.'/'.$name;
                    if (is_file($backup)) {
                        $mode = fileperms($target) & 0777;
                        $this->atomic($target, (string)file_get_contents($backup), $mode);
                    } else unlink($target);
                    if (function_exists('opcache_invalidate')) opcache_invalidate($target, true);
                }
                // Restore approval metadata too if failure happened after the commit record.
                if ($active) $this->atomic($this->private.'/active.json', self::canonical($active));
                elseif (is_file($this->private.'/active.json')) unlink($this->private.'/active.json');
                if (is_file($this->private.'/decisions/'.$id.'.json')) unlink($this->private.'/decisions/'.$id.'.json');
                if (is_file($this->private.'/status.json')) unlink($this->private.'/status.json');
                if ($conflicts) $this->atomic($this->private.'/recovery-required.json', self::canonical(['proposal'=>$id,'conflicts'=>$conflicts,'at'=>gmdate('c')]));
                throw $error;
            }
        });
    }

    private function removeStage(string $directory): void
    {
        if (!str_starts_with($directory, $this->private.'/pending/')) throw new RuntimeException('Hibás munkakönyvtár.');
        if (is_link($directory)) throw new RuntimeException('Hibás munkakönyvtár.');
        $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($directory, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST);
        foreach ($it as $file) { if ($file->isDir() && !$file->isLink()) rmdir($file->getPathname()); else unlink($file->getPathname()); }
        rmdir($directory);
    }

    public function reject(string $id): void
    {
        $this->locked(function () use ($id) {
            [$request, $directory] = $this->inspect($id, false);
            $this->atomic($this->private.'/decisions/'.$id.'.json', self::canonical(['id'=>$id,'decision'=>'rejected','at'=>gmdate('c'),'reason'=>$request['reason']]));
            $this->removeStage($directory);
        });
    }

    public function history(): array
    {
        $files = glob($this->private.'/decisions/*.json') ?: [];
        usort($files, static fn($a,$b) => filemtime($b) <=> filemtime($a));
        return array_map(fn($p) => $this->read($p), array_slice($files, 0, 20));
    }
}
