<?php
declare(strict_types=1);

// HU only. Existing foreign recommendation endpoints do not load this module.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function communityInvitationValidate(array $fields, array $input): array {
    if ($fields['name'] === '' || $fields['email'] === '') {
        throw new InvalidArgumentException('invitation recipient');
    }
    $channel = $input['channel'] ?? '';
    if (!is_string($channel) || !in_array($channel, ['', 'viber', 'whatsapp'], true)) {
        throw new InvalidArgumentException('invitation channel');
    }
    if ($fields['phone'] !== '') {
        $digits = preg_replace('/\D/', '', $fields['phone']);
        if (str_starts_with($digits, '06')) $digits = '36'.substr($digits, 2);
        if (!preg_match('/^[1-9]\d{7,14}$/D', $digits) || $channel === '') {
            throw new InvalidArgumentException('invitation phone');
        }
    } else {
        $channel = '';
    }
    return $fields + ['channel' => $channel];
}

function communityInvitationMessage(array $fields): array {
    $worker = $fields['kind'] === 'worker';
    $url = 'https://www.szakmester.hu/#/regisztracio/'.($worker ? 'munkas' : 'mester');
    $body = "Kedves ".$fields['name']."!\n\n"
        ."Egy ismerőse meghívja Önt a Szakmester.hu közösségébe.\n\n"
        .($worker
            ? "Munkát keres? Ismerje meg a munkakeresők lehetőségeit Magyarországon és azokban az országokban, ahol a platform elérhető.\n"
            : "Szakemberként bemutathatja a munkáját és megismerheti a közösség lehetőségeit.\n")
        ."\nA részletek és a regisztráció itt érhetők el:\n".$url
        ."\n\nA meghívó nem hoz létre fiókot vagy nyilvános profilt, nem jelent állásígéretet és nem iratkoztatja fel hírlevélre. "
        ."A regisztráció önkéntes, a nyilvános megjelenés külön jóváhagyáshoz kötött. Ha nem érdekli a meghívó, nincs teendője.\n\n"
        ."Ez egyszeri, ismerős által kezdeményezett meghívó. Ugyanennek a címnek 24 órán belül nem küldünk újabb meghívót.\n\n"
        ."Szakmester.hu\nDolgozzunk együtt!";
    return ['Meghívó a Szakmester.hu közösségébe', $body];
}

function communityInvitationSend(array $fields, string $directory): void {
    require_once __DIR__.'/email-registration-mailer.php';
    // Prevent repeated invitations even if a sender changes IP or form type.
    $recipient = hash('sha256', strtolower($fields['email']));
    $lock = fopen($directory.'/invite-'.$recipient.'.json', 'c+');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('Invitation lock unavailable');
    $global = null;
    try {
        $raw = stream_get_contents($lock);
        $previous = $raw === '' ? [] : json_decode($raw, true, 8, JSON_THROW_ON_ERROR);
        if (!is_array($previous)) throw new RuntimeException('Invalid invitation limit');
        if (($previous['last'] ?? 0) > time() - 86400) {
            throw new LengthException('Erre az e-mail-címre az elmúlt 24 órában már kezdeményeztek meghívást. Újabb levelet nem küldtünk.');
        }
        $global = fopen($directory.'/invitation-daily-limit.json', 'c+');
        if (!$global || !flock($global, LOCK_EX)) throw new RuntimeException('Invitation limit unavailable');
        $globalRaw = stream_get_contents($global);
        $daily = $globalRaw === '' ? [] : json_decode($globalRaw, true, 8, JSON_THROW_ON_ERROR);
        if (!is_array($daily)) throw new RuntimeException('Invalid invitation daily limit');
        $day = gmdate('Y-m-d');
        $count = ($daily['day'] ?? '') === $day ? (int)($daily['count'] ?? 0) : 0;
        if ($count >= 100) throw new LengthException('A napi meghívási keret betelt. Kérjük, próbálja újra holnap.');
        // Record the attempt before SMTP: a timeout can happen after acceptance.
        foreach ([[$lock, ['last' => time(), 'status' => 'attempted']], [$global, ['day' => $day, 'count' => $count + 1]]] as [$handle, $data]) {
            ftruncate($handle, 0); rewind($handle);
            if (fwrite($handle, json_encode($data, JSON_THROW_ON_ERROR)) === false || !fflush($handle)) {
                throw new RuntimeException('Invitation limit write failed');
            }
        }
        flock($global, LOCK_UN); fclose($global); $global = null;
        [$subject, $body] = communityInvitationMessage($fields);
        if (!emailRegistrationSend(['brand' => 'Szakmester.hu'], $fields['email'], $subject, $body)) {
            throw new RuntimeException('Invitation SMTP submission failed');
        }
        ftruncate($lock, 0); rewind($lock);
        if (fwrite($lock, json_encode(['last' => time(), 'status' => 'accepted'], JSON_THROW_ON_ERROR)) === false || !fflush($lock)) {
            throw new RuntimeException('Invitation receipt write failed');
        }
    } finally {
        if (is_resource($global)) { flock($global, LOCK_UN); fclose($global); }
        flock($lock, LOCK_UN); fclose($lock);
    }
}
