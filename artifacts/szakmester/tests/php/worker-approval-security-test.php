<?php
declare(strict_types=1);

require __DIR__ . '/../../public/php/worker-approval-security.php';

function checkApproval(bool $condition, string $message): void {
    if (!$condition) {
        fwrite(STDERR, "FAIL: {$message}\n");
        exit(1);
    }
}

$cookie = 'authenticated-moderator-session-cookie';
$workerId = 42;
$token = workerApprovalCsrfToken($cookie, $workerId);

checkApproval(
    !workerApprovalRequestAllowed('GET', $workerId, $token, $cookie, true),
    'GET approval is rejected even when a token is supplied.'
);
checkApproval(
    workerApprovalRequestAllowed('POST', $workerId, $token, $cookie, true),
    'An authenticated moderator POST with its worker-bound token is accepted.'
);
checkApproval(
    !workerApprovalRequestAllowed('POST', $workerId, 'invalid', $cookie, true),
    'A missing or invalid CSRF token is rejected.'
);
checkApproval(
    !workerApprovalRequestAllowed('POST', $workerId, $token, 'different-moderator-session', true),
    'A token from a different moderator session is rejected.'
);
checkApproval(
    !workerApprovalRequestAllowed('POST', $workerId, $token, $cookie, false),
    'A user without approval permission is rejected.'
);
checkApproval(
    !workerApprovalRequestAllowed('POST', 0, $token, $cookie, true),
    'An invalid worker ID is rejected.'
);
checkApproval(workerApprovalRecordIsPending(['status' => 'pending']), 'Pending records may be approved.');
checkApproval(!workerApprovalRecordIsPending(['status' => 'approved']), 'Already-approved records cannot be approved twice.');
checkApproval(!workerApprovalRecordIsPending(['status' => 'rejected']), 'Rejected records cannot be approved.');

echo "PASS: worker approval method, CSRF, permission, and state guards.\n";