<?php
declare(strict_types=1);
namespace InternationalContent;

/** Hosts are explicit tenants, never a shared application router. */
final class MarketRegistry
{
    public const MARKETS = [
        'hu' => ['language' => 'hu', 'country' => 'Hungary', 'timezone' => 'Europe/Budapest', 'cities' => ['Budapest', 'Debrecen']],
        'at' => ['language' => 'de-AT', 'country' => 'Austria', 'timezone' => 'Europe/Vienna', 'cities' => ['Wien', 'Graz']],
        'de' => ['language' => 'de-DE', 'country' => 'Germany', 'timezone' => 'Europe/Berlin', 'cities' => ['Berlin', 'München']],
        'nl' => ['language' => 'nl-NL', 'country' => 'Netherlands', 'timezone' => 'Europe/Amsterdam', 'cities' => ['Amsterdam', 'Utrecht']],
        'si' => ['language' => 'sl-SI', 'country' => 'Slovenia', 'timezone' => 'Europe/Ljubljana', 'cities' => ['Ljubljana', 'Maribor']],
        'hr' => ['language' => 'hr-HR', 'country' => 'Croatia', 'timezone' => 'Europe/Zagreb', 'cities' => ['Zagreb', 'Split']],
        'rs' => ['language' => 'sr-Latn-RS', 'country' => 'Serbia', 'timezone' => 'Europe/Belgrade', 'cities' => ['Beograd', 'Novi Sad']],
        'ba' => ['language' => 'bs-BA', 'country' => 'Bosnia and Herzegovina', 'timezone' => 'Europe/Sarajevo', 'cities' => ['Sarajevo', 'Mostar']],
        'me' => ['language' => 'cnr-ME', 'country' => 'Montenegro', 'timezone' => 'Europe/Podgorica', 'cities' => ['Podgorica', 'Nikšić']],
        'mk' => ['language' => 'mk-MK', 'country' => 'North Macedonia', 'timezone' => 'Europe/Skopje', 'cities' => ['Скопје', 'Битола']],
    ];
    public const HOSTS = [
        'szakmester.hu' => ['hu'], 'fachmeister.eu' => ['at', 'de'],
        'werkbijons.eu' => ['nl'], 'mojmajstor.eu' => ['si', 'hr', 'rs', 'ba', 'me', 'mk'],
        // Requested aliases: no DNS, hosting or publication is activated here.
        'svjezeee.com' => ['hr'], 'sveze.rs' => ['rs'],
    ];
    private const ROUTE_MARKETS = [
        'at' => 'at', 'de' => 'de', 'hrvatska' => 'hr', 'srbija' => 'rs',
        'slovenija' => 'si', 'bosna' => 'ba', 'crna-gora' => 'me', 'makedonija' => 'mk',
    ];

    public static function host(string $raw): string
    {
        $host = strtolower($raw);
        if (!preg_match('/^(?:www\.)?([a-z0-9.-]+)(?::(?:80|443))?$/D', $host, $match)
            || !isset(self::HOSTS[$match[1]])) {
            throw new \InvalidArgumentException('UNKNOWN_HOST');
        }
        return $match[1];
    }

    public static function resolve(array $server): array
    {
        $host = self::host((string)($server['HTTP_HOST'] ?? ''));
        $choices = self::HOSTS[$host];
        if (count($choices) === 1) return ['host' => $host, 'market' => $choices[0]];
        $path = parse_url((string)($server['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
        $first = is_string($path) ? explode('/', trim($path, '/'))[0] : '';
        $market = self::ROUTE_MARKETS[$first] ?? null;
        // Hash routes are not sent to PHP: the existing router must pass a market
        // to its feed adapter, rather than guessing a language from the host.
        if (!in_array($market, $choices, true)) throw new \InvalidArgumentException('COUNTRY_ROUTE_REQUIRED');
        return ['host' => $host, 'market' => $market];
    }
}
