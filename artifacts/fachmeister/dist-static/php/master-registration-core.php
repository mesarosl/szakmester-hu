<?php
declare(strict_types=1);
require_once __DIR__ . '/master-onboarding-core.php';

const MASTER_REGISTRATION_TERMS = '2026-10-12';
const MASTER_REGISTRATION_PREFIXES = ['HU'=>'SZM','RS'=>'MMSRB','HR'=>'MMHR','SI'=>'MMSLO','BA'=>'MMBIH','MK'=>'MMMAC','ME'=>'MMCG','AT'=>'FMAT','DE'=>'FMDE','PL'=>'DMPOL','RO'=>'ERO','NL'=>'WBHOLL','IT'=>'MLIT'];

function registrationCountry(): string {
    $host = strtolower(explode(':', (string)($_SERVER['HTTP_HOST'] ?? ''))[0]);
    $host = preg_replace('/^www\./', '', $host);
    $countries = match ($host) {
        'fachmeister.eu'=>['AT','DE'], 'mojmajstor.eu'=>['RS','HR','SI','BA','MK','ME'],
        'dobrymistrz.pl'=>['PL'], 'masterbun.ro'=>['RO'], 'werkbijons.eu'=>['NL'],
        'mastrolavoro.it'=>['IT'], default=>['HU'],
    };
    $requested = strtoupper((string)($_GET['country'] ?? $countries[0]));
    if (!in_array($requested, $countries, true)) throw new InvalidArgumentException('Das Land gehört nicht zu dieser Seite.');
    return $requested;
}

