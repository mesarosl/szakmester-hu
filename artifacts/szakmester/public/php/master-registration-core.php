<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/master-onboarding-core.php';
require_once __DIR__ . '/hu-owner-rules.php';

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
    if (!in_array($requested, $countries, true)) throw new InvalidArgumentException('Az ország nem ehhez az oldalhoz tartozik.');
    return $requested;
}

/** Independent country counters and application transitions share one private lock. */
function registrationWithStore(callable $callback): mixed {
    $root = workerAccountStorageDirectory();
    if (!$root) throw new RuntimeException('A privát regisztrációs tárhely nem érhető el.');
    $file = $root . '/master-registration.json';
    $lockPath = $root . '/master-registration.lock';
    if (is_link($file) || is_link($lockPath)) throw new RuntimeException('Nem biztonságos regisztrációs tárhely.');
    $lock = fopen($lockPath, 'c+b');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('A regisztrációs tárhely foglalt.');
    chmod($lockPath, 0600);
    try {
        $state = ['version'=>1, 'applications'=>[], 'giftUsed'=>[], 'sequences'=>[], 'outbox'=>[]];
        if (is_file($file)) {
            $loaded = json_decode((string)file_get_contents($file), true);
            if (!is_array($loaded) || ($loaded['version'] ?? null) !== 1
                || !is_array($loaded['applications'] ?? null) || !is_array($loaded['giftUsed'] ?? null)) {
                throw new RuntimeException('A regisztrációs adatok hibásak; nem írtuk felül őket.');
            }
            $state = $loaded;
        }
        [$result, $changed] = $callback($state);
        if ($changed) {
            $bytes = json_encode($state, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
            $tmp = $root . '/.registration-' . bin2hex(random_bytes(12));
            if (file_put_contents($tmp, $bytes, LOCK_EX) !== strlen($bytes)) {
                @unlink($tmp); throw new RuntimeException('A regisztráció mentése nem sikerült.');
            }
            chmod($tmp, 0600);
            if (!rename($tmp, $file)) { @unlink($tmp); throw new RuntimeException('A regisztráció mentése nem sikerült.'); }
        }
        return $result;
    } finally { flock($lock, LOCK_UN); fclose($lock); }
}

function registrationReasons(): array {
    return [
        'registration'=>['missing'=>'Hiányzó kötelező adatok','format'=>'Helytelen kitöltés',
            'mismatch'=>'Nem egyező vállalkozási adatok','foreign'=>'Hiányos külföldi vállalkozási adatok',
            'unverifiable'=>'Nem ellenőrizhető vállalkozási adatok'],
        'conduct'=>['incomplete'=>'Vállalt munka el nem végzése vagy félbehagyása',
            'unsafe'=>'Súlyosan hibás vagy veszélyes munkavégzés','payment'=>'Előleggel vagy fizetéssel kapcsolatos visszaélés',
            'misleading'=>'Hamis adatok vagy megtévesztő hirdetés','harassment'=>'Fenyegetés, zaklatás vagy sértő viselkedés',
            'custom'=>'Egyéb, egyedileg indokolt kódexsértés'],
    ];
}

function registrationCampaign(string $country, ?array $account = null): array {
    return registrationWithStore(static function (&$state) use ($country,$account) {
        $remaining = max(0, 600 - (int)($state['giftUsed'][$country] ?? 0));
        $invited=$country==='HU' && $account!==null && ($account['role']??'')==='master'
            && huOwnerInvitation($state,(string)($account['email']??''),'master')!==null;
        return [['country'=>$country,'remaining'=>$remaining,'giftAvailable'=>$invited||$remaining > 0,
            'ownerInvitation'=>$invited,'trialMonths'=>$invited?12:6], false];
    });
}

function registrationApplication(string $ownerId, string $country): ?array {
    return registrationWithStore(static fn(&$state)=>[$state['applications'][$country . ':' . $ownerId] ?? null,false]);
}

function registrationSubmit(array $account, array $draft, string $country): array {
    masterFormValidate($draft,true);
    $private=masterOnboardingWithDraft($account['id'],static function(array &$state,string $directory)use(&$draft):array {
        masterBusinessBindDraft($state,$draft);
        masterPublicProfileMediaCheck($draft,$state['media']??[]);
        if (($draft['business']['recordVersion']??0)===1) {
            require_once __DIR__.'/master-registration-media.php';
            masterRegistrationMonogram($state,$directory,$draft);
        }
        return [['media'=>$state['media']??[],'companyId'=>$state['businessRecord']['id']??null],true];
    });
    $mediaSnapshot=$private['media'];
    $companyId=$private['companyId'];
    $draft['advertiserDetails']=advertiserDetailsValidate($draft['advertiserDetails'] ?? advertiserDetailsForOwner($account['id']));
    if (($draft['formVersion']??0)!==2) advertiserDetailsReady($draft['advertiserDetails']);
    if (($draft['terms']['accepted'] ?? false) !== true || ($draft['terms']['version'] ?? '') !== MASTER_REGISTRATION_TERMS) {
        throw new InvalidArgumentException('A csomagválasztás előtt fogadja el a kódexet és a csomag feltételeit.');
    }
    foreach (['companyName','taxNumber','registeredAddress'] as $field) {
        if (!is_string($draft['business'][$field] ?? null) || trim($draft['business'][$field]) === '') {
            throw new InvalidArgumentException('Hiányzó kötelező vállalkozási adat: ' . $field);
        }
    }
    $phones = array_merge($draft['business']['phones'] ?? [], [$draft['business']['officialPhone'] ?? '',$draft['business']['whatsapp'] ?? '', $draft['business']['viber'] ?? '']);
    $publicContacts=$draft['advertiserDetails']['contacts'] ?? [];
    $emailContact=array_filter($publicContacts,static fn($row)=>is_array($row)
        && ($row['consent'] ?? false)===true
        && (filter_var($row['email'] ?? '',FILTER_VALIDATE_EMAIL)
            || !empty($row['social'])
            || array_filter([$row['phone'] ?? '',$row['whatsapp'] ?? '',$row['viber'] ?? ''],static fn($v)=>is_string($v)&&$v!=='')));
    if (!array_filter($phones, static fn($phone)=>is_string($phone) && trim($phone) !== '') && !$emailContact) {
        throw new InvalidArgumentException('Adjon meg egy választott kapcsolati lehetőséget. Telefon helyett nyilvános e-mail is megadható.');
    }
    return registrationWithStore(static function (&$state) use ($account,$draft,$country,$mediaSnapshot,$companyId) {
        $id = $country . ':' . $account['id'];
        $previous = $state['applications'][$id] ?? [];
        if (($draft['formVersion']??0)===2 && ($previous['status']??'')==='approved') {
            if (!empty($previous['reviewPending'])) throw new InvalidArgumentException('A módosítás már ellenőrzésre vár.');
            $row=$previous;
            $row['pendingDraft']=$draft;
            if ($companyId!==null) $row['companyId']=$companyId;
            $row['pendingMediaSnapshot']=$mediaSnapshot;
            $row['reviewPending']=true;
            $row['revision']=(int)($row['revision']??0)+1;
            $row['updatedAt']=gmdate('c');
            $row['history'][]=['action'=>'submit-changes','at'=>gmdate('c')];
            $state['applications'][$id]=$row;
            registrationQueue($state,$row,'Szakmester.hu – hirdetésmódosítás ellenőrzésre beküldve',
                "A hirdetés módosítását megkaptuk. A korábbi jóváhagyott változat marad nyilvános az ellenőrzésig. A döntésről külön e-mailben értesítjük.");
            return [$row,true];
        }
        if (in_array($previous['status'] ?? '', ['approved','suspended','excluded'], true)) {
            throw new InvalidArgumentException('Ehhez a fiókhoz már elbírált kérelem tartozik. A csomagot csak a főadmin módosíthatja.');
        }
        if (($previous['status'] ?? '') === 'pending') throw new InvalidArgumentException('A kérelme már ellenőrzésre vár.');
        if (($draft['formVersion']??0)!==2 && ($state['giftUsed'][$country] ?? 0) < 600 && $draft['plan'] !== 'profi') {
            throw new InvalidArgumentException('Az ajándékkeret alatt csak a Profi csomag kérhető. Nagyobb csomaghoz keresse az üzemeltetőt.');
        }
        $row = ['id'=>$id,'ownerId'=>$account['id'],'email'=>$account['email'],'country'=>$country,
            'status'=>'pending','draft'=>$draft,'submittedDraft'=>$draft,'mediaSnapshot'=>$mediaSnapshot,'termsVersion'=>MASTER_REGISTRATION_TERMS,'termsAcceptedAt'=>gmdate('c'),
            'submittedAt'=>gmdate('c'),'revision'=>(int)($previous['revision'] ?? 0)+1,
            'history'=>$previous['history'] ?? [],'reason'=>'','fields'=>'','note'=>''];
        $row['history'][] = ['action'=>'submit','at'=>gmdate('c')];
        if ($companyId!==null) $row['companyId']=$companyId;
        $state['applications'][$id] = $row;
        registrationQueue($state,$row,'Szakmester.hu – hirdetés ellenőrzésre beküldve',
            "A nyilvános hirdetési adatlapot megkaptuk. A hirdetés jelenleg ellenőrzésre vár, még nem nyilvános. Az adminisztrátori döntés után külön értesítjük a publikálásról.\n\nSaját adatlap: https://www.szakmester.hu/mester-adatlap-feladas.php");
        return [$row,true];
    });
}

function registrationDate(string $value): DateTimeImmutable {
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value, new DateTimeZone('Europe/Vienna'));
    if (!$date || $date->format('Y-m-d') !== $value) throw new InvalidArgumentException('Érvényes lejárati dátum szükséges.');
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
        if (!isset($state['applications'][$id])) throw new InvalidArgumentException('A kérelem nem található.');
        $row = &$state['applications'][$id];
        if (isset($input['edit_version']) && (!is_string($input['edit_version'])
            || !hash_equals(hash('sha256',json_encode($row,JSON_THROW_ON_ERROR)),$input['edit_version'])))
            throw new InvalidArgumentException('A jelentkezés időközben változott. Frissítsen az elbírálás előtt.');
        if(isset($input['_expectedStatus']) && $row['status']!==$input['_expectedStatus'])throw new InvalidArgumentException('A kérelem állapota közben megváltozott.');
        $country = $row['country'];
        $today = new DateTimeImmutable('today', new DateTimeZone('Europe/Vienna'));
        if (in_array($action,['approve-gift','grant','approve-changes'],true)) {
            $candidate=$row['pendingDraft']??$row['draft'];
            masterFormValidate($candidate,true);
            if (isset($row['pendingDraft'])) {
                $row['draft']=$row['pendingDraft'];
                $row['mediaSnapshot']=$row['pendingMediaSnapshot']??$row['mediaSnapshot']??[];
                unset($row['pendingDraft'],$row['pendingMediaSnapshot']);
                $row['reviewPending']=false;
            }
        }
        if ($action === 'approve-gift') {
            if ($row['status'] === 'approved' && isset($row['giftGrantedAt'])) return [$row,false];
            if ($row['status'] !== 'pending') throw new InvalidArgumentException('Csak ellenőrzésre váró kérelem aktiválható.');
            $ownerInvite=$country==='HU'?huOwnerInvitation($state,(string)$row['email'],'master'):null;
            if($ownerInvite && isset($ownerInvite['activatedFor']) && $ownerInvite['activatedFor']!==$row['ownerId'])
                throw new InvalidArgumentException('Ezt a tulajdonosi meghívót már egy másik igazolt fiók aktiválta.');
            if (!$ownerInvite && ($state['giftUsed'][$country] ?? 0) >= 600) throw new InvalidArgumentException('Ebben az országban elfogyott a 600 ajándékcsomag.');
            if (($row['draft']['plan'] ?? '') !== 'profi') throw new InvalidArgumentException('Az ajándékcsomag csak Profi lehet.');
            if (!$ownerInvite) $state['giftUsed'][$country] = ($state['giftUsed'][$country] ?? 0)+1;
            $row['giftGrantedAt'] = gmdate('c');
            $row['package'] = ['tier'=>'profi','startsAt'=>$today->format('Y-m-d'),
                'endsAt'=>$ownerInvite?huOwnerGiftEnd($today):registrationGiftEnd($today),'gift'=>true];
            if ($ownerInvite) {
                $row['package']['source']='owner-invitation';
                $row['package']['trialMonths']=12;
                $state['ownerInvitations'][$ownerInvite['id']]['activatedFor']=$row['ownerId'];
                $state['ownerInvitations'][$ownerInvite['id']]['activatedAt']=gmdate('c');
            }
        } elseif ($action === 'approve-changes') {
            if ($row['status']!=='approved'||($row['draft']['plan']??'')!==($row['package']['tier']??''))
                throw new InvalidArgumentException('Csomagváltáshoz használja a külön csomagaktiválást.');
        } elseif ($action === 'grant') {
            if (!in_array($row['status'], ['pending','approved','suspended'], true)) throw new InvalidArgumentException('Ehhez az állapothoz nem adható csomag.');
            $tier = (string)($input['tier'] ?? '');
            if (!in_array($tier,['minimalista','profi','maximalista'],true)) throw new InvalidArgumentException('Ismeretlen csomag.');
            if (($row['draft']['formVersion']??0)===2) {
                $candidate=$row['draft'];$candidate['plan']=$tier;
                $row['draft']=masterOnboardingValidateDraft($candidate);
            }
            $end = registrationDate((string)($input['endsAt'] ?? ''));
            if ($end < $today) throw new InvalidArgumentException('A lejárat nem lehet múltbeli.');
            $row['package'] = ['tier'=>$tier,'startsAt'=>$row['package']['startsAt'] ?? $today->format('Y-m-d'),
                'endsAt'=>$end->format('Y-m-d'),'gift'=>$row['package']['gift'] ?? false,'manual'=>true];
        } elseif (in_array($action,['reject','suspend','exclude'],true)) {
            $reasons = registrationReasons()[$action === 'reject' ? 'registration' : 'conduct'];
            $key = (string)($input['reason'] ?? '');
            $note = trim((string)($input['note'] ?? ''));
            $fields = trim((string)($input['fields'] ?? ''));
            if (!isset($reasons[$key]) || $note === '' || mb_strlen($note)>3000
                || ($action === 'reject' && $fields === '') || mb_strlen($fields)>1000) {
                throw new InvalidArgumentException('Válasszon indokot, és írja le a konkrét hibát vagy szabályszegést. Elutasításkor az érintett mezőt is adja meg.');
            }
            if ($action === 'reject' && $row['status'] !== 'pending') throw new InvalidArgumentException('Csak függő kérelem utasítható el.');
            if ($action !== 'reject' && !in_array($row['status'],['approved','suspended'],true)) throw new InvalidArgumentException('Csak aktív vagy felfüggesztett tagságnál alkalmazható.');
            $row['status'] = ['reject'=>'rejected','suspend'=>'suspended','exclude'=>'excluded'][$action];
            $row['reason'] = $reasons[$key]; $row['fields'] = $fields; $row['note'] = $note;
        } else throw new InvalidArgumentException('Ismeretlen intézkedés.');
        if (in_array($action,['approve-gift','grant','approve-changes'],true)) {
            if (!isset($row['registrationNumber'])) {
                $key = $country==='HU' && ($row['draft']['formVersion']??0)===2
                    ? 'szakmester.hu-'.$today->format('Y-m-d')
                    : MASTER_REGISTRATION_PREFIXES[$country] . $today->format('ymd');
                $sequence = ($state['sequences'][$key] ?? 0)+1;
                $state['sequences'][$key] = $sequence;
                $row['registrationNumber'] = $key . '-' . str_pad((string)$sequence,3,'0',STR_PAD_LEFT);
            }
            $row['status'] = 'approved'; $row['reason']=''; $row['fields']=''; $row['note']='';
            $row['approvedAt'] = $row['approvedAt'] ?? gmdate('c');
        }
        $row['updatedAt'] = gmdate('c');
        $row['history'][] = ['action'=>$action,'at'=>gmdate('c'),'actor'=>$actor];
        $body = in_array($action,['approve-gift','grant','approve-changes'],true)
            ? "Átnéztük és elfogadtuk a regisztrációját.\nAzonosító: {$row['registrationNumber']}\nCsomag: {$row['package']['tier']}\nAktiválás: {$row['package']['startsAt']}\nLejárat: {$row['package']['endsAt']}\nA nyilvános hirdetéshez csak az Ön által megadott hirdetési adatok használhatók."
            : "A kérelem/tagság állapota: {$row['status']}\nIndok: {$row['reason']}\nÉrintett mezők: {$row['fields']}\nRészletek: {$row['note']}\n"
                . ($action === 'reject' ? 'A meglévő fiókjában javíthatja az adatokat és újraküldheti a kérelmet.' : 'Az indoklással kapcsolatban válaszolhat erre az értesítésre.');
        registrationQueue($state,$row,'Szakmester – regisztrációs értesítés',$body);
        return [$row,true];
    });
}

/** Claim with a lease; never hold the data lock during SMTP. Failed mail remains retryable. */
function registrationDeliverMail(int $limit = 20,?string $applicationId=null): array {
    $counts = ['sent'=>0,'failed'=>0];
    for ($i=0;$i<$limit;$i++) {
        $mail = registrationWithStore(static function (&$state)use($applicationId) {
            foreach ($state['outbox'] as &$entry) {
                if ($applicationId!==null&&($entry['applicationId']??'')!==$applicationId) continue;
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
            registrationQueue($state,$row,'Csomagja hamarosan lejár',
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
