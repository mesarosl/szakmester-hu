<?php
declare(strict_types=1);
// Prepared for owner review. CLI-only, in-memory SQLite, no AI/media/network/live writes.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__ . '/module/TipsTricksService.php';
use InternationalContent\{MarketRegistry, PublicationSchedule, QueueRepository, TipsTricksService,
    CallbackArticleGenerator, CallbackMediaProvider, ArticleComposer};

function check(bool $condition, string $message): void
{
    if (!$condition) throw new RuntimeException($message);
}
function rejected(Closure $operation): void
{
    try { $operation(); } catch (InvalidArgumentException | RuntimeException $error) { return; }
    throw new RuntimeException('Expected explicit rejection');
}

$policy = ['launch_date' => '2026-10-24', 'timezone' => 'Europe/Budapest'];
$slots = PublicationSchedule::slots('szakmester.hu', $policy, 4);
check(count($slots) === 10, '3+3+3+1 planned slots');
foreach (['2026-10-24' => 3, '2026-10-25' => 3, '2026-10-26' => 3, '2026-10-27' => 1] as $day => $count) {
    check(count(array_filter($slots, fn($slot) => $slot['local_day'] === $day)) === $count, 'daily schedule');
}
check($slots[0]['publish_at'] === '2026-10-24 07:00:00', 'summer UTC conversion');
check($slots[3]['publish_at'] === '2026-10-25 08:00:00', 'DST calendar conversion');
check(count(PublicationSchedule::slots('szakmester.hu', $policy, 14, 40)) === 14, 'rolling horizon after initial 14 days');
check(PublicationSchedule::quota('2026-10-24', '2026-10-23', 'Europe/Budapest') === 0, 'before launch');
check(MarketRegistry::resolve(['HTTP_HOST' => 'www.mojmajstor.eu', 'REQUEST_URI' => '/srbija/saveti'])['market'] === 'rs', 'Balkan country route');
rejected(fn() => MarketRegistry::resolve(['HTTP_HOST' => 'mojmajstor.eu', 'REQUEST_URI' => '/']));
rejected(fn() => MarketRegistry::host('attacker.example'));
check(ArticleComposer::url('https://www.szakmester.hu/test', 'szakmester.hu') !== '', 'www/apex same tenant');

$db = new PDO('sqlite::memory:');
$db->exec("CREATE TABLE seo_articles_queue (
    id TEXT PRIMARY KEY, domain TEXT, market TEXT, local_day TEXT, slot INTEGER, publish_at TEXT,
    status TEXT, attempts INTEGER, lease_token TEXT, lease_until TEXT, content_json TEXT,
    fingerprint TEXT UNIQUE, canonical_url TEXT UNIQUE, published_at TEXT, last_error TEXT,
    retry_after TEXT, UNIQUE(domain,local_day,slot));
    CREATE TABLE seo_publication_days (id TEXT PRIMARY KEY,domain TEXT,local_day TEXT,published_count INTEGER,
    UNIQUE(domain,local_day));");
$queue = new QueueRepository($db);
foreach ($slots as $slot) { $queue->plan($slot); $queue->plan($slot); }
check((int)$db->query('SELECT count(*) FROM seo_articles_queue')->fetchColumn() === 10, 'idempotent planning');
$conflict = $slots[0]; $conflict['publish_at'] = '2026-10-24 08:00:00';
rejected(fn() => $queue->plan($conflict));
$noGeneration = new CallbackArticleGenerator(fn() => throw new RuntimeException('Disabled generator was called'));
$noMedia = new CallbackMediaProvider(fn() => throw new RuntimeException('Disabled media was called'));
$disabled = new TipsTricksService($queue, $noGeneration, $noMedia, ['enabled' => false]);
check($disabled->tick()['status'] === 'disabled', 'kill switch');
check($disabled->plan() === 0, 'disabled planning has no writes');
check($disabled->feed('szakmester.hu', 'hu') === [], 'disabled feed');

// Repository fixture only: no artificial data is ever put in a real database.
for ($i = 0; $i < 3; $i++) {
    $claim = $queue->claim('szakmester.hu', '2026-10-24 06:00:00');
    check($claim !== null, 'claim exists');
    check($queue->claim('svjezeee.com', '2026-10-24 06:00:00') === null, 'tenant separation');
    $queue->ready($claim, [
        'fingerprint' => hash('sha256', 'fixture-' . $i),
        'url' => 'https://szakmester.hu/tippek/fixture-' . $i,
        'title' => 'Isolated repository fixture', 'content' => '<p>Not a real article</p>',
    ]);
}
check($queue->publish('szakmester.hu', '2026-10-24', '2026-10-24 06:59:59', 3) === 0, 'never early');
check($queue->publish('szakmester.hu', '2026-10-24', '2026-10-24 18:00:00', 3) === 3, 'three due');
check($queue->publish('szakmester.hu', '2026-10-24', '2026-10-24 18:00:00', 3) === 0, 'idempotent publication');
check((int)$db->query('SELECT published_count FROM seo_publication_days')->fetchColumn() === 3, 'atomic quota');

$claim = $queue->claim('szakmester.hu', '2026-10-25 06:00:00');
$queue->failed($claim, 'PROVIDER_FAILED', '2026-10-25 06:00:00');
$retryAt = $db->query("SELECT retry_after FROM seo_articles_queue WHERE status='failed'")->fetchColumn();
check($retryAt === '2026-10-25 06:05:00', 'retry backoff');
$queue->expire('szakmester.hu', '2026-10-26');
check((int)$db->query("SELECT count(*) FROM seo_articles_queue WHERE local_day<'2026-10-26' AND status NOT IN ('published','expired')")->fetchColumn() === 0, 'no cross-day catchup');

$active = new TipsTricksService($queue, $noGeneration, $noMedia, ['enabled' => true]);
$xml = $active->sitemap('szakmester.hu', ['https://www.szakmester.hu/original']);
check(str_contains($xml, '/original') && str_contains($xml, 'fixture-0'), 'original and new sitemap URLs');
check(count($active->mergeFeed([['id' => 'owner-article']], 'szakmester.hu', 'hu')) === 4, 'admin data preserved');
$composer = new ArticleComposer();
rejected(fn() => $composer->compose([], [], ['language' => 'hu'], []));
rejected(fn() => ArticleComposer::url('javascript:alert(1)'));
echo "PASS: schedule, DST, rolling horizon, tenants, kill switch, idempotency, quota, retry, expiry and sitemap merge.\n";
