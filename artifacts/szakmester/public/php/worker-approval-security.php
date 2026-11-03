<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function workerApprovalCsrfToken(string $authCookie, int $workerId): string {
    return hash_hmac('sha256', 'szakmester-worker-approval:' . $workerId, $authCookie);
}

function workerApprovalRequestAllowed(
    string $method,
    int $workerId,
    string $providedToken,
    string $authCookie,
    bool $canApprove
): bool {
    if ($method !== 'POST' || $workerId < 1 || $authCookie === '' || !$canApprove) return false;
    return hash_equals(workerApprovalCsrfToken($authCookie, $workerId), $providedToken);
}

function workerApprovalRecordIsPending(array $worker): bool {
    return ($worker['status'] ?? null) === 'pending';
}