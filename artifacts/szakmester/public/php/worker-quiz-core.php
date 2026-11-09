<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
// Email and legacy entry points have separate primitive loaders.
if (!function_exists('workerAccountWithStore')) require_once __DIR__ . '/worker-account-core.php';
require_once __DIR__ . '/profile-read-guard.php';

function workerQuizCategories(): array {
    $path = __DIR__ . '/../job-seeker-tests/manifest.json';
    $data = json_decode((string)@file_get_contents($path), true);
    if (!is_array($data) || ($data['questionCount'] ?? null) !== 35
        || ($data['secondsPerQuestion'] ?? null) !== 18 || !in_array(count($data['categories'] ?? []), [19,20], true)) {
        throw new RuntimeException('A kérdésbank nem érhető el.');
    }
    $categories = [];
    foreach ($data['categories'] as $c) {
        if (!is_array($c) || !preg_match('/^[a-z]+$/', (string)($c['id'] ?? ''))
            || !is_string($c['title'] ?? null)) throw new RuntimeException('Hibás kérdésbank.');
        $categories[$c['id']] = $c['title'];
    }
    return $categories;
}

function workerQuizPick(string $category): array {
    $categories = workerQuizCategories();
    if (!isset($categories[$category])) throw new InvalidArgumentException('Ismeretlen témakör.');
    $registry = json_decode((string)@file_get_contents(__DIR__ . '/../job-seeker-tests/manifest.json'), true);
    $file = null;
    foreach ($registry['categories'] ?? [] as $entry) {
        if (($entry['id'] ?? null) === $category) $file = $entry['file'] ?? null;
    }
    if (!in_array($file, ['job-seeker-tests/'.$category.'.json', 'job-seeker-tests/'.$category.'-levels-v2.json'], true)) {
        throw new RuntimeException('Hibás kérdésbank-hivatkozás.');
    }
    $bank = json_decode((string)@file_get_contents(__DIR__ . '/../' . $file), true);
    if (!is_array($bank) || ($bank['id'] ?? null) !== $category || count($bank['questions'] ?? []) !== 999) {
        throw new RuntimeException('A kérdések nem érhetők el.');
    }
    $questions = $bank['questions'];
    for ($i = count($questions) - 1; $i > 0; $i--) {
        $j = random_int(0, $i);
        [$questions[$i], $questions[$j]] = [$questions[$j], $questions[$i]];
    }
    $questions = array_slice($questions, 0, 35);
    foreach ($questions as &$q) {
        if (!is_string($q['id'] ?? null) || !is_string($q['prompt'] ?? null)
            || count($q['options'] ?? []) !== 4 || count(array_unique($q['options'])) !== 4
            || !in_array($q['answer'] ?? null, $q['options'], true)) throw new RuntimeException('Hibás kérdés.');
        for ($i = 3; $i > 0; $i--) {
            $j = random_int(0, $i);
            [$q['options'][$i], $q['options'][$j]] = [$q['options'][$j], $q['options'][$i]];
        }
    }
    unset($q);
    return $questions;
}

function workerQuizPath(string $owner): ?string {
    $dir = workerAccountStorageDirectory();
    return $dir === null || $owner === '' ? null : $dir . '/quiz-' . hash('sha256', $owner) . '.json';
}

