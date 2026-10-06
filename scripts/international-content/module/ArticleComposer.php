<?php
declare(strict_types=1);
namespace InternationalContent;
require_once __DIR__ . '/MarketRegistry.php';

/** Structured text only: never execute or trust model-supplied HTML. */
final class ArticleComposer
{
    private static function text(mixed $value, int $minimum = 1, int $maximum = 20000): string
    {
        if (!is_string($value) || !preg_match('//u', $value)) throw new \InvalidArgumentException('INVALID_TEXT');
        $text = trim($value);
        $length = preg_match_all('/./us', $text);
        if ($length < $minimum || $length > $maximum) throw new \InvalidArgumentException('TEXT_LENGTH');
        return $text;
    }
    public static function url(string $url, ?string $sameHost = null): string
    {
        $parts = parse_url($url);
        if (!is_array($parts) || ($parts['scheme'] ?? '') !== 'https'
            || empty($parts['host']) || isset($parts['user']) || isset($parts['pass'])
            || isset($parts['port']) || preg_match('/[\x00-\x20<>"\x7f]/', $url)
            || ($sameHost !== null && strtolower($parts['host']) !== $sameHost)) {
            throw new \InvalidArgumentException('INVALID_HTTPS_URL');
        }
        return $url;
    }
    private static function escape(string $text): string
    {
        return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    public function compose(array $article, array $images, array $brief, array $links): array
    {
        if (($article['language'] ?? '') !== $brief['language']) throw new \InvalidArgumentException('WRONG_LANGUAGE');
        $title = self::text($article['title'] ?? null, 15, 100);
        $description = self::text($article['description'] ?? null, 60, 200);
        $slug = self::text($article['slug'] ?? null, 5, 180);
        if (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $slug)) throw new \InvalidArgumentException('INVALID_SLUG');
        $intro = self::text($article['intro'] ?? null, 80);
        $sections = $article['sections'] ?? null;
        if (!is_array($sections) || count($sections) < 3 || count($sections) > 12) throw new \InvalidArgumentException('ARTICLE_DEPTH');
        $plain = $title . ' ' . $intro;
        $html = '<p>' . self::escape($intro) . '</p>';
        foreach ($sections as $section) {
            $heading = self::text($section['heading'] ?? null, 5, 160);
            $text = self::text($section['text'] ?? null, 120);
            $plain .= ' ' . $heading . ' ' . $text;
            $html .= '<section><h2>' . self::escape($heading) . '</h2><p>'
                . nl2br(self::escape($text)) . '</p></section>';
        }
        if (preg_match_all('/[\p{L}\p{N}]+/u', $plain) < 600) throw new \InvalidArgumentException('ARTICLE_TOO_SHORT');
        $keywords = $brief['keywords'] ?? [];
        if (count($keywords) < 2) throw new \InvalidArgumentException('KEYWORD_DICTIONARY_REQUIRED');
        $hits = 0;
        foreach ($keywords as $keyword) {
            if (preg_match('/' . preg_quote(self::text($keyword, 3, 150), '/') . '/iu', $plain)) $hits++;
        }
        if ($hits < 2) throw new \InvalidArgumentException('LOCAL_KEYWORDS_MISSING');
        if (count($images) < 1 || count($images) > 2) throw new \InvalidArgumentException('ONE_OR_TWO_IMAGES_REQUIRED');
        foreach ($images as &$image) {
            $image = [
                'url' => self::url(self::text($image['url'] ?? null)),
                'alt' => self::text($image['alt'] ?? null, 15, 180),
                'credit' => self::text($image['credit'] ?? null, 2, 180),
                'license' => self::text($image['license'] ?? null, 2, 180),
                'source_url' => self::url(self::text($image['source_url'] ?? null)),
            ];
            $html .= '<figure><img loading="lazy" decoding="async" src="' . self::escape($image['url'])
                . '" alt="' . self::escape($image['alt']) . '"><figcaption><a rel="noopener noreferrer" href="'
                . self::escape($image['source_url']) . '">' . self::escape($image['credit']) . '</a></figcaption></figure>';
        }
        unset($image);
        $sources = $article['sources'] ?? [];
        if (!is_array($sources) || count($sources) < 1 || count($sources) > 8) throw new \InvalidArgumentException('LOCAL_SOURCES_REQUIRED');
        $html .= '<ul>';
        $verified = $brief['verified_sources'] ?? [];
        foreach ($sources as $source) {
            $url = self::url(self::text($source['url'] ?? null));
            if (!in_array($url, $verified, true)) throw new \InvalidArgumentException('UNVERIFIED_LOCAL_SOURCE');
            $html .= '<li><a rel="noopener noreferrer" href="' . self::escape($url) . '">'
                . self::escape(self::text($source['label'] ?? null, 3, 180)) . '</a></li>';
        }
        $html .= '</ul><nav>';
        foreach (['job_board', 'directory'] as $key) {
            $link = $links[$key] ?? [];
            if (($link['active'] ?? false) !== true) throw new \InvalidArgumentException('DESTINATION_NOT_ACTIVE');
            $url = self::url(self::text($link['url'] ?? null), $brief['domain']);
            $html .= '<a href="' . self::escape($url) . '">' . self::escape(self::text($link['label'] ?? null)) . '</a> ';
        }
        $prefix = self::url(self::text($links['article_prefix'] ?? null), $brief['domain']);
        if (!str_ends_with($prefix, '/') || str_contains($prefix, '?') || str_contains($prefix, '#')) {
            throw new \InvalidArgumentException('INVALID_ARTICLE_PREFIX');
        }
        return [
            'title' => $title, 'slug' => $slug, 'description' => $description,
            'language' => $brief['language'], 'content' => $html . '</nav>',
            'image' => $images[0]['url'], 'images' => $images,
            'url' => $prefix . $slug,
            // Formatting changes cannot bypass duplicate-content detection.
            'fingerprint' => hash('sha256', preg_replace('/\s+/u', ' ', trim($plain))),
        ];
    }
}