/** Independent country counters and application transitions share one private lock. */
function registrationWithStore(callable $callback): mixed {
    $root = workerAccountStorageDirectory();
    if (!$root) throw new RuntimeException('Der private Registrierungspeicher ist nicht verfügbar.');
    $file = $root . '/master-registration.json';
    $lockPath = $root . '/master-registration.lock';
    if (is_link($file) || is_link($lockPath)) throw new RuntimeException('Der Registrierungspeicher ist nicht sicher.');
    $lock = fopen($lockPath, 'c+b');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('Der Registrierungspeicher ist belegt.');
    chmod($lockPath, 0600);
    try {
        $state = ['version'=>1, 'applications'=>[], 'giftUsed'=>[], 'sequences'=>[], 'outbox'=>[]];
        if (is_file($file)) {
            $loaded = json_decode((string)file_get_contents($file), true);
            if (!is_array($loaded) || ($loaded['version'] ?? null) !== 1
                || !is_array($loaded['applications'] ?? null) || !is_array($loaded['giftUsed'] ?? null)) {
                throw new RuntimeException('Die Registrierungsdaten sind fehlerhaft; wir haben sie nicht überschrieben.');
            }
            $state = $loaded;
        }
        [$result, $changed] = $callback($state);
        if ($changed) {
            $bytes = json_encode($state, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
            $tmp = $root . '/.registration-' . bin2hex(random_bytes(12));
            if (file_put_contents($tmp, $bytes, LOCK_EX) !== strlen($bytes)) {
                @unlink($tmp); throw new RuntimeException('Das Speichern der Registrierung ist fehlgeschlagen.');
            }
            chmod($tmp, 0600);
            if (!rename($tmp, $file)) { @unlink($tmp); throw new RuntimeException('Das Speichern der Registrierung ist fehlgeschlagen.'); }
        }
        return $result;
    } finally { flock($lock, LOCK_UN); fclose($lock); }
}

function registrationReasons(): array {
    return [
        'registration'=>['missing'=>'Fehlende Pflichtangaben','format'=>'Falsche Ausfüllung',
            'mismatch'=>'Nicht übereinstimmende Unternehmensdaten','foreign'=>'Unvollständige ausländische Unternehmensdaten',
            'unverifiable'=>'Nicht überprüfbare Unternehmensdaten'],
        'conduct'=>['incomplete'=>'Nicht ausgeführte oder abgebrochene übernommene Arbeit',
            'unsafe'=>'Schwer fehlerhafte oder gefährliche Arbeitsausführung','payment'=>'Missbrauch in Bezug auf Vorauszahlung oder Bezahlung',
            'misleading'=>'Falsche Angaben oder irreführende Anzeige','harassment'=>'Drohungen, Belästigung oder beleidigendes Verhalten',
            'custom'=>'Sonstige, individuell begründete Kodexverletzung'],
    ];
}

function registrationCampaign(string $country): array {
    return registrationWithStore(static function (&$state) use ($country) {
        $remaining = max(0, 600 - (int)($state['giftUsed'][$country] ?? 0));
        return [['country'=>$country,'remaining'=>$remaining,'giftAvailable'=>$remaining > 0], false];
    });
}

function registrationApplication(string $ownerId, string $country): ?array {
    return registrationWithStore(static fn(&$state)=>[$state['applications'][$country . ':' . $ownerId] ?? null,false]);
}

function registrationSubmit(array $account, array $draft, string $country): array {
    $draft['advertiserDetails']=advertiserDetailsValidate($draft['advertiserDetails'] ?? advertiserDetailsForOwner($account['id']));
    advertiserDetailsReady($draft['advertiserDetails']);
    if (($draft['terms']['accepted'] ?? false) !== true || ($draft['terms']['version'] ?? '') !== MASTER_REGISTRATION_TERMS) {
        throw new InvalidArgumentException('Bitte akzeptieren Sie den Kodex und die Paketbedingungen, bevor Sie ein Paket wählen.');
    }
    foreach (['companyName','taxNumber','registeredAddress'] as $field) {
        if (!is_string($draft['business'][$field] ?? null) || trim($draft['business'][$field]) === '') {
            throw new InvalidArgumentException('Fehlende Pflichtangabe zum Unternehmen: ' . $field);
        }
    }
    $phones = array_merge($draft['business']['phones'] ?? [], [$draft['business']['whatsapp'] ?? '', $draft['business']['viber'] ?? '']);
    $publicContacts=$draft['advertiserDetails']['contacts'] ?? [];
    $emailContact=array_filter($publicContacts,static fn($row)=>is_array($row)
        && ($row['consent'] ?? false)===true
        && (filter_var($row['email'] ?? '',FILTER_VALIDATE_EMAIL)
            || !empty($row['social'])
            || array_filter([$row['phone'] ?? '',$row['whatsapp'] ?? '',$row['viber'] ?? ''],static fn($v)=>is_string($v)&&$v!=='')));
    if (!array_filter($phones, static fn($phone)=>is_string($phone) && trim($phone) !== '') && !$emailContact) {
        throw new InvalidArgumentException('Geben Sie eine bevorzugte Kontaktmöglichkeit an. Statt einer Telefonnummer kann auch eine öffentliche E‑Mail angegeben werden.');
    }
    return registrationWithStore(static function (&$state) use ($account,$draft,$country) {
        $id = $country . ':' . $account['id'];
        $previous = $state['applications'][$id] ?? [];
        if (in_array($previous['status'] ?? '', ['approved','suspended','excluded'], true)) {
            throw new InvalidArgumentException('Für dieses Konto liegt bereits ein bearbeiteter Antrag vor. Das Paket kann nur vom Hauptadministrator geändert werden.');
        }
        if (($previous['status'] ?? '') === 'pending') throw new InvalidArgumentException('Ihr Antrag wartet bereits auf Überprüfung.');
        if (($state['giftUsed'][$country] ?? 0) < 600 && $draft['plan'] !== 'profi') {
            throw new InvalidArgumentException('Innerhalb des Geschenkguthabens kann nur das Profi‑Paket angefordert werden. Für ein größeres Paket wenden Sie sich an den Betreiber.');
        }
        $row = ['id'=>$id,'ownerId'=>$account['id'],'email'=>$account['email'],'country'=>$country,
            'status'=>'pending','draft'=>$draft,'submittedDraft'=>$draft,'termsVersion'=>MASTER_REGISTRATION_TERMS,'termsAcceptedAt'=>gmdate('c'),
            'submittedAt'=>gmdate('c'),'revision'=>(int)($previous['revision'] ?? 0)+1,
            'history'=>$previous['history'] ?? [],'reason'=>'','fields'=>'','note'=>''];
        $row['history'][] = ['action'=>'submit','at'=>gmdate('c')];
        $state['applications'][$id] = $row;
        return [$row,true];
    });
}

function registrationDate(string $value): DateTimeImmutable {
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value, new DateTimeZone('Europe/Vienna'));
    if (!$date || $date->format('Y-m-d') !== $value) throw new InvalidArgumentException('Ein gültiges Ablaufdatum ist erforderlich.');
    return $date;
}

/** Six calendar months, clamped at the last day of the destination month. */
function registrationGiftEnd(DateTimeImmutable $start): string {
    $first = $start->modify('first day of this month')->modify('+6 months');
    return $first->setDate((int)$first->format('Y'),(int)$first->format('m'),
        min((int)$start->format('d'),(int)$first->format('t')))->format('Y-m-d');
}

function registrationQueue(array &$state, array $row, string $subject, string $body): void {
    $state['outbox'][] = ['id'=>bin2hex(random_bytes(16)),'applicationId'=>$row['id'],
        'email'=>$row['email'],'subject'=>$subject,'body'=>$body,'status'=>'pending','createdAt'=>gmdate('c')];
}