/** Private, account-separated locked store; never modifies accounts or approved profiles. */
function workerQuizStore(string $owner, callable $callback, bool $readOnly = false): ?array {
    $path = workerQuizPath($owner);
    if ($path === null || is_link($path) || is_link($path . '.lock')) return null;
    if ($readOnly && !is_file($path)) return [[], false];
    $lock = @fopen($path . '.lock', 'c+b');
    if (!$lock) return null;
    @chmod($path . '.lock', 0600);
    if (!flock($lock, $readOnly ? LOCK_SH | LOCK_NB : LOCK_EX)) { fclose($lock); return null; }
    try {
        $state = ['version' => 1, 'attempts' => [], 'starts' => []];
        if (is_file($path)) {
            $state = ProfileReadGuard::json($path, 8_000_000);
            if (!is_array($state) || ($state['version'] ?? null) !== 1
                || !is_array($state['attempts'] ?? null) || !is_array($state['starts'] ?? null)) {
                throw new RuntimeException('Hibás eredménytár.');
            }
        }
        $outcome = $callback($state);
        if (!is_array($outcome) || count($outcome) !== 2 || !is_bool($outcome[1])) throw new RuntimeException('Hibás művelet.');
        if ($outcome[1]) {
            if ($readOnly) throw new RuntimeException('Csak olvasható tár.');
            $json = json_encode($state, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
            if (strlen($json) > 8_000_000) throw new RuntimeException('Az eredménytár megtelt.');
            $tmp = $path . '.' . bin2hex(random_bytes(12)) . '.tmp';
            if (@file_put_contents($tmp, $json, LOCK_EX) !== strlen($json)) {
                @unlink($tmp); throw new RuntimeException('Az eredmény nem menthető.');
            }
            @chmod($tmp, 0600);
            if (!@rename($tmp, $path)) { @unlink($tmp); throw new RuntimeException('Az eredmény nem menthető.'); }
        }
        return $outcome;
    } catch (Throwable $e) { return null; }
    finally { flock($lock, LOCK_UN); fclose($lock); }
}

function workerQuizInvalidate(array &$a, string $reason): void {
    $a['status'] = 'invalid'; $a['reason'] = $reason;
    $a['correct'] = 0; $a['answered'] = 0; $a['questions'] = [];
    $a['feedback'] = null; $a['visible'] = false;
}

function workerQuizExpire(array &$a, float $now): void {
    if (($a['status'] ?? '') === 'active' && $now >= $a['deadline']) workerQuizInvalidate($a, 'timeout');
    if (($a['status'] ?? '') === 'feedback' && $a['answered'] !== 35 && $now >= $a['deadline']) {
        workerQuizInvalidate($a, 'timeout');
    }
    // A page that never acknowledges the final feedback cannot produce a result later.
    if (($a['status'] ?? '') === 'feedback' && $a['answered'] === 35 && $now > $a['feedbackAt'] + 30) {
        workerQuizInvalidate($a, 'left');
    }
}

function workerQuizResult(array $a): ?array {
    if (($a['status'] ?? '') !== 'finished' || ($a['answered'] ?? null) !== 35
        || !is_int($a['correct'] ?? null) || $a['correct'] < 0 || $a['correct'] > 35
        || !is_string($a['id'] ?? null) || !is_string($a['category'] ?? null)
        || !is_string($a['title'] ?? null) || !is_string($a['completedAt'] ?? null)) return null;
    return ['id' => $a['id'], 'category' => $a['category'], 'title' => $a['title'],
        'correct' => $a['correct'], 'count' => 35, 'percent' => round($a['correct'] / 35 * 100, 2),
        'completedAt' => $a['completedAt'], 'visible' => ($a['visible'] ?? false) === true,
        'label' => 'Online gyakorlóteszt eredménye'];
}

function workerQuizSnapshot(array $a, float $now): array {
    $live = in_array($a['status'], ['active', 'feedback'], true);
    $q = $live ? ($a['questions'][$a['index']] ?? null) : null;
    $result = workerQuizResult($a);
    return ['attemptId' => $a['id'], 'status' => $a['status'], 'index' => $a['index'], 'count' => 35,
        'remainingMs' => $live ? max(0, ($a['deadline'] - $now) * 1000) : 0,
        'question' => $q ? ['id' => $q['id'], 'prompt' => $q['prompt'], 'options' => $q['options']] : null,
        'correct' => $result['correct'] ?? null, 'percent' => $result['percent'] ?? null,
        'answered' => $result ? 35 : null, 'reason' => $a['reason'] ?? null,
        'feedback' => $a['status'] === 'feedback' ? $a['feedback'] : null,
        'feedbackRemainingMs' => $a['status'] === 'feedback' ? max(0, ($a['feedbackAt'] + 1 - $now) * 1000) : 0,
        'finalAnswer' => $a['status'] === 'feedback' && $a['answered'] === 35,
        'canNext' => $a['status'] === 'feedback' && $now >= $a['feedbackAt'] + 1,
        'result' => $result];
}

/** Pure transition function also exercised with a controlled server clock in tests. */
function workerQuizTransition(array &$state, string $action, array $request, float $now): array {
    if ($action === 'start') {
        $category = $request['category'] ?? '';
        $categories = workerQuizCategories();
        if (!is_string($category) || !isset($categories[$category])) return [400, ['error' => 'Ismeretlen témakör.']];
        $state['starts'] = array_values(array_filter($state['starts'], fn($t) => is_numeric($t) && $t > $now - 86400));
        if (count($state['starts']) >= 30) return [429, ['error' => 'Ma már 30 fiókhoz mentett kört indítottál. Holnap folytathatod.']];
        $questions = workerQuizPick($category);
        foreach ($state['attempts'] as &$old) {
            if (in_array($old['status'] ?? '', ['active', 'feedback'], true)) workerQuizInvalidate($old, 'restarted');
        }
        unset($old);
        $id = bin2hex(random_bytes(16));
        $a = ['id' => $id, 'category' => $category, 'title' => $categories[$category],
            'status' => 'active', 'questions' => $questions, 'index' => 0, 'correct' => 0,
            'answered' => 0, 'deadline' => $now + 18, 'feedback' => null, 'feedbackAt' => 0, 'visible' => false];
        $state['attempts'][$id] = $a; $state['starts'][] = $now;
        return [200, workerQuizSnapshot($a, $now)];
    }
    $id = $request['attemptId'] ?? '';
    if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id) || !isset($state['attempts'][$id])) {
        return [404, ['error' => 'Ez a teszt vagy eredmény nem a saját fiókodhoz tartozik.']];
    }
    $a =& $state['attempts'][$id];
    workerQuizExpire($a, $now);
    if ($action === 'visibility') {
        if (workerQuizResult($a) === null || !is_bool($request['visible'] ?? null)) {
            return [400, ['error' => 'Csak befejezett, saját eredmény megjelenítése állítható.']];
        }
        if ($request['visible'] && !$a['visible']) {
            $visible = array_filter($state['attempts'], fn($r) => ($r['visible'] ?? false) === true && workerQuizResult($r) !== null);
            if (count($visible) >= 19) return [409, ['error' => 'Legfeljebb 19 eredményt jeleníthetsz meg. Előbb rejts el egyet.']];
        }
        $a['visible'] = $request['visible'];
        return [200, ['result' => workerQuizResult($a)]];
    }
    if ($action === 'invalidate') {
        if (in_array($a['status'], ['active', 'feedback'], true)
            || ($a['status'] === 'finished' && !$a['visible'] && $now - ($a['finishedAt'] ?? 0) < 10)) {
            workerQuizInvalidate($a, 'left');
        }
        return [200, workerQuizSnapshot($a, $now)];
    }
    if ($action === 'answer' && $a['status'] === 'active') {
        $q = $a['questions'][$a['index']];
        if (($request['questionId'] ?? null) !== $q['id'] || !is_int($request['optionIndex'] ?? null)
            || $request['optionIndex'] < 0 || $request['optionIndex'] > 3) {
            return [409, ['error' => 'A válasz nem az aktuális kérdéshez tartozik.']];
        }
        $correct = $q['options'][$request['optionIndex']] === $q['answer'];
        if ($correct) $a['correct']++;
        $a['answered']++;
        $a['feedback'] = ['correct' => $correct, 'answer' => $q['answer'], 'explanation' => $q['explanation']];
        $a['feedbackAt'] = $now; $a['status'] = 'feedback';
    } elseif (($action === 'next' || $action === 'finish') && $a['status'] === 'feedback' && $now >= $a['feedbackAt'] + 1) {
        if ($a['answered'] === 35) {
            $a['status'] = 'finished'; $a['completedAt'] = gmdate('c', (int)$now);
            $a['finishedAt'] = $now; $a['questions'] = []; $a['feedback'] = null;
        } elseif ($action === 'next') {
            $a['index']++; $a['status'] = 'active'; $a['deadline'] = $now + 18; $a['feedback'] = null;
        }
    }
    return [200, workerQuizSnapshot($a, $now)];
}

