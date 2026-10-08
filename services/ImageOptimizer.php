<?php
declare(strict_types=1);

/**
 * Shared image codec and filename policy. Inputs must come from an authenticated,
 * authorized profile/ad record, not an arbitrary filename or unverified Host header.
 */
final class ImageOptimizer
{
    public const QUALITY = 80;

    public static function slug(string $value): string
    {
        if (strlen($value) > 1200) throw new InvalidArgumentException('Image metadata is too long.');
        $value = trim(strip_tags($value));
        // Use transliteration, not the process locale (which differs between hosts).
        if (class_exists('Transliterator')) {
            $value = (string)transliterator_transliterate('Any-Latin; Latin-ASCII; Lower()', $value);
        } else {
            $value = strtr($value, ['ı'=>'i','İ'=>'I','ß'=>'ss','đ'=>'dj','Đ'=>'Dj','ł'=>'l','Ł'=>'L']);
            $value = (string)iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $value);
        }
        $value = strtolower($value);
        return trim((string)preg_replace('/[^a-z0-9]+/', '_', $value), '_');
    }

    /** Country labels are registry data. Domain mappings contain codes, never filename labels. */
    public static function context(array $record, array $countries, string $host = '', array $domains = []): array
    {
        $host = strtolower(rtrim(preg_replace('/:\d+$/', '', trim($host)) ?? '', '.'));
        $host = preg_replace('/^www\./', '', $host) ?? '';
        $code = strtoupper((string)($record['countryCode'] ?? $record['country'] ?? ''));
        if ($code === '') $code = strtoupper((string)($domains[$host] ?? ''));
        if (!preg_match('/^[A-Z]{2}$/D', $code)) throw new InvalidArgumentException('Select a registered target country.');
        $country = null;
        foreach ($countries as $row) {
            if (strtoupper((string)($row['code'] ?? '')) === $code) { $country = $row; break; }
        }
        if ($country === null) throw new InvalidArgumentException('Unknown target country.');
        $values = [
            'country' => $country['filenameSlug'] ?? $country['nameLocal'] ?? $country['name_local'] ?? $country['name'] ?? '',
            'province' => $record['province'] ?? $record['county'] ?? '',
            'city' => $record['citySlug'] ?? $record['city'] ?? '',
            'category' => $record['category'] ?? ($record['categorySlugs'][0] ?? ''),
            'user_name' => $record['businessName'] ?? $record['user_name'] ?? $record['displayName'] ?? $record['name'] ?? '',
        ];
        $out = ['countryCode'=>$code];
        foreach ($values as $key=>$value) {
            if (!is_string($value)) throw new InvalidArgumentException('Invalid image metadata.');
            $out[$key] = self::slug($value);
            if (strlen($out[$key]) > 55) throw new InvalidArgumentException('Image metadata exceeds the filename limit.');
        }
        // Polish place-name orthography uses w, not v; prefer the registry's citySlug when supplied.
        if ($code === 'PL' && !isset($record['citySlug'])) $out['city'] = str_replace('v', 'w', $out['city']);
        return $out;
    }

    /** One prepared relational lookup; the selected city must belong to its region and country. */
    public static function location(PDO $database, int $cityId, string $countryCode): array
    {
        if ($cityId < 1 || !preg_match('/^[a-z]{2}$/D', strtolower($countryCode))) {
            throw new InvalidArgumentException('Invalid location selection.');
        }
        $statement = $database->prepare(
            'SELECT c.name_local AS city, r.name_local AS province, k.code AS "countryCode", k.name_local AS country_name
             FROM platform_cities c
             JOIN platform_regions r ON r.code = c.region_code AND LOWER(r.country_code) = LOWER(c.country_code)
             JOIN platform_countries k ON LOWER(k.code) = LOWER(c.country_code)
             WHERE c.id = :city_id AND LOWER(c.country_code) = :country_code AND r.is_active = TRUE'
        );
        try {
            $statement->execute(['city_id'=>$cityId, 'country_code'=>strtolower($countryCode)]);
            $row = $statement->fetch(PDO::FETCH_ASSOC);
            if (!is_array($row)) throw new InvalidArgumentException('City, region and country do not match.');
            return $row;
        } finally { $statement->closeCursor(); }
    }

    public static function filename(string $role, array $context, ?string $uniqueHash = null): string
    {
        $required = match ($role) {
            'employer' => ['province','city','category'],
            'worker' => ['country','province','user_name','category'],
            'master' => ['country','province','city','category','user_name'],
            default => throw new InvalidArgumentException('Unknown image role.'),
        };
        foreach ($required as $key) {
            if (!is_string($context[$key] ?? null) || !preg_match('/^[a-z0-9]+(?:_[a-z0-9]+)*$/D', $context[$key])) {
                throw new InvalidArgumentException('Complete the selected location, trade and display name before naming this image.');
            }
        }
        $c = $context;
        if (strlen(implode('_', array_map(static fn($key)=>$c[$key], $required))) > 175) {
            throw new InvalidArgumentException('Image filename metadata is too long.');
        }
        if ($role === 'employer') {
            $uniqueHash ??= bin2hex(random_bytes(16));
            if (!preg_match('/^[a-f0-9]{16,64}$/D', $uniqueHash)) throw new InvalidArgumentException('Invalid image identifier.');
            return "mestert_keresek_erre_a_munkara_{$c['province']}_{$c['city']}_{$c['category']}_{$uniqueHash}.webp";
        }
        if ($role === 'worker') return "munkat_keresek_{$c['country']}_{$c['province']}_{$c['user_name']}_{$c['category']}.webp";
        return "szakmester_szaki_szakember_{$c['country']}_{$c['province']}_{$c['city']}_{$c['category']}_{$c['user_name']}.webp";
    }

    public static function encode(string $path, int $maxBytes = 8388608, int $maxPixels = 24000000, int $edge = 1600): string
    {
        if (!is_file($path) || is_link($path) || !function_exists('imagewebp')) throw new InvalidArgumentException('Image processing is unavailable.');
        $size = filesize($path);
        if ($size === false || $size < 1 || $size > $maxBytes) throw new InvalidArgumentException('Image exceeds the upload limit.');
        $info = @getimagesize($path);
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($path);
        if (!is_array($info) || !in_array($mime, ['image/jpeg','image/png','image/webp','image/gif'], true)
            || $mime !== ($info['mime'] ?? null) || $info[0] < 1 || $info[1] < 1
            || $info[0] * $info[1] > $maxPixels) throw new InvalidArgumentException('Unsupported or oversized image.');
        $limit = trim((string)ini_get('memory_limit'));
        $unit = strtolower(substr($limit, -1));
        $maximum = (int)$limit * match ($unit) {'g'=>1073741824,'m'=>1048576,'k'=>1024,default=>1};
        if ($limit !== '-1' && $maximum > 0 && memory_get_usage(true) + $size + $info[0]*$info[1]*12 + 8388608 > $maximum) {
            throw new RuntimeException('Image processing is busy. Try a smaller image.');
        }
        $bytes = file_get_contents($path, false, null, 0, $maxBytes + 1);
        if (!is_string($bytes) || strlen($bytes) > $maxBytes) throw new InvalidArgumentException('Invalid image bytes.');
        $source = @imagecreatefromstring($bytes);
        unset($bytes);
        if (!$source instanceof GdImage) throw new InvalidArgumentException('Cannot decode image.');
        $target = null;
        try {
            $scale = min(1, $edge/max($info[0],$info[1]));
            $target = imagecreatetruecolor(max(1,(int)round($info[0]*$scale)),max(1,(int)round($info[1]*$scale)));
            imagealphablending($target, false); imagesavealpha($target, true);
            imagefill($target,0,0,imagecolorallocatealpha($target,0,0,0,127));
            if (!imagecopyresampled($target,$source,0,0,0,0,imagesx($target),imagesy($target),$info[0],$info[1])) {
                throw new RuntimeException('Cannot resize image.');
            }
            ob_start();
            try { $ok = imagewebp($target, null, self::QUALITY); $webp = ob_get_contents(); }
            finally { ob_end_clean(); }
            if (!$ok || !is_string($webp) || strlen($webp)>$maxBytes || substr($webp,0,4)!=='RIFF' || substr($webp,8,4)!=='WEBP') {
                throw new InvalidArgumentException('Compressed image exceeds the upload limit.');
            }
            return $webp;
        } finally { if ($target instanceof GdImage) imagedestroy($target); imagedestroy($source); }
    }

    /** Add a named alias without removing the old bytes before a manifest commit. */
    public static function stagePrivateName(string $directory, string $id, string $oldFile, string $role, array $context): string
    {
        if (!preg_match('/^[A-Za-z0-9_-]{32}$/D', $id)) throw new InvalidArgumentException('Invalid image ID.');
        if ($oldFile !== $id.'.webp' && !preg_match('/^'.preg_quote($id,'/').'\/[a-z0-9_]+\.webp$/D',$oldFile)) {
            throw new InvalidArgumentException('Invalid stored image path.');
        }
        $source = $directory.'/'.$oldFile;
        if (is_link($source) || !is_file($source) || is_link(dirname($source))) throw new RuntimeException('Stored image unavailable.');
        $folder = $directory.'/'.$id;
        if (is_link($folder) || (!is_dir($folder) && !mkdir($folder,0700))) throw new RuntimeException('Private image directory unavailable.');
        $file = $id.'/'.self::filename($role,$context);
        $target = $directory.'/'.$file;
        if ($source === $target) return $file;
        if (is_link($target)) throw new RuntimeException('Invalid image alias.');
        if (is_file($target)) {
            if (hash_file('sha256',$target)!==hash_file('sha256',$source)) throw new RuntimeException('Image alias collision.');
            return $file;
        }
        if (!@link($source,$target)) {
            $temporary = tempnam($folder,'.image-');
            if ($temporary === false) throw new RuntimeException('Image alias unavailable.');
            try {
                if (!copy($source,$temporary) || !chmod($temporary,0600) || !rename($temporary,$target)) throw new RuntimeException('Image alias unavailable.');
            } finally { if (is_file($temporary)) unlink($temporary); }
        }
        chmod($target,0600);
        return $file;
    }
}
