<?php
declare(strict_types=1);
// Review-only configuration. No publication dates, providers, database or jobs are activated.
require_once __DIR__ . '/module/MarketRegistry.php';
$domains = [];
foreach (\InternationalContent\MarketRegistry::HOSTS as $host => $markets) {
    $domainMarkets = [];
    foreach ($markets as $market) {
        $domainMarkets[$market] = [
            // Fill with reviewed, functioning local routes; never invent a signup destination.
            'article_prefix' => null,
            'job_board' => ['url' => null, 'label' => null, 'active' => false],
            'directory' => ['url' => null, 'label' => null, 'active' => false],
        ];
    }
    $domains[$host] = [
        'launch_date' => null,
        'timezone' => \InternationalContent\MarketRegistry::MARKETS[$markets[0]]['timezone'],
        'markets' => $domainMarkets,
    ];
}
return [
    'enabled' => false,
    'domains' => $domains,
    // Each market needs reviewed topics with title, keywords, keyword provenance,
    // verified_sources (official HTTPS URLs), media_query, reviewed=true.
    // No fictional volume numbers or unverified permit rules are seeded.
    'topics' => [],
];
