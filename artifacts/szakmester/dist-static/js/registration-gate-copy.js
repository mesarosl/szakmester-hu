/* Code-gate copy is separate from the public-page marketing messages. */
(() => {
  const keys = ["title","intro","label","submit","error","unavailable","close"];
  const rows = {
    hu: ["Regisztrációs kód","A tényleges regisztráció folytatásához érvényes kód szükséges.","Regisztrációs kód","Kód ellenőrzése","A kód érvénytelen; a regisztráció nem folytatható.","A kódot nem sikerült ellenőrizni.","Vissza a böngészéshez"],
    de: ["Registrierungscode","Für die tatsächliche Registrierung ist ein gültiger Zugangscode erforderlich.","Registrierungscode","Code prüfen","Der Code ist ungültig; die Registrierung kann nicht fortgesetzt werden.","Der Code konnte nicht geprüft werden.","Weiter stöbern"],
    nl: ["Registratiecode","Voor de daadwerkelijke registratie is een geldige toegangscode vereist.","Registratiecode","Code controleren","De code is ongeldig; registratie kan niet worden voortgezet.","De code kon niet worden gecontroleerd.","Verder bekijken"],
    ro: ["Cod de înregistrare","Pentru înregistrarea efectivă este necesar un cod de acces valid.","Cod de înregistrare","Verifică codul","Codul nu este valid; înregistrarea nu poate continua.","Codul nu a putut fi verificat.","Continuă navigarea"],
    pl: ["Kod rejestracyjny","Do właściwej rejestracji potrzebny jest ważny kod dostępu.","Kod rejestracyjny","Sprawdź kod","Kod jest nieprawidłowy; rejestracja nie może być kontynuowana.","Nie udało się sprawdzić kodu.","Wróć do przeglądania"],
    hr: ["Registracijski kod","Za stvarnu registraciju potreban je valjan pristupni kod.","Registracijski kod","Provjeri kod","Kod nije valjan; registracija se ne može nastaviti.","Kod nije moguće provjeriti.","Nastavi pregledavanje"],
    sl: ["Registracijska koda","Za dejansko registracijo je potrebna veljavna dostopna koda.","Registracijska koda","Preveri kodo","Koda ni veljavna; registracije ni mogoče nadaljevati.","Kode ni bilo mogoče preveriti.","Nadaljuj brskanje"],
    bs: ["Registracijski kod","Za stvarnu registraciju potreban je važeći pristupni kod.","Registracijski kod","Provjeri kod","Kod nije važeći; registracija se ne može nastaviti.","Kod nije moguće provjeriti.","Nastavi pregledanje"],
    sr: ["Registracioni kod","Za stvarnu registraciju potreban je važeći pristupni kod.","Registracioni kod","Proveri kod","Kod nije važeći; registracija ne može da se nastavi.","Kod nije moguće proveriti.","Nastavi pregledanje"],
    "sr-Cyrl": ["Регистрациони код","За стварну регистрацију потребан је важећи приступни код.","Регистрациони код","Провери код","Код није важећи; регистрација не може да се настави.","Код није могуће проверити.","Настави прегледање"],
    mk: ["Код за регистрација","За вистинска регистрација е потребен важечки пристапен код.","Код за регистрација","Провери го кодот","Кодот не е важечки; регистрацијата не може да продолжи.","Кодот не може да се провери.","Продолжи со прелистување"],
  };
  window.CountryRegistrationGateCopy = Object.fromEntries(Object.entries(rows).map(([locale, values]) => [locale,
    Object.fromEntries(keys.map((key,index) => [key,values[index]]))]));
})();
