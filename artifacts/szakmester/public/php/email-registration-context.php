<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function emailRegistrationContext(): array
{
    $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
    $families = [
        'www.szakmester.hu'=>['hu'=>['hu','Szakmester.hu','Magyarország','']],
        'www.masterbun.ro'=>['ro'=>['ro','Masterbun.ro','România','']],
        'www.dobrymistrz.pl'=>['pl'=>['pl','Dobrymistrz.pl','Polska','']],
        'www.werkbijons.eu'=>['nl'=>['nl','Werkbijons.eu','Nederland','']],
        'www.fachmeister.eu'=>['at'=>['de','Fachmeister.eu','Österreich','/at'],'de'=>['de','Fachmeister.eu','Deutschland','/de']],
        'www.mojmajstor.eu'=>[
            'hr'=>['hr','Mojmajstor.eu','Hrvatska','/hrvatska'],
            'si'=>['sl','Mojmajstor.eu','Slovenija','/slovenija'],
            'rs'=>['sr','Mojmajstor.eu','Srbija','/srbija'],
            'ba'=>['bs','Mojmajstor.eu','Bosna i Hercegovina','/bosna'],
            'me'=>['sr','Mojmajstor.eu','Crna Gora','/crna-gora'],
            'mk'=>['mk','Mojmajstor.eu','Северна Македонија','/makedonija'],
        ],
    ];
    if (!isset($families[$host])) throw new DomainException('HOST');
    $markets=$families[$host];
    $rawCountry=$_GET['country'] ?? array_key_first($markets);
    $country=is_string($rawCountry) ? strtolower(trim($rawCountry)) : '';
    $countryNotice='';
    if ($country==='' || !isset($markets[$country])) {
        if (is_string($rawCountry) && trim($rawCountry)!=='') {
            $countryNotice=substr(preg_replace('/[^a-zA-Z0-9_-]/', '', trim($rawCountry)), 0, 24);
        }
        $country=(string)array_key_first($markets);
    }
    [$locale,$brand,$name,$prefix]=$markets[$country];
    if($country==='rs' && ($_GET['script'] ?? '')==='cyr') {
        $locale='sr-Cyrl';$name='Србија';
        foreach(['hr'=>'Хрватска','si'=>'Словенија','rs'=>'Србија','ba'=>'Босна и Херцеговина','me'=>'Црна Гора','mk'=>'Северна Македонија'] as $key=>$label)$markets[$key][2]=$label;
    }
    return compact('host','country','locale','brand','name','prefix','markets','countryNotice');
}