function registrationReview(string $id, string $action, array $input, string $actor): array {
    return registrationWithStore(static function (&$state) use ($id,$action,$input,$actor) {
        if (!isset($state['applications'][$id])) throw new InvalidArgumentException('Der Antrag wurde nicht gefunden.');
        $row = &$state['applications'][$id];
        if(isset($input['_expectedStatus']) && $row['status']!==$input['_expectedStatus'])
            throw new InvalidArgumentException('Der Status des Antrags hat sich inzwischen geändert; aktualisieren Sie die Übersicht.');
        $country = $row['country'];
        $today = new DateTimeImmutable('today', new DateTimeZone('Europe/Vienna'));
        if ($action === 'approve-gift') {
            if ($row['status'] === 'approved' && isset($row['giftGrantedAt'])) return [$row,false];
            if ($row['status'] !== 'pending') throw new InvalidArgumentException('Nur ein zur Überprüfung wartender Antrag kann aktiviert werden.');
            if (($state['giftUsed'][$country] ?? 0) >= 600) throw new InvalidArgumentException('In diesem Land sind die 600 Geschenkpakete aufgebraucht.');
            if (($row['draft']['plan'] ?? '') !== 'profi') throw new InvalidArgumentException('Das Geschenkpaket kann nur das Profi‑Paket sein.');
            $state['giftUsed'][$country] = ($state['giftUsed'][$country] ?? 0)+1;
            $row['giftGrantedAt'] = gmdate('c');
            $row['package'] = ['tier'=>'profi','startsAt'=>$today->format('Y-m-d'),'endsAt'=>registrationGiftEnd($today),'gift'=>true];
        } elseif ($action === 'grant') {
            if (!in_array($row['status'], ['pending','approved','suspended'], true)) throw new InvalidArgumentException('Für diesen Status kann kein Paket vergeben werden.');
            $tier = (string)($input['tier'] ?? '');
            if (!in_array($tier,['minimalista','profi','maximalista'],true)) throw new InvalidArgumentException('Ismeretlen csomag.');
            $end = registrationDate((string)($input['endsAt'] ?? ''));
            if ($end < $today) throw new InvalidArgumentException('Das Ablaufdatum darf nicht in der Vergangenheit liegen.');
            $row['package'] = ['tier'=>$tier,'startsAt'=>$row['package']['startsAt'] ?? $today->format('Y-m-d'),
                'endsAt'=>$end->format('Y-m-d'),'gift'=>$row['package']['gift'] ?? false,'manual'=>true];
        } elseif (in_array($action,['reject','suspend','exclude'],true)) {
            $reasons = registrationReasons()[$action === 'reject' ? 'registration' : 'conduct'];
            $key = (string)($input['reason'] ?? '');
            $note = trim((string)($input['note'] ?? ''));
            $fields = trim((string)($input['fields'] ?? ''));
            if (!isset($reasons[$key]) || $note === '' || mb_strlen($note)>3000
                || ($action === 'reject' && $fields === '') || mb_strlen($fields)>1000) {
                throw new InvalidArgumentException('Wählen Sie einen Grund und beschreiben Sie den konkreten Fehler oder Verstoß.');
            }
            if ($action === 'reject' && $row['status'] !== 'pending') throw new InvalidArgumentException('Nur ein schwebender Antrag kann abgelehnt werden.');
            if ($action !== 'reject' && !in_array($row['status'],['approved','suspended'],true)) throw new InvalidArgumentException('Gilt nur für aktive oder suspendierte Mitgliedschaften.');
            $row['status'] = ['reject'=>'rejected','suspend'=>'suspended','exclude'=>'excluded'][$action];
            $row['reason'] = $reasons[$key]; $row['fields'] = $fields; $row['note'] = $note;
        } else throw new InvalidArgumentException('Unbekannte Maßnahme.');
        if (in_array($action,['approve-gift','grant'],true)) {
            if (!isset($row['registrationNumber'])) {
                $key = MASTER_REGISTRATION_PREFIXES[$country] . $today->format('ymd');
                $sequence = ($state['sequences'][$key] ?? 0)+1;
                $state['sequences'][$key] = $sequence;
                $row['registrationNumber'] = $key . '-' . str_pad((string)$sequence,3,'0',STR_PAD_LEFT);
            }
            $row['status'] = 'approved'; $row['reason']=''; $row['fields']=''; $row['note']='';
            $row['approvedAt'] = $row['approvedAt'] ?? gmdate('c');
        }
        $row['updatedAt'] = gmdate('c');
        $row['history'][] = ['action'=>$action,'at'=>gmdate('c'),'actor'=>$actor];
        $body = in_array($action,['approve-gift','grant'],true)
            ? "Átnéztük és elfogadtuk a regisztrációját.\nAzonosító: {$row['registrationNumber']}\nCsomag: {$row['package']['tier']}\nAktiválás: {$row['package']['startsAt']}\nLejárat: {$row['package']['endsAt']}\nA nyilvános hirdetéshez csak az Ön által megadott hirdetési adatok használhatók."
            : "A kérelem/tagság állapota: {$row['status']}\nIndok: {$row['reason']}\nÉrintett mezők: {$row['fields']}\nRészletek: {$row['note']}\n"
                . ($action === 'reject' ? 'In Ihrem bestehenden Konto können Sie die Daten korrigieren und den Antrag erneut absenden.' : 'Sie können auf diese Benachrichtigung bezüglich der Begründung antworten.');
        registrationQueue($state,$row,'Fachspezialist – Registrierungsbenachrichtigung',$body);
        return [$row,true];
    });
}

