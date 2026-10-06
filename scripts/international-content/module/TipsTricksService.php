<?php
declare(strict_types=1);
namespace InternationalContent;
require_once __DIR__ . '/PublicationSchedule.php';
require_once __DIR__ . '/QueueRepository.php';
require_once __DIR__ . '/Providers.php';
require_once __DIR__ . '/ArticleComposer.php';

final class TipsTricksService
{
    public function __construct(
        private readonly QueueRepository $queue,
        private readonly ArticleGenerator $generator,
        private readonly MediaProvider $media,
        private readonly array $configuration
    ) {}

    private function enabled(): bool { return ($this->configuration['enabled'] ?? false) === true; }
    private function policy(string $host): array
    {
        $host = MarketRegistry::host($host);
        $policy = $this->configuration['domains'][$host] ?? null;
        if (!is_array($policy) || empty($policy['launch_date']) || empty($policy['timezone'])) {
            throw new \RuntimeException('DOMAIN_LAUNCH_CONFIGURATION_REQUIRED');
        }
        PublicationSchedule::day($policy['launch_date'], new \DateTimeZone($policy['timezone']));
        return $policy;
    }
    public function plan(int $days = 14, ?\DateTimeImmutable $now = null): int
    {
        if (!$this->enabled()) return 0;
        $now ??= new \DateTimeImmutable('now', new \DateTimeZone('UTC'));
        $count = 0;
        foreach ($this->configuration['domains'] as $host => $_) {
            $policy = $this->policy($host);
            $zone = new \DateTimeZone($policy['timezone']);
            $launch = PublicationSchedule::day($policy['launch_date'], $zone);
            $today = PublicationSchedule::day($now->setTimezone($zone)->format('Y-m-d'), $zone);
            $offset = $today < $launch ? 0 : (int)$launch->diff($today)->days;
            foreach (PublicationSchedule::slots($host, $policy, $days, $offset) as $slot) {
                $this->queue->plan($slot);
                $count++;
            }
        }
        return $count;
    }
    private function brief(array $claim): array
    {
        $market = $claim['market'];
        $topics = $this->configuration['topics'][$market] ?? [];
        if (!$topics) throw new \RuntimeException('REVIEWED_LOCAL_TOPIC_DICTIONARY_REQUIRED');
        $ordinal = (int)PublicationSchedule::day($this->policy($claim['domain'])['launch_date'], new \DateTimeZone('UTC'))
            ->diff(PublicationSchedule::day($claim['local_day'], new \DateTimeZone('UTC')))->days;
        $index = $ordinal < 3 ? $ordinal * 3 + (int)$claim['slot'] : 9 + $ordinal - 3;
        $topic = $topics[$index % count($topics)];
        if (($topic['reviewed'] ?? false) !== true || count($topic['keywords'] ?? []) < 2
            || empty($topic['verified_sources']) || empty($topic['media_query'])) {
            throw new \RuntimeException('TOPIC_NOT_REVIEWED');
        }
        return array_merge($topic, MarketRegistry::MARKETS[$market], [
            'domain' => $claim['domain'], 'market' => $market, 'slot_id' => $claim['id'],
            'editorial_angle' => 'Practical local advice, native terminology, material choices, safety and common mistakes.',
            'instructions' => 'Write an original native-language article of at least 600 words and 3 sections. '
                . 'Do not translate another country article. Avoid keyword stuffing. Do not invent search volumes, '
                . 'laws, permit rules, statistics or sources. Use only the supplied verified sources. '
                . 'Return structured text, never HTML. Adapt examples to this country and this topic.',
        ]);
    }
    /** Providers are called only by an explicitly enabled worker; never by a public request. */
    public function tick(?\DateTimeImmutable $now = null, int $generationBudget = 12): array
    {
        if (!$this->enabled()) return ['status' => 'disabled', 'generated' => 0, 'published' => 0, 'errors' => []];
        if ($generationBudget < 0 || $generationBudget > 100) throw new \InvalidArgumentException('INVALID_BATCH_SIZE');
        $now ??= new \DateTimeImmutable('now', new \DateTimeZone('UTC'));
        $utc = $now->setTimezone(new \DateTimeZone('UTC'))->format('Y-m-d H:i:s');
        $report = ['status' => 'ok', 'generated' => 0, 'published' => 0, 'errors' => []];
        foreach ($this->configuration['domains'] as $host => $_) {
            $policy = $this->policy($host);
            $today = $now->setTimezone(new \DateTimeZone($policy['timezone']))->format('Y-m-d');
            $this->queue->expire($host, $today);
            // Budget is per host so a busy/failed tenant cannot starve other countries.
            for ($i = 0; $i < $generationBudget; $i++) {
                $claim = $this->queue->claim($host, $utc);
                if ($claim === null) break;
                try {
                    $brief = $this->brief($claim);
                    $links = $policy['markets'][$claim['market']] ?? [];
                    // Fail before spending provider credits on a paused or unconfigured destination.
                    foreach (['job_board', 'directory'] as $key) {
                        if (($links[$key]['active'] ?? false) !== true) throw new \InvalidArgumentException('DESTINATION_NOT_ACTIVE');
                        ArticleComposer::url((string)($links[$key]['url'] ?? ''), $host);
                        if (empty($links[$key]['label'])) throw new \InvalidArgumentException('INVALID_TEXT');
                    }
                    $prefix = ArticleComposer::url((string)($links['article_prefix'] ?? ''), $host);
                    if (!str_ends_with($prefix, '/') || str_contains($prefix, '?') || str_contains($prefix, '#')) {
                        throw new \InvalidArgumentException('INVALID_ARTICLE_PREFIX');
                    }
                    $composed = (new ArticleComposer())->compose($this->generator->generate($brief),
                        $this->media->images($brief), $brief, $links);
                    $this->queue->ready($claim, $composed);
                    $report['generated']++;
                } catch (\Throwable $error) {
                    // Do not log prompts, provider credentials, response bodies or private data.
                    $safeCodes = ['INVALID_TEXT', 'TEXT_LENGTH', 'INVALID_HTTPS_URL', 'WRONG_LANGUAGE',
                        'INVALID_SLUG', 'ARTICLE_DEPTH', 'ARTICLE_TOO_SHORT', 'KEYWORD_DICTIONARY_REQUIRED',
                        'LOCAL_KEYWORDS_MISSING', 'ONE_OR_TWO_IMAGES_REQUIRED', 'LOCAL_SOURCES_REQUIRED',
                        'UNVERIFIED_LOCAL_SOURCE', 'DESTINATION_NOT_ACTIVE', 'INVALID_ARTICLE_PREFIX',
                        'REVIEWED_LOCAL_TOPIC_DICTIONARY_REQUIRED', 'TOPIC_NOT_REVIEWED', 'GENERATION_LEASE_LOST'];
                    $reason = $error instanceof \PDOException ? 'DATABASE_OR_DUPLICATE_CONTENT'
                        : (in_array($error->getMessage(), $safeCodes, true) ? $error->getMessage() : 'PROVIDER_FAILED');
                    $this->queue->failed($claim, $reason, $utc);
                    $report['errors'][] = ['slot' => $claim['id'], 'reason' => $reason];
                }
            }
            $report['published'] += $this->queue->publish($host, $today, $utc,
                PublicationSchedule::quota($policy['launch_date'], $today, $policy['timezone']));
        }
        if ($report['errors']) $report['status'] = 'attention_required';
        return $report;
    }
    public function feed(string $host, string $market): array
    {
        $host = MarketRegistry::host($host);
        if (!$this->enabled()) return [];
        if (!in_array($market, MarketRegistry::HOSTS[$host], true)) throw new \InvalidArgumentException('HOST_MARKET_MISMATCH');
        return array_map(static function (array $row): array {
            $content = json_decode($row['content_json'], true, 32, JSON_THROW_ON_ERROR);
            unset($content['fingerprint']);
            return array_merge($content, [
                'id' => 'seo-' . $row['id'], 'market' => $row['market'],
                'published' => true, 'publishedAt' => str_replace(' ', 'T', $row['published_at']) . 'Z',
            ]);
        }, $this->queue->published($host, $market));
    }
    /** Existing admin-owned articles stay intact; this does not write their JSON. */
    public function mergeFeed(array $existingPublicArticles, string $host, string $market): array
    {
        $ids = array_column($existingPublicArticles, 'id');
        foreach ($this->feed($host, $market) as $article) {
            if (in_array($article['id'], $ids, true)) throw new \RuntimeException('EXISTING_ARTICLE_ID_CONFLICT');
            $existingPublicArticles[] = $article;
            $ids[] = $article['id'];
        }
        return $existingPublicArticles;
    }
    /** A dynamic endpoint reads the committed publication state immediately: no stale XML file. */
    public function sitemap(string $host, array $existingUrls): string
    {
        $host = MarketRegistry::host($host);
        if (!$existingUrls) throw new \InvalidArgumentException('EXISTING_SITEMAP_URLS_REQUIRED');
        $entries = [];
        foreach ($existingUrls as $url) $entries[ArticleComposer::url($url, $host)] = null;
        if ($this->enabled()) {
            foreach ($this->queue->published($host) as $row) $entries[ArticleComposer::url($row['canonical_url'], $host)] = $row['published_at'];
        }
        $xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach ($entries as $url => $lastmod) {
            $xml .= '<url><loc>' . htmlspecialchars($url, ENT_XML1 | ENT_QUOTES, 'UTF-8') . '</loc>';
            if ($lastmod !== null) $xml .= '<lastmod>' . str_replace(' ', 'T', $lastmod) . 'Z</lastmod>';
            $xml .= '</url>';
        }
        return $xml . '</urlset>';
    }
}
