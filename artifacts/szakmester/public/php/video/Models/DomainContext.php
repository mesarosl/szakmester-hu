<?php
declare(strict_types=1);
namespace Szakmester\Video;

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once dirname(__DIR__) . '/languages.php';

final class DomainContext
{
    public readonly string $domain;
    public readonly string $brand;
    public readonly string $language;
    public readonly ?string $country;
    public readonly array $countries;

    public function __construct(string $httpHost, ?string $country = null)
    {
        $host = strtolower(trim($httpHost));
        if (!preg_match('/^(?:www\.)?([a-z0-9.-]+)(?::(?:80|443))?$/D', $host, $match)) {
            throw new \InvalidArgumentException('UNKNOWN_VIDEO_DOMAIN');
        }
        $host = $match[1];
        if (!isset(MARKETS[$host])) throw new \InvalidArgumentException('UNKNOWN_VIDEO_DOMAIN');
        $market = MARKETS[$host];
        $country = $country === 'SRB' ? 'RS' : $country;
        if ($country !== null && !in_array($country, $market['countries'], true)) {
            throw new \InvalidArgumentException('COUNTRY_DOMAIN_MISMATCH');
        }
        $this->domain = $host;
        $this->brand = $market['brand'];
        $this->countries = $market['countries'];
        $this->country = $country ?? (count($this->countries) === 1 ? $this->countries[0] : null);
        $this->language = $this->country ? COUNTRY_LANGUAGES[$this->country] : $market['language'];
    }

    public static function request(?string $country = null): self
    {
        return new self((string)($_SERVER['HTTP_HOST'] ?? ''), $country);
    }

    /** National listings prepared in a Hungarian account retain their destination brand. */
    public static function destination(string $country): self
    {
        $country = $country === 'SRB' ? 'RS' : $country;
        foreach (MARKETS as $host => $market) {
            if (in_array($country, $market['countries'], true)) return new self($host, $country);
        }
        throw new \InvalidArgumentException('UNKNOWN_VIDEO_COUNTRY');
    }

    public function labels(): array
    {
        return array_combine(LABEL_KEYS, TRANSLATIONS[$this->language]);
    }

    public function styles(): array
    {
        $rows = [];
        foreach (MUSIC_STYLES as $index => $id) {
            $title = STYLE_TITLES[$this->language][$index];
            $rows[] = ['id'=>$id, 'title'=>$title,
                'description'=>$id === 'traditional' && $this->country ? TRADITIONAL[$this->country] : STYLE_DESCRIPTIONS[$this->language][$index]];
        }
        return $rows;
    }

    public function musicKey(string $style): string
    {
        if (!in_array($style, MUSIC_STYLES, true)) throw new \InvalidArgumentException('INVALID_MUSIC_STYLE');
        if ($style === 'traditional' && $this->country === null) throw new \InvalidArgumentException('COUNTRY_REQUIRED');
        return $style === 'traditional' ? 'traditional_' . $this->country : $style;
    }
}