<?php
declare(strict_types=1);
require_once __DIR__.'/php/email-registration-context.php';
try {$context=emailRegistrationContext();$copy=emailRegistrationCopy($context['locale']);}
catch(Throwable $e){http_response_code(404);exit;}
header('Cache-Control: no-store, private');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
$esc=static fn(string $value):string=>htmlspecialchars($value,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
$role=$_GET['role'] ?? 'master';
if(!is_string($role)||!in_array($role,['master','worker','megrendelo','advertiser'],true))$role='master';
$roles=['master'=>1,'worker'=>2,'megrendelo'=>3,'advertiser'=>4];
$home=$context['prefix'].'/';
$privacy=['hu'=>'adatvedelem','de'=>'datenschutz','ro'=>'confidentialitate','pl'=>'polityka-prywatnosci','nl'=>'privacy','hr'=>'privatnost','sl'=>'zasebnost','sr'=>'privatnost','bs'=>'privatnost','mk'=>'privatnost','sr-Cyrl'=>'privatnost'][$context['locale']];
if($context['locale']==='de')$privacy='rechtliches/datenschutz';
$detailRoutes=['hu'=>'regisztracio/mester','ro'=>'inregistrare/meserias','pl'=>'rejestracja/fachowiec','nl'=>'registratie/vakman','de'=>'registrierung/handwerker','hr'=>'registracija/majstor','sl'=>'registracija/majstor','sr'=>'registracija/majstor','bs'=>'registracija/majstor','mk'=>'registracija/majstor','sr-Cyrl'=>'registracija/majstor'];
$detailLabels=['hu'=>'Részletes mesteradatlap és csomagok','ro'=>'Profil profesional detaliat și pachete','pl'=>'Szczegółowy profil fachowca i pakiety','nl'=>'Uitgebreid vakmanprofiel en pakketten','de'=>'Ausführliches Fachbetriebsprofil und Pakete','hr'=>'Detaljan profil majstora i paketi','sl'=>'Podroben profil mojstra in paketi','sr'=>'Detaljan profil majstora i paketi','bs'=>'Detaljan profil majstora i paketi','mk'=>'Детален профил на мајстор и пакети','sr-Cyrl'=>'Детаљан профил мајстора и пакети'];
$details='/#'.$context['prefix'].'/'.$detailRoutes[$context['locale']].'?view=details'.($context['locale']==='sr-Cyrl'?'&script=cyr':'');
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
<html lang="<?= $esc($context['locale']) ?>"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title><?= $esc($copy[0].' | '.$context['brand']) ?></title><link rel="stylesheet" href="/css/email-registration.css?v=1"><script defer src="/js/email-registration-form.js?v=2"></script></head>
<body><header><a href="<?= $esc($home) ?>" class="brand"><?= $esc($context['brand']) ?></a><a href="<?= $esc($home) ?>"><?= $esc($copy[12]) ?></a></header>
<main data-email-registration data-country="<?= $esc($context['country']) ?>" data-role="<?= $esc($role) ?>" data-not-open="<?= $esc($notOpen) ?>">
<h1><?= $esc($copy[0]) ?></h1><p><?= $esc($copy[13]) ?></p>
<nav aria-label="<?= $esc($copy[0]) ?>"><?php foreach($roles as $key=>$index):?><a <?= $role===$key?'aria-current="page"':'' ?> href="?<?= $esc(http_build_query(['country'=>$context['country'],'role'=>$key,'script'=>$_GET['script'] ?? ''])) ?>"><?= $esc($copy[$index]) ?></a><?php endforeach;?></nav>
<?php if(count($context['markets'])>1):?><div class="markets"><?php foreach($context['markets'] as $key=>$value):?><a href="?<?= $esc(http_build_query(['country'=>$key,'role'=>$role])) ?>"><?= $esc($value[2]) ?></a><?php endforeach;?></div><?php endif;?>
<h2><?= $esc($copy[$roles[$role]]) ?> · <?= $esc($context['name']) ?></h2>
<div id="registration-status" role="status" aria-live="polite"></div>
<form id="registration-form">
<label id="email-field"><?= $esc($copy[5]) ?><input type="email" name="email" autocomplete="email" required maxlength="200"></label>
<label id="username-field" hidden><?= $esc($copy[8]) ?><input name="username" autocomplete="username" minlength="2" maxlength="60"></label>
<label id="password-field" hidden><?= $esc($copy[9]) ?><input type="password" name="password" autocomplete="new-password" minlength="12" maxlength="200"></label>
<label id="confirm-field" hidden><?= $esc($copy[21]) ?><input type="password" name="confirm" autocomplete="new-password" minlength="12" maxlength="200"></label>
<label id="consent-field" class="consent"><input type="checkbox" name="consent" required><span><?= $esc($copy[18]) ?> <a href="<?= $esc($context['prefix'].'/'.$privacy) ?>" target="_blank" rel="noopener noreferrer"><?= $esc($copy[17]) ?></a></span></label>
<button id="registration-submit" type="submit" disabled><?= $esc($copy[6]) ?></button>
</form><button id="registration-mode" type="button"><?= $esc($copy[7]) ?></button>
<section id="registration-account" hidden><p><?= $esc($copy[16]) ?></p><p id="registration-identity"></p><a href="<?= $esc($home) ?>"><?= $esc($copy[12]) ?></a><?php if($role==='master'):?><p><a href="<?= $esc($details) ?>"><?= $esc($detailLabels[$context['locale']]) ?></a></p><?php endif;?><button id="registration-logout" type="button"><?= $esc($copy[11]) ?></button></section>
<div hidden id="registration-copy" data-send="<?= $esc($copy[6]) ?>" data-login="<?= $esc($copy[7]) ?>" data-complete="<?= $esc($copy[10]) ?>" data-sent="<?= $esc($copy[14]) ?>" data-error="<?= $esc($copy[15]) ?>" data-new="<?= $esc($copy[19]) ?>" data-token="<?= $esc($copy[20]) ?>" data-mismatch="<?= $esc($copy[22]) ?>"></div>
</main><footer><a href="<?= $esc($home) ?>"><?= $esc($context['brand']) ?></a></footer></body></html>
