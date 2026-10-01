<?php
declare(strict_types=1);

function country_job_test_check(bool $condition, string $message): void
{
    if (!$condition) {
        throw new RuntimeException($message);
    }
}

function country_job_test_remove_tree(string $path): void
{
    if (!is_dir($path)) {
        @unlink($path);
        return;
    }
    foreach (scandir($path) ?: [] as $entry) {
        if ($entry === '.' || $entry === '..') {
            continue;
        }
        country_job_test_remove_tree($path . DIRECTORY_SEPARATOR . $entry);
    }
    @rmdir($path);
}

function country_job_test_run(string $artifact): void
{
    require dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . $artifact
        . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . 'php'
        . DIRECTORY_SEPARATOR . 'country-job-publication.php';

    $root = sys_get_temp_dir() . DIRECTORY_SEPARATOR
        . 'country-job-pending-dedupe-' . $artifact . '-' . getmypid();
    $adminDir = $root . DIRECTORY_SEPARATOR . 'admin-data-at';
    $dataDir = $root . DIRECTORY_SEPARATOR . 'data-at';
    mkdir($adminDir, 0700, true);
    mkdir($dataDir, 0700, true);
    file_put_contents($adminDir . DIRECTORY_SEPARATOR . '.htaccess', "RewriteEngine On\nRewriteRule ^ - [F,L]\n");
    $original = [
        'id' => 41,
        'status' => 'pending',
        'title' => 'Original private submission',
        'email' => 'original@example.test',
        'privateMetadata' => ['z' => 'last', 'a' => 'first'],
    ];
    file_put_contents(
        $adminDir . DIRECTORY_SEPARATOR . 'pending-jobs.json',
        json_encode([$original], JSON_THROW_ON_ERROR)
    );
    file_put_contents($adminDir . DIRECTORY_SEPARATOR . 'moderated-jobs.json', '[]');

    try {
        country_job_read_pending_jobs('at', $adminDir);
        $initialState = json_decode(
            (string)file_get_contents($adminDir . DIRECTORY_SEPARATOR . 'country-job-state.json'),
            true,
            512,
            JSON_THROW_ON_ERROR
        );
        $samePayloadDifferentOrdering = [
            'privateMetadata' => ['a' => 'first', 'z' => 'last'],
            'email' => 'original@example.test',
            'title' => 'Original private submission',
            'status' => ' PENDING ',
            'id' => '41',
        ];
        country_job_append_pending_job('at', $adminDir, $samePayloadDifferentOrdering);
        $sameState = json_decode(
            (string)file_get_contents($adminDir . DIRECTORY_SEPARATOR . 'country-job-state.json'),
            true,
            512,
            JSON_THROW_ON_ERROR
        );
        country_job_test_check(
            $sameState['revision'] === $initialState['revision']
                && $sameState['pending'] === $initialState['pending'],
            $artifact . ': identical payload with reordered fields was not idempotent.'
        );

        foreach ([
            ['email' => 'changed@example.test'],
            ['title' => 'Different private submission'],
        ] as $changedFields) {
            $conflictingPayload = array_merge($samePayloadDifferentOrdering, $changedFields);
            try {
                country_job_append_pending_job('at', $adminDir, $conflictingPayload);
                throw new RuntimeException($artifact . ': conflicting duplicate ID was accepted.');
            } catch (CountryJobConflictException $error) {
                country_job_test_check(
                    $error->getCode() === 409,
                    $artifact . ': conflicting duplicate ID did not return HTTP 409.'
                );
            }
            $stateAfterConflict = json_decode(
                (string)file_get_contents($adminDir . DIRECTORY_SEPARATOR . 'country-job-state.json'),
                true,
                512,
                JSON_THROW_ON_ERROR
            );
            country_job_test_check(
                $stateAfterConflict['revision'] === $initialState['revision']
                    && $stateAfterConflict['pending'] === $initialState['pending'],
                $artifact . ': conflicting duplicate modified the canonical pending row.'
            );
        }

        $deAdminDir = $root . DIRECTORY_SEPARATOR . 'admin-data-de';
        $deDataDir = $root . DIRECTORY_SEPARATOR . 'data-de';
        mkdir($deAdminDir, 0700, true);
        mkdir($deDataDir, 0700, true);
        file_put_contents($deAdminDir . DIRECTORY_SEPARATOR . '.htaccess', "RewriteEngine On\nRewriteRule ^ - [F,L]\n");
        file_put_contents($deAdminDir . DIRECTORY_SEPARATOR . 'moderated-jobs.json', '[]');
        file_put_contents($deAdminDir . DIRECTORY_SEPARATOR . 'pending-jobs.json', '[]');
        $firstPrivateRow = ['title' => 'First pending ID', 'email' => 'first@example.test'];
        country_job_append_pending_job('de', $deAdminDir, $firstPrivateRow);
        country_job_test_check($firstPrivateRow['id'] === 1, $artifact . ': first pending ID was not one.');
        country_job_read_pending_jobs('de', $deAdminDir);
        country_job_write_pending_jobs('de', $deAdminDir, []);
        unset($GLOBALS['country_job_request_snapshots'][$deAdminDir]);

        $secondPrivateRow = ['title' => 'Second pending ID', 'email' => 'second@example.test'];
        country_job_append_pending_job('de', $deAdminDir, $secondPrivateRow);
        country_job_test_check($secondPrivateRow['id'] >= 2, $artifact . ': deleted pending ID was reused.');
        $retiredPrivateRow = $firstPrivateRow;
        try {
            country_job_append_pending_job('de', $deAdminDir, $retiredPrivateRow);
            throw new RuntimeException($artifact . ': retired pending ID was accepted again.');
        } catch (CountryJobConflictException $error) {
            country_job_test_check(
                $error->getCode() === 409,
                $artifact . ': retired pending ID did not return HTTP 409.'
            );
        }
        $remainingPending = country_job_read_pending_jobs('de', $deAdminDir);
        country_job_test_check(
            count($remainingPending) === 1 && $remainingPending[0]['id'] === $secondPrivateRow['id'],
            $artifact . ': retired-ID conflict changed the active pending row.'
        );
    } finally {
        country_job_test_remove_tree($root);
    }
}

if (isset($argv[1])) {
    country_job_test_run($argv[1]);
    echo $argv[1] . ": pending duplicate checks passed\n";
    exit(0);
}

foreach (['fachmeister', 'mojmajstor'] as $artifact) {
    $output = [];
    $command = escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg(__FILE__) . ' '
        . escapeshellarg($artifact) . ' 2>&1';
    exec($command, $output, $exitCode);
    if ($exitCode !== 0) {
        throw new RuntimeException(implode("\n", $output));
    }
    echo implode("\n", $output) . "\n";
}