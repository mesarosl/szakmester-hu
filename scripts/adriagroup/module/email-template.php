<?php
declare(strict_types=1);

function adr_email_template(string $brand, string $subject, string $body, array $settings, ?string $unsubscribe = null): string
{
    $esc = static fn(string $text): string => htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    if (trim($settings['legal_disclaimer'] ?? '') === '') {
        throw new InvalidArgumentException('Küldés előtt írd be és mentsd el a jóváhagyott jogi nyilatkozatot.');
    }
    if (preg_match('/[\\r\\n\\x00]/', $subject) || strlen($subject) > 300 || trim($subject) === '' || strlen($body) > 200000 || trim($body) === '') {
        throw new InvalidArgumentException('Érvénytelen levéltárgy vagy levélszöveg.');
    }
    $brand = strtoupper($brand);
    $actions = [];
    $phone = trim($settings['phone'] ?? '');
    if ($phone !== '') {
        $dial = preg_replace('/[^0-9+]/', '', $phone);
        if (!preg_match('/^\\+?[0-9]{5,20}$/D', $dial)) throw new InvalidArgumentException('Érvénytelen telefonszám.');
        $actions[] = '<a style="color:#ff8a2a" href="tel:' . $esc($dial) . '">HÍVÁS: ' . $esc($phone) . '</a>';
    }
    foreach (['messenger_url' => 'MESSENGER', 'tiktok_url' => 'TIKTOK'] as $key => $label) {
        $url = $settings[$key] ?? '';
        if ($url === '') continue;
        $parsed = parse_url($url);
        $hosts = $key === 'messenger_url' ? ['m.me', 'messenger.com', 'www.messenger.com'] : ['tiktok.com', 'www.tiktok.com'];
        if (($parsed['scheme'] ?? '') !== 'https' || !in_array($parsed['host'] ?? '', $hosts, true) || isset($parsed['user']) || isset($parsed['pass'])) {
            throw new InvalidArgumentException('Nem engedélyezett közösségi hivatkozás.');
        }
        $actions[] = '<a style="color:#ff8a2a" href="' . $esc($url) . '">' . $label . '</a>';
    }
    $unsubscribeHtml = '';
    if ($unsubscribe !== null) {
        if (parse_url($unsubscribe, PHP_URL_SCHEME) !== 'https') throw new InvalidArgumentException('Érvénytelen leiratkozási URL.');
        $unsubscribeHtml = '<p><a style="color:#fff" href="' . $esc($unsubscribe) . '">Leiratkozás a marketingüzenetekről</a></p>';
    }
    return '<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>'
        . '<body style="margin:0;background:#101f42;font-family:Arial,sans-serif;color:#fff">'
        . '<table role="presentation" style="width:100%;max-width:680px;margin:auto;border-collapse:collapse">'
        . '<tr><td style="padding:30px;border-bottom:3px solid #ff8a2a"><strong style="font-size:28px">' . $esc($brand) . '</strong>'
        . '<div style="font-size:12px;color:#ff8a2a;margin-top:8px">ADRIAGROUP</div></td></tr>'
        . '<tr><td style="padding:30px"><h1 style="font-size:23px">' . $esc($subject) . '</h1>'
        . '<div style="line-height:1.7">' . nl2br($esc($body)) . '</div></td></tr>'
        . '<tr><td style="padding:20px 30px;border-top:1px solid #405073">' . implode(' &nbsp; | &nbsp; ', $actions) . $unsubscribeHtml . '</td></tr>'
        . '<tr><td style="padding:24px 30px;color:#ff6b6b;border-top:2px solid #c93131;font-size:12px;line-height:1.6">'
        . '<strong>JOGI NYILATKOZAT ÉS BIZTONSÁGI RIASZTÁS</strong><p style="margin-bottom:0">'
        . nl2br($esc($settings['legal_disclaimer'])) . '</p></td></tr></table></body></html>';
}