function workerQuizPublicResults(string $owner): ?array {
    $path=workerQuizPath($owner);
    if ($path===null) return null;
    if (!is_file($path)) return [];
    try {
        return ProfileReadGuard::projection(dirname($path),'quiz-results:'.$owner,[$path,__FILE__],$path.'.lock',static function()use($owner):?array {
    $out = workerQuizStore($owner, static function(array &$state): array {
        $rows = [];
        foreach ($state['attempts'] as $a) {
            $r = workerQuizResult($a);
            if ($r !== null && $r['visible']) {
                unset($r['id'], $r['visible']);
                $rows[] = $r;
            }
        }
        return [array_slice($rows, 0, 19), false];
    }, true);
    return $out === null ? null : $out[0];
        });
    } catch (Throwable $e) { return null; }
}

/** Call only after the existing approved/consented public profile projection succeeds. */
function workerQuizAttachPublicResults(array $public, array $worker, string $market): array {
    $owner = $worker['workerAccountId'] ?? $worker['ownerAccountId'] ?? $worker['accountId'] ?? null;
    if ($market !== 'HU' || !is_string($owner) || $owner === '') return $public;
    $results = workerQuizPublicResults($owner);
    if (is_array($results) && $results !== []) $public['quizResults'] = $results;
    return $public;
}
