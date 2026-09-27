<?php
require_once __DIR__ . '/article-media.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Az admin által kezelt fájl az éles tartalom forrása. Vázlatot soha ne adjunk ki.
$file = __DIR__ . '/../admin-data/articles.json';
if (!is_file($file)) {
    echo '[]';
    exit;
}
$raw = @file_get_contents($file);
$articles = $raw === false ? null : json_decode($raw, true);
if (!is_array($articles) || !array_is_list($articles)) {
    http_response_code(503);
    echo json_encode(['error' => 'A cikkek jelenleg nem érhetők el.'], JSON_UNESCAPED_UNICODE);
    exit;
}

function safeArticleHtml(string $html): string {
    if (!class_exists(DOMDocument::class)) {
        $text = preg_replace('/<\s*(?:br|\/p|\/h[1-6]|\/li|\/div)\b[^>]*>/iu', "\n", $html);
        return nl2br(htmlspecialchars(html_entity_decode(strip_tags($text ?? $html), ENT_QUOTES | ENT_HTML5, 'UTF-8'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'));
    }
    $doc = new DOMDocument();
    $previous = libxml_use_internal_errors(true);
    $loaded = $doc->loadHTML('<?xml encoding="UTF-8"?><div>' . $html . '</div>', LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
    libxml_clear_errors();
    libxml_use_internal_errors($previous);
    if (!$loaded) return '';
    $wrapper = $doc->getElementsByTagName('div')->item(0);
    if (!$wrapper) return '';
    $render = function (DOMNode $node) use (&$render): string {
        if ($node instanceof DOMText) return htmlspecialchars($node->nodeValue ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        if (!$node instanceof DOMElement) return '';
        $tag = strtolower($node->tagName);
        if (in_array($tag, ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'form'], true)) return '';
        if ($tag === 'img') {
            $src = $node->getAttribute('src');
            if (!filter_var($src, FILTER_VALIDATE_URL) || parse_url($src, PHP_URL_SCHEME) !== 'https') return '';
            return '<img src="' . htmlspecialchars($src, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')
                . '" alt="' . htmlspecialchars($node->getAttribute('alt'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '">';
        }
        $children = '';
        foreach ($node->childNodes as $child) $children .= $render($child);
        if ($tag === 'br') return '<br>';
        if (in_array($tag, ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'em', 'blockquote', 'figure', 'figcaption'], true)) {
            return '<' . $tag . '>' . $children . '</' . $tag . '>';
        }
        return $children;
    };
    $result = '';
    foreach ($wrapper->childNodes as $child) $result .= $render($child);
    return $result;
}

$visible = [];
foreach ($articles as $article) {
    if (!is_array($article) || empty($article['published'])
        || !isset($article['id'], $article['title'], $article['content'])) continue;
    $image = (string)($article['image'] ?? '');
    if (!filter_var($image, FILTER_VALIDATE_URL) || parse_url($image, PHP_URL_SCHEME) !== 'https') $image = '';
    $youtubeId = articleYouTubeId((string)($article['youtube'] ?? ''));
    $contentHtml = safeArticleHtml((string)$article['content']);
    if ($youtubeId !== null) {
        $contentHtml .= '<div style="margin-top:2rem"><iframe loading="lazy"'
            . ' src="https://www.youtube-nocookie.com/embed/' . $youtubeId . '"'
            . ' title="YouTube-videó: ' . htmlspecialchars((string)$article['title'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '"'
            . ' style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px"'
            . ' allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"'
            . ' referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>';
    }
    $kind = ($article['kind'] ?? 'Tipp') === 'Trükk' ? 'Trükk' : 'Tipp';
    $visible[] = [
        'id' => (int)$article['id'],
        'title' => (string)$article['title'],
        'category' => $kind . ' · ' . (string)($article['category'] ?? ''),
        'excerpt' => (string)($article['excerpt'] ?? ''),
        'contentHtml' => $contentHtml,
        'image' => $image,
        'readMins' => max(1, (int)($article['readMins'] ?? 3)),
        'createdAt' => (string)($article['createdAt'] ?? ''),
    ];
}
usort($visible, static fn($a, $b) => strcmp($b['createdAt'], $a['createdAt']));
echo json_encode($visible, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);