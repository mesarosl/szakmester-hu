<?php

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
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
            if (articleSafeImageUrl($src) === null) return '';
            return '<img src="' . htmlspecialchars($src, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')
                . '" alt="' . htmlspecialchars($node->getAttribute('alt'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '">';
        }
        $children = '';
        foreach ($node->childNodes as $child) $children .= $render($child);
        if ($tag === 'br') return '<br>';
        if ($tag === 'a') {
            $href = articleSafeLinkUrl($node->getAttribute('href'));
            return $href === null ? $children : '<a href="' . htmlspecialchars($href, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')
                . '" rel="noopener noreferrer" target="_blank">' . $children . '</a>';
        }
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
    if (articleSafeImageUrl($image) === null) $image = '';
    $youtubeId = articleYouTubeId((string)($article['youtube'] ?? ''));
    $contentHtml = safeArticleHtml((string)$article['content']);
    $videoHtml = '';
    if ($youtubeId !== null) {
        $videoHtml = '<div class="article-design__video" style="margin-top:2rem"><iframe loading="lazy"'
            . ' src="https://www.youtube-nocookie.com/embed/' . $youtubeId . '"'
            . ' title="YouTube-videó: ' . htmlspecialchars((string)$article['title'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '"'
            . ' style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px"'
            . ' allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"'
            . ' referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>';
    }
    $kind = ($article['kind'] ?? 'Tipp') === 'Trükk' ? 'Trükk' : 'Tipp';
    $design = (string)($article['design'] ?? '');
    if (in_array($design, ['editorial', 'guide', 'visual', 'workshop', 'minimal'], true)) {
        $escape = static fn($value): string => htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        // Plain-text drafts need paragraphs just as the admin preview does.
        if (!preg_match('/<\s*[a-z][^>]*>/iu', (string)$article['content'])) {
            $paragraphs = preg_split('/\R\s*\R/u', trim((string)$article['content'])) ?: [];
            $contentHtml = implode('', array_map(static fn($paragraph): string =>
                '<p>' . nl2br($escape($paragraph)) . '</p>', array_filter($paragraphs, 'strlen')));
        }
        $subtitle = trim((string)($article['subtitle'] ?? ''));
        $lead = trim((string)($article['excerpt'] ?? ''));
        $sectionsHtml = '';
        foreach (array_slice(is_array($article['sections'] ?? null) ? $article['sections'] : [], 0, 6) as $section) {
            if (!is_array($section)) continue;
            $heading = trim((string)($section['heading'] ?? ''));
            $body = trim((string)($section['body'] ?? ''));
            if ($heading === '' && $body === '') continue;
            $sectionsHtml .= '<section class="article-design__section">';
            if ($heading !== '') $sectionsHtml .= '<h3 class="article-design__section-title">' . $escape($heading) . '</h3>';
            if ($body !== '') $sectionsHtml .= '<p class="article-design__section-text">' . nl2br($escape($body)) . '</p>';
            $link = articleSafeLinkUrl((string)($section['linkUrl'] ?? ''));
            $label = trim((string)($section['linkLabel'] ?? ''));
            if ($link !== null && $label !== '') {
                $sectionsHtml .= '<a class="article-design__section-link" href="' . $escape($link)
                    . '" rel="noopener noreferrer" target="_blank">' . $escape($label) . '</a>';
            }
            $sectionsHtml .= '</section>';
        }
        $galleryHtml = '';
        foreach (array_slice(is_array($article['gallery'] ?? null) ? $article['gallery'] : [], 0, 6) as $galleryImage) {
            $safeImage = articleSafeImageUrl((string)$galleryImage);
            if ($safeImage !== null) $galleryHtml .= '<img src="' . $escape($safeImage)
                . '" alt="' . $escape((string)$article['title']) . '" loading="lazy">';
        }
        $contentHtml = '<div class="article-design article-design--' . $design . '">'
            . '<header class="article-design__hero">'
            . ($image !== '' ? '<img class="article-design__hero-image" src="' . $escape($image) . '" alt="" loading="lazy">' : '')
            . '<div class="article-design__hero-copy"><p class="article-design__category">' . $escape($kind . ' · ' . ($article['category'] ?? '')) . '</p>'
            . '<h2 class="article-design__title">' . $escape($article['title']) . '</h2>'
            . ($subtitle !== '' ? '<p class="article-design__subtitle">' . $escape($subtitle) . '</p>' : '')
            . '<p class="article-design__meta">' . max(1, (int)($article['readMins'] ?? 3)) . ' perc olvasás</p>'
            . '</div></header>'
            . ($lead !== '' ? '<p class="article-design__lead">' . $escape($lead) . '</p>' : '')
            . '<div class="article-design__body">' . $contentHtml . '</div>'
            . ($sectionsHtml !== '' ? '<div class="article-design__sections">' . $sectionsHtml . '</div>' : '')
            . ($galleryHtml !== '' ? '<div class="article-design__gallery">' . $galleryHtml . '</div>' : '')
            . $videoHtml . '</div>';
    } else {
        // Articles created before the design picker keep their original presentation.
        $contentHtml .= $videoHtml;
    }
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