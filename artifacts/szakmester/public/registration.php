<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
$registrationStyleNonce=base64_encode(random_bytes(18));

/* OWNER_SECTION_REVIEW */
ob_start(static function(string $html):string {
 if(stripos($html,"</body>")===false||str_contains($html,"data-section-review-loader"))return $html;
 $tag='<script defer data-section-review-loader src="/js/section-review.js?v=hu-labels-off-20261102"></script>';
 return str_ireplace("</body>",$tag."</body>",$html);
});
require_once __DIR__.'/php/email-registration-context.php';
try {$context=emailRegistrationContext();$copy=emailRegistrationCopy($context['locale']);}
catch(Throwable $e){http_response_code(404);exit;}
if(!empty($context['countryNotice'])) {
    $redirectQuery=$_GET;
    $redirectQuery['country']=$context['country'];
    $redirectQuery['country_notice']=$context['countryNotice'];
    header('Cache-Control: no-store, private');
    header('Location: /registration.php?'.http_build_query($redirectQuery), true, 302);
    exit;
}
if($context['country']==='hu') {
    $rawRole=isset($_GET['role']) && is_string($_GET['role']) ? trim($_GET['role']) : '';
    $invalidRole='';
    if($rawRole==='' || $rawRole==='master' || $rawRole==='mester') {
        $role='master';
    } elseif(in_array($rawRole,['worker','megrendelo'],true)) {
        $role=$rawRole;
    } else {
        $role='master';
        $invalidRole=substr(preg_replace('/[^a-zA-Z0-9_-]/', '', $rawRole), 0, 40);
    }
    $countryNotice=isset($_GET['country_notice']) && is_string($_GET['country_notice'])
        ? substr(preg_replace('/[^a-zA-Z0-9_-]/', '', trim($_GET['country_notice'])), 0, 24)
        : '';
    header('Cache-Control: no-store, private');
    header('Referrer-Policy: no-referrer');
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    require __DIR__.'/registration-hu.php';
    exit;
}
header('Cache-Control: no-store, private');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'nonce-{$registrationStyleNonce}'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
$esc=static fn(string $value):string=>htmlspecialchars($value,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
$role=$_GET['role'] ?? 'master';
if(!is_string($role)||!in_array($role,['master','worker','megrendelo'],true))$role='master';
$roles=['master'=>1,'worker'=>2,'megrendelo'=>3];
$masterGreen=$context['country']==='hu'&&$role==='master';
$home=$context['prefix'].'/';
$privacy=['hu'=>'adatvedelem','de'=>'datenschutz','ro'=>'confidentialitate','pl'=>'polityka-prywatnosci','nl'=>'privacy','hr'=>'privatnost','sl'=>'zasebnost','sr'=>'privatnost','bs'=>'privatnost','mk'=>'privatnost','sr-Cyrl'=>'privatnost'][$context['locale']];
if($context['locale']==='de')$privacy='rechtliches/datenschutz';
$detailRoutes=['hu'=>'regisztracio/mester','ro'=>'inregistrare/meserias','pl'=>'rejestracja/fachowiec','nl'=>'registratie/vakman','de'=>'registrierung/handwerker','hr'=>'registracija/majstor','sl'=>'registracija/majstor','sr'=>'registracija/majstor','bs'=>'registracija/majstor','mk'=>'registracija/majstor','sr-Cyrl'=>'registracija/majstor'];
$detailLabels=['hu'=>'Részletes mesteradatlap és csomagok','ro'=>'Profil profesional detaliat și pachete','pl'=>'Szczegółowy profil fachowca i pakiety','nl'=>'Uitgebreid vakmanprofiel en pakketten','de'=>'Ausführliches Fachbetriebsprofil und Pakete','hr'=>'Detaljan profil majstora i paketi','sl'=>'Podroben profil mojstra in paketi','sr'=>'Detaljan profil majstora i paketi','bs'=>'Detaljan profil majstora i paketi','mk'=>'Детален профил на мајстор и пакети','sr-Cyrl'=>'Детаљан профил мајстора и пакети'];
$privateBirth=[
'hu'=>['Születési dátum (privát)','Csak az életkor jelenhet meg nyilvánosan, években. A születési dátum soha nem nyilvános.'],
'de'=>['Geburtsdatum (privat)','Öffentlich wird höchstens das Alter in Jahren angezeigt. Das Geburtsdatum bleibt immer privat.'],
'ro'=>['Data nașterii (privată)','Public poate apărea doar vârsta în ani. Data nașterii nu este niciodată publică.'],
'pl'=>['Data urodzenia (prywatna)','Publicznie może być widoczny wyłącznie wiek w latach. Data urodzenia nigdy nie jest publiczna.'],
'nl'=>['Geboortedatum (privé)','Alleen de leeftijd in jaren kan openbaar worden getoond. De geboortedatum blijft altijd privé.'],
'hr'=>['Datum rođenja (privatno)','Javno se može prikazati samo dob u godinama. Datum rođenja nikada nije javan.'],
'sl'=>['Datum rojstva (zasebno)','Javno je lahko prikazana samo starost v letih. Datum rojstva ni nikoli javen.'],
'sr'=>['Datum rođenja (privatno)','Javno može biti prikazana samo starost u godinama. Datum rođenja nikada nije javan.'],
'bs'=>['Datum rođenja (privatno)','Javno se može prikazati samo dob u godinama. Datum rođenja nikada nije javan.'],
'cnr'=>['Datum rođenja (privatno)','Javno se može prikazati samo starost u godinama. Datum rođenja nikada nije javan.'],
'mk'=>['Датум на раѓање (приватен)','Јавно може да се прикаже само возраста во години. Датумот на раѓање никогаш не е јавен.'],
'sr-Cyrl'=>['Датум рођења (приватно)','Јавно може бити приказана само старост у годинама. Датум рођења никада није јаван.'],
'it'=>['Data di nascita (privata)','Pubblicamente può essere mostrata solo l’età in anni. La data di nascita non è mai pubblica.'],
'tr'=>['Doğum tarihi (gizli)','Herkese açık olarak yalnızca yaşınız yıl olarak gösterilebilir. Doğum tarihi hiçbir zaman yayımlanmaz.'],
'fr'=>['Date de naissance (privée)','Seul l’âge en années peut être affiché publiquement. La date de naissance ne l’est jamais.'],
'es'=>['Fecha de nacimiento (privada)','Solo puede mostrarse públicamente la edad en años. La fecha de nacimiento nunca es pública.'],
'pt'=>['Data de nascimento (privada)','Apenas a idade em anos pode ser pública. A data de nascimento nunca é pública.'],
'bg'=>['Дата на раждане (лична)','Публично може да се показва само възрастта в години. Датата на раждане никога не е публична.'],
'el'=>['Ημερομηνία γέννησης (ιδιωτική)','Δημόσια μπορεί να εμφανίζεται μόνο η ηλικία σε έτη. Η ημερομηνία γέννησης δεν είναι ποτέ δημόσια.'],
'da'=>['Fødselsdato (privat)','Kun alder i år kan vises offentligt. Fødselsdatoen er aldrig offentlig.'],
'uk'=>['Дата народження (приватна)','Публічно може відображатися лише вік у роках. Дата народження ніколи не є публічною.'],
'ru'=>['Дата рождения (приватная)','Публично может отображаться только возраст в годах. Дата рождения никогда не публикуется.'],
'ar'=>['تاريخ الميلاد (خاص)','يمكن عرض العمر بالسنوات فقط. تاريخ الميلاد غير عام مطلقًا.'],
'en'=>['Date of birth (private)','Only age in years may be shown publicly. Your date of birth is never public.'],
][$context['locale']] ?? ['Date of birth (private)','Only age in years may be shown publicly. Your date of birth is never public.'];
$usernamePrivate=[
'hu'=>'Ez csak a privát belépési azonosítója, nem nyilvános név.','de'=>'Dies ist nur Ihr privater Anmeldename, kein öffentlicher Name.','ro'=>'Acesta este doar identificatorul privat de autentificare, nu un nume public.','pl'=>'To wyłącznie prywatny identyfikator logowania, nie nazwa publiczna.','nl'=>'Dit is alleen uw privé-inlognaam, geen openbare naam.','hr'=>'Ovo je samo vaše privatno korisničko ime za prijavu, a ne javno ime.','sl'=>'To je samo vaše zasebno uporabniško ime za prijavo, ne javno ime.','sr'=>'Ovo je samo vaše privatno korisničko ime za prijavu, a ne javno ime.','bs'=>'Ovo je samo vaše privatno korisničko ime za prijavu, a ne javno ime.','cnr'=>'Ovo je samo vaše privatno korisničko ime za prijavu, a ne javno ime.','mk'=>'Ова е само вашето приватно корисничко име за најава, не јавно име.','sr-Cyrl'=>'Ово је само ваше приватно корисничко име за пријаву, а не јавно име.','it'=>'È solo il tuo nome utente privato per accedere, non un nome pubblico.','en'=>'This is your private login identifier, not a public name.','tr'=>'Bu yalnızca özel oturum açma kullanıcı adınızdır, herkese açık ad değildir.','fr'=>'Il s’agit de votre identifiant de connexion privé, pas d’un nom public.','es'=>'Este es tu identificador privado de acceso, no un nombre público.','pt'=>'Este é o seu identificador privado de acesso, não um nome público.','bg'=>'Това е вашето лично потребителско име за вход, а не публично име.','el'=>'Αυτό είναι το ιδιωτικό όνομα σύνδεσής σας, όχι δημόσιο όνομα.','da'=>'Dette er dit private login-id, ikke et offentligt navn.','uk'=>'Це ваш приватний ідентифікатор для входу, а не публічне ім’я.','ru'=>'Это ваш личный логин, а не публичное имя.','ar'=>'هذا معرّف تسجيل الدخول الخاص بك، وليس اسمًا عامًا.'
][$context['locale']] ?? 'This is your private login identifier, not a public name.';
$details='/#'.$context['prefix'].'/'.$detailRoutes[$context['locale']].'?view=details'.($context['locale']==='sr-Cyrl'?'&script=cyr':'');
if($context['country']==='hu')$details='/mester-adatlap-feladas.php';
$notOpen=[
 'hu'=>'A levélkézbesítés ellenőrzése folyamatban van. Új regisztráció még nem indítható.',
 'de'=>'Die E-Mail-Zustellung wird geprüft. Neue Registrierungen sind noch nicht freigeschaltet.',
 'ro'=>'Livrarea mesajelor este în curs de verificare. Înregistrările noi nu sunt încă deschise.',
 'pl'=>'Dostarczanie wiadomości jest sprawdzane. Nowe rejestracje nie są jeszcze dostępne.',
 'nl'=>'De e-mailbezorging wordt gecontroleerd. Nieuwe registraties zijn nog niet geopend.',
 'hr'=>'Provjera dostave e-pošte je u tijeku. Nova registracija još nije otvorena.',
 'sl'=>'Dostava e-pošte se preverja. Nova registracija še ni odprta.',
 'sr'=>'Provera isporuke e-pošte je u toku. Nova registracija još nije otvorena.',
 'bs'=>'Provjera dostave e-pošte je u toku. Nova registracija još nije otvorena.',
 'mk'=>'Доставата на е-пошта се проверува. Новата регистрација сè уште не е отворена.',
 'sr-Cyrl'=>'Провера испоруке е-поште је у току. Нова регистрација још није отворена.',
][$context['locale']];
?><!doctype html>
<html lang="<?= $esc($context['locale']) ?>"><head><meta charset="UTF-8"><meta name="registration-style-nonce" content="<?= $esc($registrationStyleNonce) ?>"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title><?= $esc($copy[0].' | '.$context['brand']) ?></title><link rel="stylesheet" href="/css/email-registration.css?v=fluid-layout-a474f2f8c53c"><link rel="stylesheet" href="/css/advertiser-details-v1.css?v=2"><script defer src="/js/email-registration-form.js?v=csrf-recovery-4b757aaa5ad5"></script><script defer src="/js/advertiser-details-v1.js?v=owner-private-schedule-20261102"></script><script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=registration-csp-20261102"></script>
<?php if($masterGreen):?><link rel="stylesheet" href="/css/master-registration-entry-green-v1.css?v=1"><?php endif;?>
</head>
<body<?= $masterGreen?' data-registration-theme="master-green"':'' ?>><header><a href="<?= $esc($home) ?>" class="brand"><?= $esc($context['brand']) ?></a><a href="<?= $esc($home) ?>"><?= $esc($copy[12]) ?></a></header>
<main data-email-registration data-country="<?= $esc($context['country']) ?>" data-role="<?= $esc($role) ?>" data-not-open="<?= $esc($notOpen) ?>">
<h1><?= $esc($copy[0]) ?></h1><p><?= $esc($copy[13]) ?></p>
<nav aria-label="<?= $esc($copy[0]) ?>"><?php foreach($roles as $key=>$index):?><a <?= $role===$key?'aria-current="page"':'' ?> href="?<?= $esc(http_build_query(['country'=>$context['country'],'role'=>$key,'script'=>$_GET['script'] ?? ''])) ?>"><?= $esc($copy[$index]) ?></a><?php endforeach;?></nav>
<?php if(count($context['markets'])>1):?><div class="markets"><?php foreach($context['markets'] as $key=>$value):?><a href="?<?= $esc(http_build_query(['country'=>$key,'role'=>$role])) ?>"><?= $esc($value[2]) ?></a><?php endforeach;?></div><?php endif;?>
<h2><?= $esc($copy[$roles[$role]]) ?> · <?= $esc($context['name']) ?></h2>
<div id="registration-status" role="status" aria-live="polite"></div>
<form id="registration-form">
<label id="email-field"><?= $esc($copy[5]) ?><input type="email" name="email" autocomplete="email" required maxlength="200"></label>
<label id="username-field" hidden><?= $esc($copy[8]) ?><input name="username" autocomplete="username" minlength="2" maxlength="60"><small><?= $esc($usernamePrivate) ?></small></label>
<label id="password-field" hidden><?= $esc($copy[9]) ?><input type="password" name="password" autocomplete="new-password" minlength="12" maxlength="200"></label>
<label id="confirm-field" hidden><?= $esc($copy[21]) ?><input type="password" name="confirm" autocomplete="new-password" minlength="12" maxlength="200"></label>
<?php if(in_array($role,['master','worker'],true)): ?><label id="birth-field" hidden><?= $esc($privateBirth[0]) ?><input type="date" name="birthDate" autocomplete="bday"></label><p id="birth-privacy" hidden><?= $esc($privateBirth[1]) ?></p><?php endif; ?>
<label id="consent-field" class="consent"><input type="checkbox" name="consent" required><span><?= $esc($copy[18]) ?> <a href="<?= $esc($context['prefix'].'/'.$privacy) ?>" target="_blank" rel="noopener noreferrer"><?= $esc($copy[17]) ?></a></span></label>
<button id="registration-submit" type="submit" disabled><?= $esc($copy[6]) ?></button>
</form><button id="registration-mode" type="button"><?= $esc($copy[7]) ?></button>
<section id="registration-account" hidden><p><?= $esc($copy[16]) ?></p><p id="registration-identity"></p><a href="<?= $esc($home) ?>"><?= $esc($copy[12]) ?></a><?php if($role==='master'):?><p><a href="<?= $esc($details) ?>"><?= $esc($detailLabels[$context['locale']]) ?></a></p><?php endif;?>
<?php if(in_array($role,['master','worker'],true)): ?><div data-advertiser-details data-locale="<?= $esc($context['locale']==='sr'&&$context['country']==='me'?'cnr':$context['locale']) ?>" data-country="<?= $esc($context['country']) ?>" data-role="<?= $esc($role) ?>"></div><?php endif;?>
<?php if($context['country']==='hu'&&$role==='worker'): ?>
<section aria-labelledby="hu-worker-submit-title">
<h3 id="hu-worker-submit-title">Munkakeresői hirdetés beküldése</h3>
<p>A beküldéshez adja meg valódi nevét. A név privát fiókadat, nem kerül a nyilvános munkakeresői hirdetésbe. A hirdetés megjelenéséhez külön adminisztrátori jóváhagyás szükséges.</p>
<form id="hu-worker-identity-form"><fieldset disabled>
<label>Keresztnév<input name="firstName" required maxlength="80" autocomplete="given-name"></label>
<label>Vezetéknév<input name="lastName" required maxlength="80" autocomplete="family-name"></label>
<button type="submit">Privát névadatok mentése</button></fieldset>
<p id="hu-worker-identity-status" role="status" aria-live="polite"></p></form>
<p><a href="/munkakereso-jelentkezes.php?mode=login">Munkakeresői hirdetés kitöltése és beküldése ellenőrzésre</a></p>
</section><script defer src="/js/hu-worker-submission.js?v=1"></script>
<?php endif; ?>
<?php if($context['country']==='hu'&&in_array($role,['master','megrendelo'],true)): ?><p><a href="/munka-feladas.php">Új munka beküldése ellenőrzésre</a></p><?php endif; ?>
<button id="registration-logout" type="button"><?= $esc($copy[11]) ?></button></section>
<div hidden id="registration-copy" data-send="<?= $esc($copy[6]) ?>" data-login="<?= $esc($copy[7]) ?>" data-complete="<?= $esc($copy[10]) ?>" data-sent="<?= $esc($copy[14]) ?>" data-error="<?= $esc($copy[15]) ?>" data-new="<?= $esc($copy[19]) ?>" data-token="<?= $esc($copy[20]) ?>" data-mismatch="<?= $esc($copy[22]) ?>" data-birth-error="<?= $esc(['hu'=>'Adjon meg érvényes születési dátumot.','de'=>'Geben Sie ein gültiges Geburtsdatum ein.','ro'=>'Introduceți o dată de naștere validă.','pl'=>'Podaj prawidłową datę urodzenia.','nl'=>'Vul een geldige geboortedatum in.','hr'=>'Unesite valjan datum rođenja.','sl'=>'Vnesite veljaven datum rojstva.','sr'=>'Unesite važeći datum rođenja.','bs'=>'Unesite ispravan datum rođenja.','cnr'=>'Unesite važeći datum rođenja.','mk'=>'Внесете важечки датум на раѓање.','sr-Cyrl'=>'Унесите важећи датум рођења.','it'=>'Inserisci una data di nascita valida.','fr'=>'Saisissez une date de naissance valide.','es'=>'Introduce una fecha de nacimiento válida.','pt'=>'Indique uma data de nascimento válida.','tr'=>'Geçerli bir doğum tarihi girin.','bg'=>'Въведете валидна дата на раждане.','el'=>'Εισαγάγετε έγκυρη ημερομηνία γέννησης.','da'=>'Indtast en gyldig fødselsdato.','uk'=>'Введіть коректну дату народження.','ru'=>'Укажите корректную дату рождения.','ar'=>'أدخل تاريخ ميلاد صحيحًا.','en'=>'Enter a valid date of birth.'][$context['locale']] ?? 'Enter a valid date of birth.') ?>" data-availability-error="<?= $esc(['hu'=>'Adjon meg időzónát és legalább egy elérhetőségi idősávot.','de'=>'Wählen Sie eine Zeitzone und mindestens ein Erreichbarkeitszeitfenster.','ro'=>'Alegeți un fus orar și cel puțin un interval de disponibilitate.','pl'=>'Wybierz strefę czasową i co najmniej jeden przedział dostępności.','nl'=>'Kies een tijdzone en ten minste één bereikbaarheidsperiode.','hr'=>'Odaberite vremensku zonu i barem jedan termin dostupnosti.','sl'=>'Izberite časovni pas in vsaj en časovni termin dosegljivosti.','sr'=>'Izaberite vremensku zonu i bar jedan termin dostupnosti.','bs'=>'Odaberite vremensku zonu i barem jedan termin dostupnosti.','cnr'=>'Izaberite vremensku zonu i bar jedan termin dostupnosti.','mk'=>'Изберете временска зона и барем еден термин за достапност.','sr-Cyrl'=>'Изаберите временску зону и бар један термин доступности.','it'=>'Scegli un fuso orario e almeno una fascia di disponibilità.','fr'=>'Choisissez un fuseau horaire et au moins une plage de disponibilité.','es'=>'Elige una zona horaria y al menos una franja de disponibilidad.','pt'=>'Escolha um fuso horário e pelo menos um período de disponibilidade.','tr'=>'Bir saat dilimi ve en az bir uygun zaman aralığı seçin.','bg'=>'Изберете часова зона и поне един интервал на достъпност.','el'=>'Επιλέξτε ζώνη ώρας και τουλάχιστον ένα διάστημα διαθεσιμότητας.','da'=>'Vælg en tidszone og mindst ét tilgængelighedsrum.','uk'=>'Оберіть часовий пояс і щонайменше один проміжок доступності.','ru'=>'Выберите часовой пояс и хотя бы один интервал доступности.','ar'=>'اختر منطقة زمنية وفترة إتاحة واحدة على الأقل.','en'=>'Choose a time zone and at least one reachable time slot.'][$context['locale']] ?? 'Choose a time zone and at least one reachable time slot.') ?>"></div>
</main><footer><a href="<?= $esc($home) ?>"><?= $esc($context['brand']) ?></a></footer><script defer data-hu-ad-controls src=/js/hu-ad-controls.js?owner-f28eff2c3dda></script>
</body></html>
