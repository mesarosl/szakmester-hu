<?php
declare(strict_types=1);

/** Resource limits only. Never authorizes a profile or substitutes stale private data. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class ProfileReadGuard {
    public static function budget(int $bytes): void {
        $limit = trim((string)ini_get('memory_limit'));
        if ($limit === '-1') return;
        $unit = strtolower(substr($limit, -1));
        $maximum = (int)$limit * match ($unit) { 'g'=>1073741824, 'm'=>1048576, 'k'=>1024, default=>1 };
        if ($maximum > 0 && memory_get_usage(true) + $bytes * 16 + 8_388_608 > $maximum) {
            throw new RuntimeException('PROFILE_READ_BUSY');
        }
    }

    public static function json(string $path, int $maximum): array {
        clearstatcache(true, $path);
        $size = @filesize($path);
        if ($size === false || $size > $maximum || is_link($path)) throw new RuntimeException('PROFILE_READ_BUSY');
        self::budget((int)$size);
        $handle = @fopen($path, 'rb');
        if (!$handle) throw new RuntimeException('PROFILE_READ_BUSY');
        try {
            if (!flock($handle, LOCK_SH | LOCK_NB)) throw new RuntimeException('PROFILE_READ_BUSY');
            $raw = stream_get_contents($handle, $maximum + 1);
            if (!is_string($raw) || strlen($raw) > $maximum) throw new RuntimeException('PROFILE_READ_BUSY');
            $value = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
            if (!is_array($value)) throw new RuntimeException('PROFILE_READ_BUSY');
            return $value;
        } finally { flock($handle, LOCK_UN); fclose($handle); }
    }

    /** Nonblocking admission: at most four expensive public reads per protected store. */
    public static function admit(string $directory) {
        for ($i=0; $i<4; $i++) {
            $path=$directory.'/profile-read-slot-'.$i.'.lock';
            if (is_link($path)) continue;
            $handle=@fopen($path,'c');
            if (!$handle) continue;
            @chmod($path,0600);
            if (flock($handle,LOCK_EX|LOCK_NB)) return $handle;
            fclose($handle);
        }
        throw new RuntimeException('PROFILE_READ_BUSY');
    }

    /** Tiny, private, sanitized projection cache; validity is checked under the writer's lock. */
    public static function projection(string $directory, string $key, array $dependencies, string $sourceLock, callable $build, bool $unlockForBuild=false, int $maximum=131072): array {
        if (is_link($sourceLock)) throw new RuntimeException('PROFILE_READ_BUSY');
        $source=@fopen($sourceLock,'c+b');
        if (!$source) throw new RuntimeException('PROFILE_READ_BUSY');
        @chmod($sourceLock,0600);
        $builder=null;
        try {
            if (!flock($source,LOCK_SH|LOCK_NB)) throw new RuntimeException('PROFILE_READ_BUSY');
            $fingerprint=static function()use($dependencies):string {
                $states=[];
                foreach ([...$dependencies,__FILE__] as $path) {
                    if (is_link($path)) throw new RuntimeException('PROFILE_READ_BUSY');
                    clearstatcache(true,$path); $s=@stat($path);
                    $states[$path]=$s ? [$s['ino'],$s['size'],$s['mtime'],$s['ctime']] : null;
                }
                return hash('sha256',json_encode($states,JSON_THROW_ON_ERROR));
            };
            $revision=$fingerprint();
            $base=$directory.'/profile-public-'.hash('sha256',$key);
            $memoryKey='profile-public:'.hash('sha256',$base).':'.$revision;
            $apcu=function_exists('apcu_enabled') && apcu_enabled();
            if ($apcu) {
                $hit=apcu_fetch($memoryKey,$success);
                if ($success && is_array($hit)) return $hit;
            }
            if (is_file($base.'.json') && !is_link($base.'.json')) {
                try {
                    $cached=self::json($base.'.json',$maximum);
                    if (($cached['revision']??null)===$revision && is_array($cached['value']??null)) {
                        if ($apcu) apcu_store($memoryKey,$cached['value'],60);
                        return $cached['value'];
                    }
                } catch (Throwable $e) { /* Corrupt disposable cache is rebuilt, never served. */ }
            }
            if (is_link($base.'.lock')) throw new RuntimeException('PROFILE_READ_BUSY');
            $builder=@fopen($base.'.lock','c');
            if (!$builder || !flock($builder,LOCK_EX|LOCK_NB)) throw new RuntimeException('PROFILE_READ_BUSY');
            @chmod($base.'.lock',0600);
            // Existing country readers may normalize IDs under their own exclusive writer lock.
            if ($unlockForBuild) flock($source,LOCK_UN);
            $value=$build();
            if ($unlockForBuild && !flock($source,LOCK_SH|LOCK_NB)) throw new RuntimeException('PROFILE_READ_BUSY');
            if (!is_array($value)) throw new RuntimeException('PROFILE_READ_BUSY');
            // Never label an earlier snapshot with a newer approval/privacy revision.
            if ($fingerprint()!==$revision) return $value;
            $bytes=json_encode(['revision'=>$revision,'value'=>$value],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
            // Fixed cache file per owner; oversized valid projections are returned without caching.
            if (strlen($bytes)<=$maximum) {
                $temp=tempnam($directory,'profile-cache-');
                if ($temp!==false) {
                    try {
                        @chmod($temp,0600);
                        if (file_put_contents($temp,$bytes)===strlen($bytes)) {
                            if (!@rename($temp,$base.'.json')) throw new RuntimeException('PROFILE_READ_BUSY');
                        } else throw new RuntimeException('PROFILE_READ_BUSY');
                    } finally { if (is_file($temp)) @unlink($temp); }
                }
                if ($apcu) apcu_store($memoryKey,$value,60);
            }
            return $value;
        } finally {
            if (is_resource($builder)) { flock($builder,LOCK_UN); fclose($builder); }
            flock($source,LOCK_UN); fclose($source);
        }
    }

    public static function busy(string $market='HU'): array {
        $messages=[
            'HU'=>'A rendszer jelenleg foglalt. Kérjük, próbálja újra rövidesen.',
            'AT'=>'Das System ist momentan ausgelastet. Bitte versuchen Sie es gleich erneut.',
            'DE'=>'Das System ist momentan ausgelastet. Bitte versuchen Sie es gleich erneut.',
            'RO'=>'Sistemul este ocupat momentan. Încercați din nou în scurt timp.',
            'PL'=>'System jest chwilowo zajęty. Spróbuj ponownie za chwilę.',
            'NL'=>'Het systeem is momenteel druk. Probeer het binnenkort opnieuw.',
            'IT'=>'Il sistema è momentaneamente occupato. Riprova tra poco.',
            'HR'=>'Sustav je trenutačno zauzet. Pokušajte ponovno uskoro.',
            'SI'=>'Sistem je trenutno zaseden. Poskusite znova kmalu.',
            'RS'=>'Sistem je trenutno zauzet. Pokušajte ponovo uskoro.',
            'BA'=>'Sistem je trenutno zauzet. Pokušajte ponovo uskoro.',
            'ME'=>'Sistem je trenutno zauzet. Pokušajte ponovo uskoro.',
            'MK'=>'Системот е моментално зафатен. Обидете се повторно наскоро.',
        ];
        return ['error'=>$messages[$market]??$messages['HU'],'code'=>'SYSTEM_BUSY'];
    }
}
