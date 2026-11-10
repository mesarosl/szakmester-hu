<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-live-launch.php';
require_once __DIR__ . '/registration-access-gate.php';

require_once __DIR__ . '/master-onboarding-core.php';
require_once __DIR__ . '/master-registration-core.php';
require_once __DIR__ . '/image-upload-context.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');

function masterOnboardingJson(int $status, array $data): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
function masterOnboardingMediaList(array $media): array
{
    return array_map(static fn(array $item): array => [
        'id' => $item['id'], 'kind' => $item['kind'],
        'filename' => basename($item['file']),
        'filenamePending' => ($item['namingPending'] ?? false) || !str_contains($item['file'], '/'),
        'url' => '/php/master-onboarding.php?action=media&id=' . rawurlencode($item['id']),
    ], array_values($media));
}

try {
    if (!workerAccountIsHttps() || !workerAccountStartSession()) {
        masterOnboardingJson(503, ['error' => 'A biztonságos űrlapszolgáltatás csak az éles HTTPS-oldalon érhető el. Az előnézet nem ment adatot.']);
    }
    $action = is_string($_GET['action'] ?? null) ? $_GET['action'] : 'status';
    $account = huLiveLaunchEnabled() ? huLiveLaunchAccount(['master','worker','megrendelo']) : workerCurrentAccount('master');
    if ($action === 'status' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $saved = $account ? masterOnboardingWithDraft($account['id'], static fn(array &$state): array => [$state, false]) : ['draft' => null, 'media' => []];
        if($account && is_array($saved['draft']??null) && !array_key_exists('advertiserDetails',$saved['draft'])) {
            $saved['draft']['advertiserDetails']=advertiserDetailsForOwner($account['id']);
        }
        masterOnboardingJson(200, [
            'csrfToken' => $_SESSION['worker_csrf'], 'account' => $account,
            'draft' => $saved['draft'], 'media' => masterOnboardingMediaList($saved['media']),
            'businessVersion'=>masterBusinessVersion($saved),'businessSavedAt'=>$saved['businessRecord']['savedAt']??null,
            'companyId'=>$saved['businessRecord']['id']??null,
            'application' => $account ? registrationApplication($account['id'], registrationCountry()) : null,
            'access' => $account && huLiveLaunchEnabled() ? (static function()use($account) {
                require_once __DIR__.'/account-package-access.php';
                return huAccountPackageAccess($account);
            })() : null,
            'campaign' => registrationCampaign(registrationCountry(),$account),
            'publicationPaused' => !huLiveLaunchEnabled(),
            'imageUploadAvailable' => function_exists('imagewebp'),
        ]);
    }
    if ($action === 'media' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        if ($account === null) masterOnboardingJson(401, ['error' => 'A képek megtekintéséhez be kell jelentkezni.']);
        $id = is_string($_GET['id'] ?? null) ? $_GET['id'] : '';
        $found = masterOnboardingWithDraft($account['id'], static function (array &$state, string $dir) use ($id): array {
            foreach ($state['media'] as $item) if ($item['id'] === $id) return [$dir . '/' . $item['file'], false];
            return [null, false];
        });
        if (!$found || !is_file($found)) masterOnboardingJson(404, ['error' => 'A kép nem található.']);
        header('Content-Type: image/webp');
        header('Content-Disposition: inline; filename="' . basename($found) . '"');
        readfile($found);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') masterOnboardingJson(405, ['error' => 'POST kérés szükséges.']);
    if (!workerAccountSameOriginRequest()) masterOnboardingJson(403, ['error' => 'Csak azonos webhelyről indított kérés engedélyezett.']);
    $multipart = $action === 'upload';
    if (!$multipart && !str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
        masterOnboardingJson(415, ['error' => 'JSON kérés szükséges.']);
    }
    if ($multipart) {
        $request = $_POST;
    } else {
        $raw = file_get_contents('php://input', false, null, 0, 130001);
        if (!is_string($raw) || strlen($raw) > 130000) masterOnboardingJson(413, ['error' => 'Túl nagy kérés.']);
        $request = json_decode($raw, true);
    }
    if (!is_array($request) || !is_string($request['csrfToken'] ?? null) || !workerValidCsrf($request['csrfToken'])) {
        masterOnboardingJson(403, ['error' => 'A munkamenet lejárt. Frissítse az oldalt.']);
    }
    $ip = workerAccountRequestIp();
    if ($ip === null) masterOnboardingJson(403, ['error' => 'A kérés nem azonosítható.']);

    if ($action === 'start') {
        $email = workerAccountNormalizeEmail($request['email'] ?? null);
        if ($email === null) masterOnboardingJson(422, ['error' => 'Adjon meg érvényes e-mail-címet.']);
        $host = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
        if (!in_array($host, ['szakmester.hu', 'www.szakmester.hu'], true)) {
            masterOnboardingJson(503, ['error' => 'Regisztrációs levél csak a szakmester.hu éles oldaláról küldhető.']);
        }
        require_once __DIR__ . '/video/autoload.php';
        $registrationContext = \Szakmester\Video\DomainContext::request();
        $token = workerAccountNewOpaqueToken();
        $result = workerAccountWithStore(static function (array &$state) use ($email, $ip, $token, $registrationContext): array {
            if (!workerAccountConsumeLimit($state, 'master-start-ip', $ip, 3, 3600)
                || !workerAccountConsumeLimit($state, 'master-start-email', $email, 3, 3600)) {
                return [['limited' => true], true];
            }
            $existing = workerAccountFindByEmail($state, $email);
            if ($existing !== null) {
                if (($existing['onboardingPending'] ?? false) !== true || ($existing['verified'] ?? false) === true) {
                    return [['send' => false], true];
                }
                $index = $existing['_index'];
            } else {
                if (count($state['accounts']) >= 50000) return [['full' => true], true];
                $index = count($state['accounts']);
                $state['accounts'][] = [
                    'id' => bin2hex(random_bytes(16)), 'role' => 'master', 'verified' => false,
                    'originDomain' => $registrationContext->domain, 'country' => $registrationContext->country,
                    'sessionVersion' => 1, 'email' => $email, 'firstName' => '', 'lastName' => '',
                    'phone' => '', 'county' => '', 'city' => '',
                    'passwordHash' => password_hash(workerAccountNewOpaqueToken(), PASSWORD_DEFAULT),
                    'verificationTokenHash' => null, 'verificationExpiresAt' => null,
                    'resetTokenHash' => null, 'resetExpiresAt' => null,
                    'onboardingPending' => true, 'createdAt' => gmdate('c'),
                ];
            }
            $state['accounts'][$index]['onboardingTokenHash'] = workerAccountTokenHash($token);
            $state['accounts'][$index]['onboardingExpiresAt'] = time() + WORKER_ACCOUNT_VERIFY_TTL;
            $state['accounts'][$index]['updatedAt'] = gmdate('c');
            return [['send' => true], true];
        });
        if (!is_array($result) || !is_array($result[0] ?? null)) throw new RuntimeException('A fiók biztonságos tárolása nem érhető el.');
        $outcome = $result[0];
        if ($outcome['limited'] ?? false) masterOnboardingJson(429, ['error' => 'Túl sok kérés. Próbálja később.']);
        if ($outcome['full'] ?? false) throw new RuntimeException('A fióktárhely megtelt.');
        if ($outcome['send'] ?? false) {
            $url = 'https://' . $host . '/regisztracio/mester?master_start=' . rawurlencode($token);
            if (!workerAccountMail($email, 'Szakmester.hu – regisztrációs hivatkozás',
                "A szakemberi regisztráció folytatásához nyissa meg a következő hivatkozást:\n\n" . $url .
                "\n\nA link 48 óráig és egyszer használható. Ezután felhasználónevet és jelszót hozhat létre. A hirdetés közzététele jelenleg szünetel. Ha nem Ön kérte, hagyja figyelmen kívül a levelet.")) {
                masterOnboardingJson(503, ['error' => 'A regisztrációs levelet nem sikerült elküldeni. Kérjen később új hivatkozást.']);
            }
        }
        masterOnboardingJson(200, ['message' => 'Ha ezzel a címmel új szakemberi fiók hozható létre, elküldtük a regisztrációs linket. Meglévő fiókkal használja a belépést vagy a jelszó-megújítást.']);
    }
    if ($action === 'complete') {
        $token = $request['token'] ?? '';
        $username = is_string($request['username'] ?? null) ? trim($request['username']) : '';
        $password = workerAccountValidatePassword($request['password'] ?? null);
        if (!is_string($token) || preg_match('/^[a-f0-9]{64}$/D', $token) !== 1
            || preg_match('/^[\p{L}\p{N}_.-]{3,40}$/uD', $username) !== 1
            || $password === null || ($request['passwordConfirm'] ?? null) !== $password) {
            masterOnboardingJson(422, ['error' => 'Érvényes link, 3–40 karakteres felhasználónév és két azonos, legalább 12 karakteres jelszó szükséges.']);
        }
        $hash = password_hash($password, PASSWORD_DEFAULT);
        if (!is_string($hash)) throw new RuntimeException('A jelszó biztonságos mentése nem sikerült.');
        $result = workerAccountWithStore(static function (array &$state) use ($ip, $token, $username, $hash): array {
            if (!workerAccountConsumeLimit($state, 'master-complete-ip', $ip, 15, 3600)) return [['limited' => true], true];
            $found = null;
            foreach ($state['accounts'] as $index => $row) {
                if (($row['onboardingPending'] ?? false) === true
                    && is_string($row['onboardingTokenHash'] ?? null)
                    && hash_equals($row['onboardingTokenHash'], workerAccountTokenHash($token))
                    && ($row['onboardingExpiresAt'] ?? 0) > time()) $found = $index;
            }
            if ($found === null) return [['error' => 'A regisztrációs hivatkozás hibás, lejárt vagy már felhasznált.'], true];
            foreach ($state['accounts'] as $row) {
                if (isset($row['username']) && mb_strtolower($row['username']) === mb_strtolower($username)) {
                    return [['error' => 'Ez a felhasználónév már foglalt.'], true];
                }
            }
            $row = &$state['accounts'][$found];
            $row['username'] = $username;
            $row['firstName'] = $username;
            $row['passwordHash'] = $hash;
            $row['verified'] = true;
            $row['onboardingPending'] = false;
            $row['onboardingTokenHash'] = null;
            $row['onboardingExpiresAt'] = null;
            $row['updatedAt'] = gmdate('c');
            return [['id' => $row['id'], 'sessionVersion' => $row['sessionVersion']], true];
        });
        if (!is_array($result) || !is_array($result[0] ?? null)) throw new RuntimeException('A fiók mentése nem sikerült.');
        $outcome = $result[0];
        if ($outcome['limited'] ?? false) masterOnboardingJson(429, ['error' => 'Túl sok kísérlet.']);
        if (isset($outcome['error'])) masterOnboardingJson(422, ['error' => $outcome['error']]);
        if (!workerAccountRotateSession($outcome['id'], $outcome['sessionVersion'])) throw new RuntimeException('A belépés nem sikerült. Használja az e-mail-címét és új jelszavát a belépéshez.');
        masterOnboardingJson(200, ['account' => workerCurrentAccount('master'), 'csrfToken' => $_SESSION['worker_csrf']]);
    }
    if (in_array($action, ['login', 'logout', 'reset-request', 'reset-confirm', 'reset'], true)) {
        require __DIR__ . '/master-account-sheet.php';
        exit;
    }
    if ($account === null) masterOnboardingJson(401, ['error' => 'A mentéshez ellenőrzött szakemberi fiókkal kell belépni.']);
    $rate = workerAccountWithStore(static function (array &$state) use ($account): array {
        return [workerAccountConsumeLimit($state, 'master-onboarding-write', $account['id'], 120, 3600), true];
    });
    if (!is_array($rate) || ($rate[0] ?? false) !== true) {
        masterOnboardingJson(429, ['error' => 'Túl sok mentési vagy képfeltöltési kérés. Próbálja később.']);
    }
    require __DIR__.'/master-form-actions.php';
    if ($action === 'business') {
        $result=masterOnboardingWithDraft($account['id'],static function(array &$state)use($request):array {
            return [masterBusinessSave($state,$request),true];
        });
        masterOnboardingJson(200,$result);
    }
    if ($action === 'submit') {
        $draft = masterOnboardingValidateDraft($request['draft'] ?? null);
        if (!array_key_exists('advertiserDetails',$draft)) $draft['advertiserDetails']=advertiserDetailsForOwner($account['id']);
        masterOnboardingWithDraft($account['id'], static function (&$state) use (&$draft) {
            masterBusinessBindDraft($state,$draft);
            masterPublicProfileMediaCheck($draft,$state['media']??[]);
            $state['draft'] = $draft; $state['savedAt'] = gmdate('c');
            return [true,true];
        });
        $application = registrationSubmit($account, $draft, registrationCountry());
        $mail=registrationDeliverMail(1,$application['id']);
        masterOnboardingJson(200, ['application'=>$application, 'draft'=>$draft,
            'mail'=>$mail,'message'=>'A kérelmet beküldtük ellenőrzésre. A csomag csak a főadmin jóváhagyása után aktiválódik.']);
    }
    if ($action === 'draft') {
        $draft = masterOnboardingValidateDraft($request['draft'] ?? null);
        if (!array_key_exists('advertiserDetails',$draft)) $draft['advertiserDetails']=advertiserDetailsForOwner($account['id']);
        masterOnboardingWithDraft($account['id'], static function (array &$state) use (&$draft): array {
            masterBusinessBindDraft($state,$draft);
            masterPublicProfileMediaCheck($draft,$state['media']??[]);
            $state['draft'] = $draft;
            $state['savedAt'] = gmdate('c');
            return [true, true];
        });
        $videoRequests = [];
        $videoWarning = null;
        if (($draft['video']['mediaConsent'] ?? false) === true) {
            try {
                require_once __DIR__ . '/video/autoload.php';
                $context = \Szakmester\Video\DomainContext::request();
                $repository = new \Szakmester\Video\VideoRepository(workerAccountStorageDirectory() . '/video-jobs');
                $videoRequests = (new \Szakmester\Video\VideoJobService($repository))->enqueueSavedProfiles($account['id'], $context);
                $draft = masterOnboardingWithDraft($account['id'], static fn(&$state) => [$state['draft'], false]);
            } catch (Throwable) {
                $videoWarning = 'A piszkozatot elmentettük, de a privát videó feldolgozását nem sikerült elindítani.';
                error_log('Private video queue unavailable after a successful draft save');
            }
        }
        masterOnboardingJson(200, ['draft' => $draft, 'videoRequests' => $videoRequests, 'videoWarning' => $videoWarning,
            'message' => 'Az űrlap piszkozatát privát módon elmentettük. Nem publikáltunk hirdetést és nem aktiváltunk csomagot.']);
    }
    if ($action === 'upload') {
        $file = $_FILES['file'] ?? null;
        $kind = $request['kind'] ?? '';
        if (!in_array($kind, ['logo', 'photo','storefront'], true) || !is_array($file) || ($file['error'] ?? -1) !== UPLOAD_ERR_OK
            || ($file['size'] ?? 0) > 8 * 1024 * 1024 || !is_uploaded_file($file['tmp_name'] ?? '')) {
            masterOnboardingJson(422, ['error' => 'Legfeljebb 8 MB-os JPEG-, PNG- vagy WebP-képet töltsön fel.']);
        }
        $dimensions = @getimagesize($file['tmp_name']);
        if (!$dimensions || !in_array($dimensions['mime'] ?? '', ['image/jpeg','image/png','image/webp'],true)) {
            throw new InvalidArgumentException('JPEG-, PNG- vagy WebP-képet töltsön fel.');
        }
        $webp = ImageOptimizer::encode($file['tmp_name'],8388608,24000000,1200);
        $metadata = json_decode((string)($request['imageMetadata'] ?? '{}'), true);
        if (!is_array($metadata)) throw new InvalidArgumentException('Invalid image metadata.');
        $context = imageUploadContext($metadata, 'master');
        $media = masterOnboardingWithDraft($account['id'], static function (array &$state, string $directory) use ($kind, $webp, $context): array {
                $count = count(array_filter($state['media'], static fn(array $row): bool => $row['kind'] === $kind));
                // Registration allows eight reference photos, plus one separately counted logo.
                if ($count >= ($kind === 'photo' ? 8 : 1)) throw new InvalidArgumentException('Legfeljebb 8 referenciafotó, 1 külön logó és 1 üzletfotó adható meg. A meglévő képeket nem töröltük.');
                $id = bin2hex(random_bytes(16));
                $filename = $id . '.webp';
                if ($context !== null) {
                    if (!mkdir($directory . '/' . $id, 0700)) throw new RuntimeException('A privát képmappa nem hozható létre.');
                    $filename = $id . '/' . ImageOptimizer::filename('master', $context);
                }
                if (file_put_contents($directory . '/' . $filename, $webp) !== strlen($webp)) throw new RuntimeException('A kép mentése nem sikerült.');
                chmod($directory . '/' . $filename, 0600);
                $state['media'][] = ['id' => $id, 'kind' => $kind, 'file' => $filename];
                return [$state['media'], true];
            });
        masterOnboardingJson(200, ['media' => masterOnboardingMediaList($media)]);
    }
    if ($action === 'remove') {
        $id = is_string($request['id'] ?? null) ? $request['id'] : '';
        $approved=registrationApplication($account['id'],registrationCountry());
        $preserveApprovedFile=false;
        if (in_array($approved['status']??'',['pending','approved'],true))
            foreach (array_merge($approved['mediaSnapshot']??[],$approved['pendingMediaSnapshot']??[]) as $image)
            if (($image['id']??'')===$id) $preserveApprovedFile=true;
        $removedFile = null;
        $media = masterOnboardingWithDraft($account['id'], static function (array &$state, string $directory) use ($id, &$removedFile): array {
            foreach ($state['media'] as $index => $row) {
                if ($row['id'] === $id) {
                    $removedFile = $row['file'];
                    // Delete membership atomically first; orphaned private bytes are harmless.
                    unset($state['media'][$index]);
                    $state['media'] = array_values($state['media']);
                    return [$state['media'], true];
                }
            }
            throw new InvalidArgumentException('A kép nem tartozik ehhez a fiókhoz.');
        });
        $directory = masterOnboardingDirectory($account['id']);
        if (!$preserveApprovedFile && preg_match('/^[a-f0-9]{32}$/D', $id) === 1 && is_string($removedFile)) {
            @unlink($directory . '/' . $removedFile);
            @rmdir($directory . '/' . $id);
        }
        masterOnboardingJson(200, ['media' => masterOnboardingMediaList($media)]);
    }
    masterOnboardingJson(404, ['error' => 'Ismeretlen űrlapművelet.']);
} catch (MasterBusinessConflict $error) {
    masterOnboardingJson(409,['error'=>$error->getMessage()]);
} catch (InvalidArgumentException $error) {
    masterOnboardingJson(422, ['error' => $error->getMessage()]);
} catch (Throwable $error) {
    error_log('Master onboarding operation failed: ' . get_class($error));
    masterOnboardingJson(503, ['error' => 'A biztonságos űrlapszolgáltatás jelenleg nem érhető el. Nem állítjuk, hogy a művelet sikerült. Próbálja újra később.']);
}