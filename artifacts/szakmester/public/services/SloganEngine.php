<?php
declare(strict_types=1);

/** Shared presentation tokens only. Never an auth, DNS or tenant-activation router. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class SloganEngine
{
    public static function config(): array
    {
        static $config;
        if ($config === null) {
            $file = __DIR__ . '/platform-slogans.json';
            // Source-tree CLI use; deployed services always use the adjacent JSON.
            if (PHP_SAPI === 'cli' && !is_file($file)) $file = __DIR__ . '/config.json';
            $loaded = json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
            foreach (array_merge(array_column($loaded['domains'], 1), [$loaded['austrian'][1]],
                array_values($loaded['future_languages'])) as $text) self::assertUppercase($text);
            foreach ($loaded['brands'] as $parts) foreach ($parts as $part) self::assertUppercase($part);
            $config = $loaded; // Never cache a rejected configuration.
        }
        return $config;
    }

    public static function assertUppercase(string $text): void
    {
        // Unicode validation; ASCII strtoupper would miss Ę, Ç, Ă and Greek.
        if ($text === '' || preg_match('/\p{Ll}/u', $text) !== 0) {
            throw new InvalidArgumentException('NON_UPPERCASE_BRANDING_TOKEN');
        }
    }

    /**
     * Display-only sentence case for handwritten logo companions. The canonical
     * slogan token remains uppercase everywhere else.
     */
    public static function logoSlogan(string $text, string $language): string
    {
        $language = strtolower(str_replace('_', '-', $language));
        if (in_array($language, ['tr', 'tr-tr'], true)) {
            $text = strtr($text, ['I' => 'ı', 'İ' => 'i']);
        }

        if (function_exists('mb_strtolower')) {
            $lower = mb_strtolower($text, 'UTF-8');
        } else {
            // The runtime may omit mbstring. Cover the Unicode alphabets used
            // by current country slogans without adding a package dependency.
            $lower = strtr(strtolower($text), self::unicodeLowerMap());
        }

        if (!preg_match('/\p{L}/u', $lower, $match, PREG_OFFSET_CAPTURE)) return $lower;
        $letter = $match[0][0];
        if (in_array($language, ['tr', 'tr-tr'], true)) {
            $capital = $letter === 'i' ? 'İ' : ($letter === 'ı' ? 'I' : self::unicodeUpper($letter));
        } else {
            $capital = self::unicodeUpper($letter);
        }
        $offset = $match[0][1];
        return substr($lower, 0, $offset) . $capital . substr($lower, $offset + strlen($letter));
    }

    private static function unicodeLowerMap(): array
    {
        static $map;
        if ($map === null) {
            $upper = preg_split('//u', 'ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞĀĂĄĆĈČĎĐĒĘĚĞĢĤĦĨĪĮİĶĹĽŁŃŅŇŌŐŒŔŘŚŞŠŢŤŪŮŰŲŴŶŸŹŻŽẞΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩАБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ',
                -1, PREG_SPLIT_NO_EMPTY);
            $lower = preg_split('//u', 'àáâãäåæçèéêëìíîïðñòóôõöøùúûüýþāăąćĉčďđēęěğģĥħĩīįiķĺľłńņňōőœŕřśşšţťūůűųŵŷÿźżžßαβγδεζηθικλμνξοπρστυφχψωабвгдеёжзийклмнопрстуфхцчшщъыьэюя',
                -1, PREG_SPLIT_NO_EMPTY);
            $map = array_combine($upper, $lower);
        }
        return $map;
    }

    private static function unicodeUpper(string $letter): string
    {
        if (function_exists('mb_strtoupper')) return mb_strtoupper($letter, 'UTF-8');
        static $map;
        if ($map === null) $map = array_combine(array_values(self::unicodeLowerMap()), array_keys(self::unicodeLowerMap()));
        return $map[$letter] ?? strtoupper($letter);
    }

    public static function normalizeHost(string $host): string
    {
        if (!preg_match('/\A(?:www\.)?([a-z0-9.-]+)(?::([0-9]{1,5}))?\z/iD', $host, $match)
            || (isset($match[2]) && ((int)$match[2] < 1 || (int)$match[2] > 65535))) {
            throw new InvalidArgumentException('INVALID_SLOGAN_HOST');
        }
        return strtolower($match[1]);
    }

    /** Explicit destination host is also used for a multi-country print catalog. */
    public static function forHost(string $rawHost, string $route = ''): array
    {
        $host = self::normalizeHost($rawHost);
        $config = self::config();
        $domain = $config['aliases'][$host] ?? $host;
        $first = strtolower(rawurldecode(explode('/', trim((string)parse_url($route, PHP_URL_PATH), '/'))[0]));
        $austrian = in_array($host, $config['austrian_hosts'], true)
            || (in_array($host, $config['austrian_parent_hosts'], true)
                && in_array($first, $config['austrian_routes'], true));
        $token = $austrian ? $config['austrian'] : ($config['domains'][$domain] ?? null);
        if ($token === null) throw new InvalidArgumentException('UNKNOWN_SLOGAN_HOST');
        $brandDomain = $austrian ? 'fachmeister.eu' : $domain;
        $parts = $config['brands'][$brandDomain] ?? null;
        if ($parts === null) throw new InvalidArgumentException('UNKNOWN_BRAND_HOST');
        $brand = $parts[0] . $parts[1];
        return ['host' => $host, 'language' => $token[0], 'slogan' => $token[1],
            'logoSlogan' => self::logoSlogan($token[1], $token[0]),
            'brand' => $brand, 'brandParts' => [$parts[0], $parts[1]],
            'domainLabel' => $host === 'mojmajstor.eu' ? '.EU' : $parts[2],
            'brandAliases' => $config['brand_aliases'][$brand] ?? [],
            'symbol' => '®', 'version' => $config['version']];
    }

    public static function active(?array $server = null): array
    {
        $server ??= $_SERVER;
        // No language cookie, forwarded host, browser language or Hungarian fallback.
        return self::forHost((string)($server['HTTP_HOST'] ?? ''), (string)($server['REQUEST_URI'] ?? ''));
    }
}

function platform_slogan(): string
{
    return SloganEngine::active()['slogan'];
}