function emailRegistrationCopy(string $locale): array
{
    $rows=[
        'hu'=>['E-mailes regisztráció','Mester','Munkakereső','Munkát feladó','Reklámozó','E-mail-cím','Regisztrációs link kérése','Belépés','Felhasználónév','Jelszó (legalább 12 karakter)','Fiók létrehozása','Kijelentkezés','Főoldal','A fiók privát. A nyilvános profilokhoz és hirdetésekhez külön jóváhagyás szükséges.','Ha folytatható a regisztráció, elküldtük a hivatkozást. Ellenőrizd a levélszemét mappát is.','A művelet nem sikerült. Ellenőrizd az adatokat, vagy próbáld újra később.','A fiók e-mail-címe megerősítve. Beléptél.','Adatkezelési tájékoztató','Elolvastam az adatkezelési tájékoztatót.','Új regisztráció','A hivatkozás hibás, lejárt vagy már felhasznált. Kérj új regisztrációs linket.','Jelszó újra','A jelszavak nem egyeznek.'],
        'ro'=>['Înregistrare prin e-mail','Meseriaș','Persoană în căutarea unui loc de muncă','Angajator / client','Agent de publicitate','Adresă de e-mail','Solicită linkul de înregistrare','Autentificare','Nume de utilizator','Parolă (minimum 12 caractere)','Creează contul','Deconectare','Pagina principală','Contul este privat. Profilurile și anunțurile publice necesită aprobare separată.','Dacă înregistrarea poate continua, am trimis linkul. Verifică și dosarul spam.','Operațiunea a eșuat. Verifică datele sau încearcă din nou mai târziu.','Adresa de e-mail a fost confirmată. Ești autentificat.','Politica de confidențialitate','Am citit politica de confidențialitate.','Înregistrare nouă','Linkul este invalid, a expirat sau a fost folosit. Solicită un link nou.','Repetă parola','Parolele nu coincid.'],
        'de'=>['Registrierung per E-Mail','Handwerker','Arbeitssuchender','Auftraggeber / Arbeitgeber','Werbekunde','E-Mail-Adresse','Registrierungslink anfordern','Anmelden','Benutzername','Passwort (mindestens 12 Zeichen)','Konto erstellen','Abmelden','Startseite','Das Konto ist privat. Öffentliche Profile und Anzeigen benötigen eine gesonderte Freigabe.','Falls die Registrierung fortgesetzt werden kann, wurde der Link versendet. Prüfen Sie auch den Spamordner.','Die Aktion ist fehlgeschlagen. Prüfen Sie Ihre Angaben oder versuchen Sie es später erneut.','Ihre E-Mail-Adresse wurde bestätigt. Sie sind angemeldet.','Datenschutzerklärung','Ich habe die Datenschutzerklärung gelesen.','Neue Registrierung','Der Link ist ungültig, abgelaufen oder bereits verwendet. Fordern Sie einen neuen Link an.','Passwort wiederholen','Die Passwörter stimmen nicht überein.'],
        'pl'=>['Rejestracja przez e-mail','Fachowiec','Osoba poszukująca pracy','Zleceniodawca / pracodawca','Reklamodawca','Adres e-mail','Poproś o link rejestracyjny','Zaloguj się','Nazwa użytkownika','Hasło (co najmniej 12 znaków)','Utwórz konto','Wyloguj się','Strona główna','Konto jest prywatne. Publiczne profile i ogłoszenia wymagają osobnego zatwierdzenia.','Jeśli rejestracja może być kontynuowana, wysłaliśmy link. Sprawdź również folder spam.','Operacja nie powiodła się. Sprawdź dane lub spróbuj ponownie później.','Adres e-mail został potwierdzony. Jesteś zalogowany.','Polityka prywatności','Przeczytałem politykę prywatności.','Nowa rejestracja','Link jest nieprawidłowy, wygasł lub został użyty. Poproś o nowy link.','Powtórz hasło','Hasła nie są identyczne.'],
        'nl'=>['Registratie via e-mail','Vakman','Werkzoekende','Opdrachtgever / werkgever','Adverteerder','E-mailadres','Registratielink aanvragen','Inloggen','Gebruikersnaam','Wachtwoord (minimaal 12 tekens)','Account aanmaken','Uitloggen','Startpagina','Het account is privé. Openbare profielen en advertenties vereisen afzonderlijke goedkeuring.','Als de registratie kan doorgaan, is de link verzonden. Controleer ook uw spammap.','De actie is mislukt. Controleer uw gegevens of probeer het later opnieuw.','Uw e-mailadres is bevestigd. U bent ingelogd.','Privacybeleid','Ik heb het privacybeleid gelezen.','Nieuwe registratie','De link is ongeldig, verlopen of al gebruikt. Vraag een nieuwe link aan.','Herhaal wachtwoord','De wachtwoorden komen niet overeen.'],
        'hr'=>['Registracija e-poštom','Majstor','Tražitelj posla','Naručitelj / poslodavac','Oglašivač','Adresa e-pošte','Zatraži poveznicu za registraciju','Prijava','Korisničko ime','Lozinka (najmanje 12 znakova)','Izradi račun','Odjava','Početna','Račun je privatan. Javni profili i oglasi zahtijevaju zasebno odobrenje.','Ako se registracija može nastaviti, poveznica je poslana. Provjerite i neželjenu poštu.','Radnja nije uspjela. Provjerite podatke ili pokušajte kasnije.','Adresa e-pošte je potvrđena. Prijavljeni ste.','Pravila privatnosti','Pročitao/la sam pravila privatnosti.','Nova registracija','Poveznica nije valjana, istekla je ili je već iskorištena. Zatražite novu.','Ponovite lozinku','Lozinke se ne podudaraju.'],
        'sl'=>['Registracija po e-pošti','Mojster','Iskalec zaposlitve','Naročnik / delodajalec','Oglaševalec','E-poštni naslov','Zahtevaj povezavo za registracijo','Prijava','Uporabniško ime','Geslo (najmanj 12 znakov)','Ustvari račun','Odjava','Domov','Račun je zaseben. Javni profili in oglasi potrebujejo ločeno odobritev.','Če se registracija lahko nadaljuje, je povezava poslana. Preverite tudi neželeno pošto.','Dejanje ni uspelo. Preverite podatke ali poskusite pozneje.','E-poštni naslov je potrjen. Prijavljeni ste.','Politika zasebnosti','Prebral/a sem politiko zasebnosti.','Nova registracija','Povezava je neveljavna, je potekla ali že uporabljena. Zahtevajte novo.','Ponovite geslo','Gesli se ne ujemata.'],
        'sr'=>['Registracija putem e-pošte','Majstor','Tražilac posla','Naručilac / poslodavac','Oglašivač','Adresa e-pošte','Zatraži link za registraciju','Prijava','Korisničko ime','Lozinka (najmanje 12 znakova)','Napravi nalog','Odjava','Početna','Nalog je privatan. Javni profili i oglasi zahtevaju posebno odobrenje.','Ako registracija može da se nastavi, link je poslat. Proverite i neželjenu poštu.','Radnja nije uspela. Proverite podatke ili pokušajte kasnije.','Adresa e-pošte je potvrđena. Prijavljeni ste.','Politika privatnosti','Pročitao/la sam politiku privatnosti.','Nova registracija','Link nije važeći, istekao je ili je već iskorišćen. Zatražite novi.','Ponovite lozinku','Lozinke se ne podudaraju.'],
        'bs'=>['Registracija putem e-pošte','Majstor','Osoba koja traži posao','Naručilac / poslodavac','Oglašivač','Adresa e-pošte','Zatraži link za registraciju','Prijava','Korisničko ime','Lozinka (najmanje 12 znakova)','Napravi račun','Odjava','Početna','Račun je privatan. Javni profili i oglasi zahtijevaju posebno odobrenje.','Ako se registracija može nastaviti, link je poslan. Provjerite i neželjenu poštu.','Radnja nije uspjela. Provjerite podatke ili pokušajte kasnije.','Adresa e-pošte je potvrđena. Prijavljeni ste.','Politika privatnosti','Pročitao/la sam politiku privatnosti.','Nova registracija','Link nije važeći, istekao je ili je već iskorišten. Zatražite novi.','Ponovite lozinku','Lozinke se ne podudaraju.'],
        'mk'=>['Регистрација преку е-пошта','Мајстор','Барател на работа','Нарачател / работодавач','Огласувач','Адреса за е-пошта','Побарај врска за регистрација','Најава','Корисничко име','Лозинка (најмалку 12 знаци)','Создај сметка','Одјава','Почетна','Сметката е приватна. Јавните профили и огласи бараат посебно одобрување.','Ако регистрацијата може да продолжи, врската е испратена. Проверете и спам.','Дејството не успеа. Проверете ги податоците или обидете се подоцна.','Адресата за е-пошта е потврдена. Најавени сте.','Политика за приватност','Ја прочитав политиката за приватност.','Нова регистрација','Врската е неважечка, истечена или веќе користена. Побарајте нова.','Повторете ја лозинката','Лозинките не се совпаѓаат.'],
        'sr-Cyrl'=>['Регистрација путем е-поште','Мајстор','Тражилац посла','Наручилац / послодавац','Оглашивач','Адреса е-поште','Затражи линк за регистрацију','Пријава','Корисничко име','Лозинка (најмање 12 знакова)','Направи налог','Одјава','Почетна','Налог је приватан. Јавни профили и огласи захтевају посебно одобрење.','Ако регистрација може да се настави, линк је послат. Проверите и нежељену пошту.','Радња није успела. Проверите податке или покушајте касније.','Адреса е-поште је потврђена. Пријављени сте.','Политика приватности','Прочитао/ла сам политику приватности.','Нова регистрација','Линк није важећи, истекао је или је већ искоришћен. Затражите нови.','Поновите лозинку','Лозинке се не подударају.'],
    ];
    return $rows[$locale] ?? throw new DomainException('LOCALE');
}
