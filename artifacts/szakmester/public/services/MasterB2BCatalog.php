<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (PHP_SAPI !== 'cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) { http_response_code(404); exit; }
require_once __DIR__ . '/PremiumShopCatalog.php';

final class MasterB2BCatalog
{
    public static function categories(?PDO $pdo = null): array
    {
        $pdo = $pdo ?? PremiumShopCatalog::connection();
        $query = $pdo->prepare('SELECT seed_key,name,ad_type,main_block,sort_order FROM master_b2b_categories WHERE seed_key LIKE ? ORDER BY sort_order');
        $query->execute(['MASTERB2B_%']);
        $rows = $query->fetchAll(PDO::FETCH_ASSOC);
        if (count($rows) !== 60) throw new RuntimeException('A 60 elemes központi B2B-kategóriatár még nem teljes.');
        foreach ($rows as $index => &$row) {
            $type = $index < 15 ? 'team' : ($index < 30 ? 'tools' : ($index < 40 ? 'accommodation' : ($index < 50 ? 'premises' : 'business')));
            if ($row['seed_key'] !== sprintf('MASTERB2B_%03d', $index + 1)
                || (int)$row['sort_order'] !== $index + 1 || $row['ad_type'] !== $type
                || !is_string($row['name']) || $row['name'] === '' || preg_match('/\p{Ll}/u', $row['name']) !== 0
                || !is_string($row['main_block']) || $row['main_block'] === '' || preg_match('/\p{Ll}/u', $row['main_block']) !== 0) {
                throw new RuntimeException('A B2B-kategóriatár ellenőrzése sikertelen.');
            }
            $row['sort_order'] = $index + 1;
        }
        return $rows;
    }

    public static function category(string $key): array
    {
        if (!preg_match('/^MASTERB2B_[0-9]{3}$/D', $key)) throw new InvalidArgumentException('Válasszon érvényes B2B-kategóriát.');
        foreach (self::categories() as $row) if ($row['seed_key'] === $key) return $row;
        throw new InvalidArgumentException('A B2B-kategória nem található.');
    }
}
