<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('isAdmin') || !isAdmin() || !canDo('masters') || !defined('AUTH_COOKIE')) {
    http_response_code(403); exit('Csak a főadmin kezelheti a regisztrációkat.');
}
require_once __DIR__ . '/../php/master-registration-admin-core.php';
require_once __DIR__ . '/../php/master-sheet-admin.php';
if (!empty($mrRegistrationPrepared)) return;
$mrRegistrationPrepared=true;
$mrCsrf = hash_hmac('sha256', 'master-registration-review-v1', (string)($_COOKIE[AUTH_COOKIE] ?? ''));
$mrNotices=['draft-saved'=>'A javított adatokat elmentettük. Az eredeti beküldést megőriztük.',
    'mail-pending'=>'Az intézkedést elmentettük. Az értesítés küldése sikertelen volt; újraküldésre vár.',
    'mail-sent'=>'Az intézkedést elmentettük és az értesítést átadtuk a levélküldőnek.',
    'saved'=>'Az intézkedést elmentettük. Nem volt küldendő értesítés.'];
$masterRegistrationNotice = $mrNotices[(string)($_GET['mr-notice'] ?? '')] ?? '';
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && isset($_POST['mr-action'])) {
    try {
        if (!is_string($_POST['csrf_token'] ?? null) || !hash_equals($mrCsrf,$_POST['csrf_token'])) {
            throw new RuntimeException('A biztonsági azonosító lejárt. Frissítse az oldalt.');
        }
        $actor = (string)(getAuthUser()['username'] ?? 'főadmin');
        if ($_POST['mr-action'] === 'owner-invite') {
            $invitation=huOwnerInvitationRecord($_POST,$actor);
            if(($_POST['invite_send']??'')==='1'){
                require_once __DIR__.'/../php/email-registration-mailer.php';
                $link='https://www.szakmester.hu/registration.php?country=hu&role='.rawurlencode($invitation['role']);
                $offer=$invitation['role']==='master'
                    ? 'Tulajdonosi meghívás alapján 1 év ajándék Profi próbaidő jár, az adatlap jóváhagyásától és aktiválásától. Nincs automatikus fizetős hosszabbítás.'
                    : 'A munkakeresői és munkafeladói hirdetés nem jár le automatikusan. Saját fiókjában dönthet a hirdetés elrejtéséről, illetve a munka lezárásáról.';
                if(!emailRegistrationSend(['brand'=>'Szakmester.hu'],$invitation['email'],'Tulajdonosi meghívó – Szakmester.hu',
                    "A Szakmester.hu üzemeltetője meghívta Önt.\n\n".$offer."\n\nRegisztráljon azzal az e-mail-címmel, amelyre ezt a meghívót kapta:\n".$link."\n\nA meghívó nem hoz létre fiókot. E-mailes azonosítás és a nyilvános megjelenéshez jóváhagyás szükséges.")){
                    throw new RuntimeException('A meghívotti jogosultságot elmentettük, de a levelet nem sikerült átadni. Újabb mentéssel nem indul új próbaidő.');
                }
            }
        } elseif ($_POST['mr-action'] === 'send-reminders') {
            registrationScheduleExpiry();
        } elseif ($_POST['mr-action'] === 'save-draft') {
            if (!is_array($_POST['draft'] ?? null)) throw new InvalidArgumentException('A javított adatok hiányoznak.');
            registrationAdminSaveDraft((string)($_POST['id'] ?? ''),$_POST['draft'],
                (string)($_POST['edit_version'] ?? ''),(string)($_POST['admin_note'] ?? ''),$actor);
        } elseif (in_array($_POST['mr-action'],['mark-payment','extend-months','save-billing-template','notify-billing'],true)) {
            masterSheetAdminAction((string)($_POST['id']??''),(string)$_POST['mr-action'],$_POST,$actor);
        } else {
            registrationReview((string)($_POST['id'] ?? ''),(string)$_POST['mr-action'],$_POST,$actor);
        }
        if (in_array($_POST['mr-action'],['save-draft','mark-payment','extend-months','save-billing-template','notify-billing'],true)) {
            $notice=$_POST['mr-action']==='save-draft'?'draft-saved':'saved';
        } else {
            $delivery = registrationDeliverMail();
            $notice=$delivery['failed'] ? 'mail-pending' : ($delivery['sent'] ? 'mail-sent' : 'saved');
        }
        $masterRegistrationNotice=$mrNotices[$notice];
        if (!headers_sent()) {
            $redirect=['tab'=>'master-registration'];
            foreach(['mr-id','mr-name','mr-from','mr-to','mr-sort','mr-country','mr-status','mr-tier'] as $key)
                if(is_string($_GET[$key] ?? null)) $redirect[$key]=$_GET[$key];
            if (isset($_POST['id'])&&$_POST['id']!=='') $redirect['mr-id']=(string)$_POST['id'];
            $redirect['mr-notice']=$notice;
            header('Location: ?'.http_build_query($redirect),true,303); exit;
        }
    } catch (Throwable $error) { $masterRegistrationNotice = $error->getMessage(); }
}
$masterRegistrationRows = registrationWithStore(static fn(&$state)=>[
    array_map(static fn(array $row): array => ['application'=>$row] + $row, array_values($state['applications'])),
    false,
]);
foreach ($masterRegistrationRows as &$registrationRow) {
    $registrationRow['media']=registrationAdminMedia($registrationRow['application']);
}
unset($registrationRow);
$mrDetail = null;
if (is_string($_GET['mr-id'] ?? null) && $_GET['mr-id'] !== '') {
    $row=registrationWithStore(static fn(&$state)=>[$state['applications'][$_GET['mr-id']] ?? null,false]);
    if (is_array($row)) $mrDetail=registrationAdminDetail($row);
    else $masterRegistrationNotice='A kiválasztott adatlap nem található.';
}