/** Claim with a lease; never hold the data lock during SMTP. Failed mail remains retryable. */
function registrationDeliverMail(int $limit = 20): array {
    $counts = ['sent'=>0,'failed'=>0];
    for ($i=0;$i<$limit;$i++) {
        $mail = registrationWithStore(static function (&$state) {
            foreach ($state['outbox'] as &$entry) {
                if (($entry['status'] ?? '') === 'pending' || (($entry['status'] ?? '') === 'sending' && ($entry['leaseUntil'] ?? 0) < time())) {
                    $entry['status']='sending'; $entry['leaseUntil']=time()+300;
                    return [$entry,true];
                }
            }
            return [null,false];
        });
        if (!$mail) break;
        $sent = workerAccountMail($mail['email'],$mail['subject'],$mail['body']);
        registrationWithStore(static function (&$state) use ($mail,$sent) {
            foreach ($state['outbox'] as &$entry) if ($entry['id'] === $mail['id']) {
                $entry['status'] = $sent ? 'sent' : 'pending';
                $entry['lastAttemptAt'] = gmdate('c');
                if ($sent) $entry['sentAt']=gmdate('c');
            }
            return [true,true];
        });
        $counts[$sent ? 'sent' : 'failed']++;
        if (!$sent) break;
    }
    return $counts;
}

function registrationScheduleExpiry(?DateTimeImmutable $now = null): int {
    $today = $now ?? new DateTimeImmutable('today',new DateTimeZone('Europe/Vienna'));
    return registrationWithStore(static function (&$state) use ($today) {
        $count = 0;
        foreach ($state['applications'] as &$row) {
            if (($row['status'] ?? '') !== 'approved' || !isset($row['package'])) continue;
            $end = registrationDate($row['package']['endsAt']);
            $key = $row['package']['tier'] . ':' . $row['package']['endsAt'];
            $days = (int)$today->diff($end)->format('%r%a');
            if ($days < 0 || $days > 14 || ($row['expiryNoticeKey'] ?? '') === $key) continue;
            registrationQueue($state,$row,'Ihr Paket läuft bald ab.',
                "A(z) {$row['package']['tier']} csomagja {$row['package']['endsAt']} napján lejár.\nKérjük, válasszon másik csomagot a saját fiókjában, vagy egyeztessen az üzemeltetővel.");
            $row['expiryNoticeKey']=$key; $count++;
        }
        return [$count,$count>0];
    });
}

function registrationEntitlement(array $account): ?array {
    return registrationWithStore(static function (&$state) use ($account) {
        foreach ($state['applications'] as $row) {
            if (($row['ownerId'] ?? '') !== $account['id'] || ($row['status'] ?? '') !== 'approved' || !isset($row['package'])) continue;
            $today = (new DateTimeImmutable('today',new DateTimeZone('Europe/Vienna')))->format('Y-m-d');
            if ($row['package']['startsAt'] <= $today && $row['package']['endsAt'] >= $today) return [$row['package'],false];
        }
        return [null,false];
    });
}

/** Presence, including revoked or expired packages, overrides legacy entitlements. */
function registrationPackageForEmail(string $email): array {
    $root = workerAccountStorageDirectory();
    if (!$root || !is_file($root . '/master-registration.json')) return ['managed'=>false,'package'=>null];
    return registrationWithStore(static function (&$state) use ($email) {
        $today = (new DateTimeImmutable('today',new DateTimeZone('Europe/Vienna')))->format('Y-m-d');
        foreach ($state['applications'] as $row) {
            if (strcasecmp((string)$row['email'],$email) !== 0 || !isset($row['approvedAt'])) continue;
            $package = ($row['status'] ?? '') === 'approved' ? ($row['package'] ?? null) : null;
            if ($package && ($package['startsAt'] > $today || $package['endsAt'] < $today)) $package = null;
            return [['managed'=>true,'package'=>$package],false];
        }
        return [['managed'=>false,'package'=>null],false];
    });
}
