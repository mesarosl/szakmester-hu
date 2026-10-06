<?php
declare(strict_types=1);
// CLI only: no unauthenticated web request can plan, generate or publish.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__ . '/bootstrap.php';
try {
    $service = internationalContentService();
    if ($service === null) {
        fwrite(STDOUT, "DISABLED — awaiting owner review; no database/provider/publication calls.\n");
        exit(0);
    }
    if (!in_array($argv[1] ?? '', ['plan', 'tick'], true)) throw new \InvalidArgumentException('USE_PLAN_OR_TICK');
    $result = $argv[1] === 'plan' ? ['planned' => $service->plan(14)] : $service->tick();
    fwrite(STDOUT, json_encode($result, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE) . "\n");
    exit(($result['status'] ?? 'ok') === 'attention_required' ? 2 : 0);
} catch (\Throwable $error) {
    // Exception messages from provider/DB adapters may contain private information.
    fwrite(STDERR, "Content worker failed; inspect private operational logs. No successful run is claimed.\n");
    exit(1);
}
