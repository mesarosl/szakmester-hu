<?php
declare(strict_types=1);

/** Private owner notification; never include passwords, birth dates or login links. */
function registrationOwnerNoticeEligible(array $row): bool
{
    return ($row['verified'] ?? false) === true
        && ($row['country'] ?? '') === 'hu'
        && ($row['originDomain'] ?? '') === 'szakmester.hu'
        && in_array($row['role'] ?? '', ['master', 'worker', 'megrendelo'], true);
}

function registrationOwnerNoticeQueue(array &$row): void
{
    if (registrationOwnerNoticeEligible($row) && !isset($row['ownerRegistrationNotice'])) {
        $row['ownerRegistrationNotice'] = ['status'=>'pending', 'createdAt'=>gmdate('c'), 'attempts'=>0];
    }
}

/** Claim under the account lock, release it before SMTP, then save the result. */
function registrationOwnerNoticeDeliver(): array
{
    try {
        $file = dirname(__DIR__, 2).'/private-data/registration-owner-notice.php';
        if (!is_file($file) || is_link($file)) return ['state'=>'not_configured'];
        if (!defined('REGISTRATION_OWNER_NOTICE_INTERNAL')) define('REGISTRATION_OWNER_NOTICE_INTERNAL', true);
        $config = require $file;
        $recipient = is_array($config) ? ($config['recipient'] ?? '') : '';
        if (!is_string($recipient) || !filter_var($recipient, FILTER_VALIDATE_EMAIL)) return ['state'=>'not_configured'];
        $claim = bin2hex(random_bytes(16));
        $result = workerAccountWithStore(static function(array &$state) use ($claim): array {
            foreach ($state['accounts'] as $key => &$row) {
                if (!is_array($row) || !registrationOwnerNoticeEligible($row)) continue;
                $notice = $row['ownerRegistrationNotice'] ?? [];
                if (!in_array($notice['status'] ?? '', ['pending','retry'], true)
                    || (int)($notice['retryAt'] ?? 0) > time()) continue;
                $row['ownerRegistrationNotice'] = array_merge($notice, [
                    // A process interrupted during SMTP stays uncertain, not
                    // automatically resent: acceptance may already have happened.
                    'status'=>'sending', 'claim'=>$claim, 'attemptedAt'=>gmdate('c'),
                    'attempts'=>(int)($notice['attempts'] ?? 0)+1,
                ]);
                return [['key'=>$key, 'row'=>$row], true];
            }
            return [null, false];
        });
        if ($result === null) return ['state'=>'storage_error'];
        if (!is_array($result[0])) return ['state'=>'empty'];
        $job = $result[0];
        $row = $job['row'];
        $role = ['master'=>'Szakmester', 'worker'=>'Munkakereső', 'megrendelo'=>'Munkát feladó'][$row['role']];
        $created = new DateTimeImmutable((string)$row['createdAt']);
        $at = $created->setTimezone(new DateTimeZone('Europe/Budapest'))->format('Y. m. d. H:i:s');
        $body = "Új, e-mailben megerősített regisztráció érkezett a szakmester.hu oldalra.\n\n"
            ."Regisztráció típusa: ".$role."\n"
            ."Felhasználónév: ".str_replace(["\r","\n"], ' ', (string)($row['username'] ?? ''))."\n"
            ."E-mail-cím: ".(string)$row['email']."\n"
            ."Regisztráció ideje (magyar idő): ".$at."\n\n"
            ."Ez a fiók létrehozását jelzi, nem egy nyilvános hirdetés jóváhagyását. "
            ."A nyilvános adatlap és a csomag aktiválása továbbra is külön folyamat.\n";
        $sent = emailRegistrationSend(['brand'=>'Szakmester.hu'], $recipient,
            'Szakmester.hu – Új regisztráció: '.$role, $body);
        $saved = workerAccountWithStore(static function(array &$state) use ($job,$claim,$sent): array {
            $notice = &$state['accounts'][$job['key']]['ownerRegistrationNotice'];
            if (($notice['claim'] ?? '') !== $claim || ($notice['status'] ?? '') !== 'sending') return [false,false];
            unset($notice['claim']);
            $notice['status'] = $sent ? 'smtp_accepted' : 'retry';
            if ($sent) $notice['acceptedAt'] = gmdate('c');
            else $notice['retryAt'] = time()+300;
            return [true,true];
        });
        return ['state'=>$saved === null ? 'uncertain' : ($sent ? 'smtp_accepted' : 'retry')];
    } catch (Throwable $error) {
        error_log('Owner registration notice failed; account data and recipient omitted.');
        return ['state'=>'uncertain'];
    }
}
