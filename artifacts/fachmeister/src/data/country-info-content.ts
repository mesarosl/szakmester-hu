/**
 * Localized, pre-launch information for the country catalogue routes only.
 *
 * UI contract: COUNTRY_INFO_CONTENT[locale].pages[pageKey] is always
 * { title, lead, sections: [{ title, paragraphs: string[] }] }.
 * Page keys are: information, privacy, cookies, terms, about, contact,
 * howItWorks, advertising, imprint. Locale keys are de-AT and de-DE.
 * contact.publicEmail is present in the existing site configuration, but its
 * delivery has not been independently verified. Do not present it as a
 * verified operator identity or substitute the missing operator details.
 */
export type FachmeisterInfoLocale = "de-AT" | "de-DE";

export type CountryInfoPageKey =
  | "information"
  | "privacy"
  | "cookies"
  | "terms"
  | "about"
  | "contact"
  | "howItWorks"
  | "advertising"
  | "imprint";

export interface CountryInfoPage {
  title: string;
  lead: string;
  sections: Array<{ title: string; paragraphs: string[] }>;
}

export interface FachmeisterCountryInfo {
  labels: {
    country: string;
    brand: string;
    pages: Record<CountryInfoPageKey, string>;
  };
  contact: {
    publicEmail: string;
    emailSource: "existing-site-configuration";
    emailDeliveryVerified: false;
    phone: null;
    postalAddress: null;
  };
  pages: Record<CountryInfoPageKey, CountryInfoPage>;
}

const page = (
  title: string,
  lead: string,
  sections: CountryInfoPage["sections"],
): CountryInfoPage => ({ title, lead, sections });

const commonLabels = {
  information: "Informationen",
  privacy: "Datenschutz",
  cookies: "Cookies",
  terms: "Nutzungsbedingungen",
  about: "Über uns",
  contact: "Kontakt",
  howItWorks: "So funktioniert es",
  advertising: "Werbung",
  imprint: "Impressum und Anbieterangaben",
} satisfies Record<CountryInfoPageKey, string>;

export const COUNTRY_INFO_CONTENT: Record<FachmeisterInfoLocale, FachmeisterCountryInfo> = {
  "de-AT": {
    labels: { country: "Österreich", brand: "Fachmeister.eu", pages: commonLabels },
    contact: {
      publicEmail: "info@fachmeister.eu",
      emailSource: "existing-site-configuration",
      emailDeliveryVerified: false,
      phone: null,
      postalAddress: null,
    },
    pages: {
      information: page("Informationen für Österreich", "Fachmeister.eu zeigt derzeit einen vorbereiteten, öffentlich lesbaren Gewerke-Katalog für Österreich.", [
        { title: "Was jetzt verfügbar ist", paragraphs: [
          "Sie können die veröffentlichten Gewerke und Unterkategorien ansehen und im Katalog nach Bezeichnungen suchen. Die Einträge sind eine redaktionelle Übersicht, kein Verzeichnis bereits geprüfter oder verfügbarer Betriebe.",
          "Öffentliche Fachkräfteprofile, Auftrags- und Stellenausschreibungen sowie eine Registrierung oder Einsendung sind für diese Vorbereitungsphase nicht freigeschaltet.",
        ] },
        { title: "Was diese Website nicht verspricht", paragraphs: [
          "Ein Katalogeintrag ist weder eine Empfehlung noch eine Prüfung von Qualifikation, Gewerbeberechtigung, Versicherung, Verfügbarkeit, Preis oder Arbeitsqualität. Es werden keine Vermittlung und kein Vertragsabschluss angeboten.",
          "Es gibt derzeit keine für Österreich bestätigten Werbepakete oder Preise. Verbindliche Nutzungs- und Anbieterinformationen müssen vor einem späteren Start vervollständigt werden.",
        ] },
        { title: "Fragen und rechtliche Hinweise", paragraphs: [
          "Die Kontaktseite nennt die im bestehenden Website-Konfigurationsstand eingetragene E-Mail-Adresse. Der Betreiber muss vor einer Veröffentlichung noch bestätigen, dass sie erreichbar ist, und seine vollständigen Anbieterangaben ergänzen.",
        ] },
      ]),
      privacy: page("Datenschutzhinweise für Österreich", "Diese Hinweise beziehen sich auf den gegenwärtigen, lesbaren österreichischen Gewerke-Katalog und benennen offen, was über die technische Verarbeitung noch geklärt werden muss.", [
        { title: "Wer verantwortlich ist", paragraphs: [
          "Die Marke Fachmeister.eu allein benennt keine verantwortliche natürliche oder juristische Person. Der vollständige Name und die ladungsfähige Anschrift des Verantwortlichen sowie ein bestätigter Datenschutz-Kontakt sind noch nicht hinterlegt. Das ist ein offener Betreiber-Fakt und muss vor einer Erhebung personenbezogener Angaben ergänzt werden.",
        ] },
        { title: "Daten im Katalog und im Browser", paragraphs: [
          "Auf den vorbereiteten Katalogseiten können Sie Gewerke lesen und die Kategorieliste lokal im geöffneten Dokument filtern. Diese Suche wird im aktuellen Katalog-Code nicht als Anfrage an einen Suchdienst übermittelt. Die österreichischen Katalogseiten fragen den Standort des Geräts nicht über die GPS- oder Browser-Geolocation-API ab.",
          "Die Seiten laden Schriftarten von Google Fonts über fonts.googleapis.com und fonts.gstatic.com. Beim Abruf einer externen Schriftdatei wird eine Verbindung zu Google hergestellt; die dabei anfallenden Verbindungsdaten und eine mögliche Übermittlung in ein Drittland sind vom Betreiber noch anhand der tatsächlich eingesetzten Konfiguration und Vertragslage zu prüfen.",
          "Beim Aufruf einer Seite sendet Ihr Browser notwendige technische Anfragen an die Website und ihre Auslieferungsdienste. Dabei können Verbindungsdaten wie IP-Adresse, Zeitpunkt, angeforderte Datei und Browserinformationen technisch sichtbar werden. Ob und wie lange solche Daten protokolliert werden, welche Hosting-Unternehmen sie erhalten und auf welcher Grundlage dies erfolgt, ist nicht abschließend verifiziert.",
        ] },
        { title: "Formulare, Konten und öffentliche Beiträge", paragraphs: [
          "Die österreichische Katalog-Vorbereitungsphase nimmt über diese Katalogseiten keine Registrierung, kein Nutzerkonto, keine Stellenanzeige und keinen Auftrag entgegen. Senden Sie keine vertraulichen oder sensiblen Angaben über einen noch nicht freigeschalteten Einreichungsweg.",
          "Es gibt in der geprüften Katalogsuche keine Kontoerstellung oder serverseitig gespeicherten Suchprofile. Sollte später eine Eingabe- oder Kontaktfunktion aktiviert werden, müssen Zweck, Rechtsgrundlage, Empfänger, Speicherfrist und Löschweg vorab konkret beschrieben werden.",
        ] },
        { title: "Ihre Rechte und Anfragen", paragraphs: [
          "Datenschutzrechte können gegenüber dem tatsächlichen Verantwortlichen geltend gemacht werden. Da dessen vollständige Identität und Zustellanschrift noch fehlen und die eingetragene E-Mail-Erreichbarkeit nicht bestätigt ist, kann diese Seite noch keinen verlässlichen Zustellweg für Anträge zusagen.",
          "Für Österreich ist die Österreichische Datenschutzbehörde die zuständige Aufsichtsbehörde. Ihre Kontaktdaten finden Sie auf dsb.gv.at. Eine Beschwerde bei der Behörde schließt andere gesetzliche Rechte nicht aus.",
        ] },
        { title: "Vor dem Start noch zu klären", paragraphs: [
          "Der Betreiber muss Hosting- und Schriftarten-Dienstleister, Serverprotokolle und Löschfristen, Datenübermittlungen, Sicherheitsmaßnahmen sowie einen erreichbaren Datenschutzkontakt dokumentieren. Diese offenen Punkte sind nicht durch eine pauschale Aussage über Datenschutzkonformität ersetzt.",
        ] },
      ]),
      cookies: page("Cookie- und Speicherhinweise", "Der vorbereitete österreichische Gewerke-Katalog hat kein Cookie-Einwilligungsfenster und speichert keine Analytics- oder Werbe-Cookies in seinem Katalog-Code.", [
        { title: "Cookies auf den Katalogseiten", paragraphs: [
          "Die geprüften österreichischen Katalog-Komponenten setzen selbst keine Cookie-Dateien. Ein technisch vorhandenes Cookie-Element in einer ungenutzten UI-Komponente ist kein Nachweis dafür, dass dieses Cookie auf den Katalogseiten gesetzt wird.",
          "Im geprüften Katalog-Code sind weder Google Analytics noch ein Meta/Facebook-Pixel oder ein anderer Webanalyse-Dienst eingebunden. Deshalb werden hier keine erfundenen Analyse-Cookie-Namen, Laufzeiten oder Einwilligungseinstellungen aufgeführt.",
        ] },
        { title: "Externe Schriftarten", paragraphs: [
          "Die Website bindet Schriftarten von Google Fonts nach. Dafür verbindet sich Ihr Browser mit Google-Servern. Das ist eine externe Ressourcenanfrage und nicht dasselbe wie ein von dieser Website gesetztes Cookie. Verantwortlicher, Konfiguration, Übermittlungsgrundlage und etwaige Einwilligungsanforderungen müssen vor dem Start geprüft werden.",
        ] },
        { title: "Browser-Speicher und Steuerung", paragraphs: [
          "Der österreichische Katalogfilter hält die Suchzeichenfolge nur im aktuellen Seitenzustand; der geprüfte Katalogcode legt sie nicht dauerhaft in Cookie oder localStorage ab. Es gibt auf diesen Seiten derzeit kein Bedienfeld zum Ändern einer Cookie-Einwilligung, weil im Katalog kein entsprechendes Einwilligungswerkzeug eingerichtet ist.",
          "Sie können externe Schriftarten durch Browser- oder Netzwerk-Einstellungen blockieren. Ohne sie verwendet Ihr Browser verfügbare Ersatzschriftarten; andere Website-Funktionen sollten davon unabhängig bleiben.",
        ] },
        { title: "Umfang dieser Information", paragraphs: [
          "Diese Beschreibung gilt für die vorbereiteten österreichischen Katalogseiten, nicht automatisch für andere Bereiche oder künftig eingeschaltete Dienste. Vor jeder Änderung, die nicht notwendige Speichertechnologien oder Drittanbieter einführt, müssen tatsächliche Namen, Zwecke, Anbieter, Speicherdauer und ein geeigneter Einwilligungsweg ermittelt werden.",
        ] },
      ]),
      terms: page("Nutzungshinweise für Österreich", "Diese verständlichen Vorabhinweise beschreiben den derzeit lesbaren Katalog. Sie sind keine fertig geprüften AGB für ein gestartetes Vermittlungs- oder Inseratedienst-Angebot.", [
        { title: "Derzeitige Leistung", paragraphs: [
          "Im österreichischen Vorbereitungsstand ist der öffentliche Zweck die Ansicht einer redaktionell angelegten Liste von Gewerken und Unterkategorien. Die Katalogsuche filtert die angezeigten Begriffe. Registrierung, Anmeldung, öffentliche Profile, Inserate, Auftragsvermittlung und Einreichungsformulare sind nicht freigeschaltet.",
          "Mit dem Aufruf des Katalogs kommt daher kein Auftrag zur Vermittlung, kein Handwerkervertrag und keine kostenpflichtige Werbevereinbarung zustande. Der Katalog verspricht keine bestimmte Anzahl oder Qualität von Betrieben.",
        ] },
        { title: "Sachgerechte Nutzung und Inhalte", paragraphs: [
          "Nutzen Sie die Website rechtmäßig und versuchen Sie nicht, sie zu beeinträchtigen, zu umgehen oder unbefugt auszulesen. Die Kategorieliste dient der allgemeinen Orientierung; prüfen Sie wichtige fachliche und rechtliche Anforderungen eigenständig.",
          "Eine Kategoriebezeichnung stellt keine Zusicherung dar, dass eine bestimmte Leistung in Österreich angeboten wird oder eine konkrete Person zur Ausführung berechtigt ist.",
        ] },
        { title: "Preise, künftige Funktionen und Anbieter", paragraphs: [
          "Für den derzeitigen Katalog werden keine Gebühren berechnet und es wird kein Preis für künftige Funktionen zugesagt. Etwaige Preise und Leistungsbedingungen müssten vor Buchung klar mitgeteilt und gesondert vereinbart werden.",
          "Die vollständige rechtliche Identität des Anbieters, eine zustellfähige Anschrift, Register- und gegebenenfalls Steuerangaben sowie das anwendbare Vertragsregime sind noch offen. Deshalb sind diese Vorabhinweise nicht als vollständiger Ersatz für vor einem Start erforderliche Vertragsbedingungen gedacht.",
        ] },
        { title: "Änderungen und zwingende Rechte", paragraphs: [
          "Der Katalog kann zur Pflege oder Prüfung angepasst oder zeitweise nicht erreichbar sein. Nichts in diesen Hinweisen schränkt zwingende Verbraucherrechte oder sonstige zwingende gesetzliche Rechte ein.",
        ] },
      ]),
      about: page("Über Fachmeister in Österreich", "Fachmeister.eu bereitet eine österreichische Informationsseite mit einer durchsuchbaren Übersicht von Gewerken vor.", [
        { title: "Was wir hier aufbauen", paragraphs: [
          "Der österreichische Bereich ist in der Vorbereitungsphase. Er soll einen klaren Überblick über Gewerke und Unterkategorien geben, damit Interessierte Leistungen und Begriffe leichter einordnen können.",
          "Die Seite ist keine bereits gestartete Vermittlungsplattform. Öffentliche Fachkräfteprofile, Inserate, Anmeldungen und Einreichungen sind derzeit nicht verfügbar.",
        ] },
        { title: "Keine unbelegten Qualitätsversprechen", paragraphs: [
          "Die bloße Aufnahme eines Gewerks in den Katalog bedeutet weder eine Prüfung von Betrieben noch eine Empfehlung, Zertifizierung oder Qualitätsgarantie. Der Katalog enthält keine Aussage, dass ein bestimmter Betrieb aktuell freie Kapazitäten hat.",
          "Über Team, Unternehmensform, Sitz oder Gründungsdatum liegen für diese Länderfassung keine verifizierten Angaben vor. Wir erfinden dazu keine Zahlen oder Unternehmensgeschichte.",
        ] },
        { title: "Nächster Schritt", paragraphs: [
          "Vor einem Start müssen lokale Anbieterangaben, erreichbare Kontaktwege, die tatsächlichen Funktionen und die dafür benötigten rechtlichen Informationen bestätigt werden.",
        ] },
      ]),
      contact: page("Kontakt für Österreich", "Diese Länderfassung befindet sich in Vorbereitung; auf den Katalogseiten ist kein Kontaktformular freigeschaltet.", [
        { title: "Allgemeine Fragen", paragraphs: [
          "Die bestehende Website-Konfiguration führt info@fachmeister.eu als Kontaktadresse. Die Erreichbarkeit dieses Postfachs ist nicht unabhängig bestätigt; die Betreiberseite muss sie vor einer Veröffentlichung oder der Bearbeitung von Anfragen prüfen.",
          "Telefonnummer und postalische Betreiberanschrift werden hier nicht angegeben, weil die im älteren Seitenbestand gezeigten Werte nicht als verifiziert gelten.",
        ] },
        { title: "Was Sie derzeit tun können", paragraphs: [
          "Sie können den öffentlichen Gewerke-Katalog ansehen und darin Begriffe durchsuchen. Registrierung, Bewerbungen, Inserate, Aufträge und Kontaktformulare sind während der Vorbereitung nicht freigeschaltet.",
          "Bitte übermitteln Sie keine Ausweisdaten, Zahlungsdaten, Gesundheitsdaten oder andere vertrauliche Informationen über nicht freigeschaltete Funktionen.",
        ] },
        { title: "Betreiberangaben", paragraphs: [
          "Für eine vollständige Kontakt- und Anbieterinformation fehlen noch der rechtliche Name des Betreibers, die zustellfähige Anschrift und die Bestätigung eines erreichbaren Kontaktwegs. Siehe die offenen Betreiberangaben im Impressum.",
        ] },
      ]),
      howItWorks: page("So funktioniert der Katalog in Österreich", "Derzeit können Sie eine Kategorienübersicht ansehen und lokal nach einem Begriff filtern; eine Vermittlung findet noch nicht statt.", [
        { title: "1. Gewerke ansehen", paragraphs: [
          "Öffnen Sie die Länderübersicht und wählen Sie ein Gewerk oder eine Unterkategorie. So erhalten Sie einen strukturierten Überblick über die derzeit redaktionell eingepflegten Bezeichnungen.",
        ] },
        { title: "2. Begriffe durchsuchen", paragraphs: [
          "Geben Sie einen Suchbegriff in die Katalogsuche ein. Die aktuelle Suche filtert die sichtbaren Katalogbegriffe im Browser; sie sucht nicht nach echten, geprüften Betrieben.",
        ] },
        { title: "3. Noch keine Anfrage oder Vermittlung", paragraphs: [
          "Es sind keine registrierten Profile oder freigegebenen Einreichungen für diese Vorbereitungsansicht zugesichert. Sie können über diese Länderfassung weder ein Angebot anfordern noch einen Auftrag, eine Stelle oder ein Fachkräfteprofil veröffentlichen.",
          "Wenn Funktionen später geöffnet werden, werden Schritte, Voraussetzungen und Bedingungen vor der Eingabe kenntlich gemacht. Bis dahin sollten Sie für die Beauftragung eines Betriebs dessen Qualifikation, Berechtigung, Versicherung, Preis und Referenzen selbst prüfen.",
        ] },
      ]),
      advertising: page("Werbung und Kooperationen in Österreich", "Für den österreichischen Vorbereitungs-Katalog werden derzeit keine Werbeplätze oder Anzeigenpakete angeboten.", [
        { title: "Aktueller Stand", paragraphs: [
          "Die Länderfassung ist ein lesbarer Katalog in Vorbereitung. Es gibt hier keine bestätigte Buchungsmöglichkeit, Werbeinventar, Reichweitenzahl, Leistungszusage oder Preisliste.",
          "Die Website hat in anderen Komponenten technischen Code für bestimmte Werbeflächen. Das allein belegt weder, dass Werbung auf diesen Katalogseiten ausgespielt wird, noch dass ein Anzeigenangebot für Österreich verfügbar ist.",
        ] },
        { title: "Anfragen", paragraphs: [
          "Ein Werbeformular oder verbindlicher Anfrageweg ist nicht freigeschaltet. Die bestehende Konfiguration nennt info@fachmeister.eu; ob die Adresse erreichbar ist, muss vor einer Nutzung bestätigt werden.",
        ] },
        { title: "Vor einer Buchung", paragraphs: [
          "Vor einem späteren Angebot sind Anbieteridentität, Länder-Verfügbarkeit, Platzierung, Laufzeit, Preis, Zielgruppen- und Messverfahren sowie Datenschutz- und Kennzeichnungspflichten konkret festzulegen. Es werden keine Preise oder Ergebnisse vorweggenommen.",
        ] },
      ]),
      imprint: page("Impressum und Anbieterangaben für Österreich", "Die rechtliche Anbieteridentität ist noch nicht vollständig bestätigt. Der Domainname allein ist kein Unternehmensname oder vollständiges Impressum.", [
        { title: "Bekannte Website-Angaben", paragraphs: [
          "Website/Markenbezeichnung: Fachmeister.eu. Im bestehenden Website-Konfigurationsstand ist info@fachmeister.eu eingetragen; die Zustellbarkeit ist nicht unabhängig geprüft.",
          "Es wird hier absichtlich keine Unternehmensbezeichnung, Rechtsform, Sitz, Geschäftsanschrift, Firmenbuchnummer, UID-Nummer, vertretungsbefugte Person oder zuständige Kammer ergänzt, weil solche Angaben nicht verifiziert vorliegen.",
        ] },
        { title: "Vor Veröffentlichung zu ergänzen", paragraphs: [
          "Der Betreiber muss seine vollständige rechtliche Identität und eine ladungsfähige Postanschrift bestätigen und die für Österreich geltenden Anbieterkennzeichnungen und verantwortlichen Personen prüfen. Je nach tatsächlicher Tätigkeit können weitere Pflichtangaben gelten.",
          "Auch Hosting-Anbieter, technische Verantwortlichkeiten und Urheberrechtsangaben müssen anhand der tatsächlich eingesetzten Dienste und Rechteverhältnisse kontrolliert werden. Ältere Seiteninhalte sind hierfür kein verlässlicher Nachweis.",
        ] },
        { title: "Keine Zustelladresse", paragraphs: [
          "Die fehlenden Angaben sind ein ausdrücklicher Veröffentlichungsblocker. Diese Seite stellt keine vollständige Anbieterkennzeichnung dar, solange der Betreiber die Pflichtangaben nicht nachweist und freigibt.",
        ] },
      ]),
    },
  },
  "de-DE": {
    labels: { country: "Deutschland", brand: "Fachmeister.eu", pages: commonLabels },
    contact: {
      publicEmail: "info@fachmeister.eu",
      emailSource: "existing-site-configuration",
      emailDeliveryVerified: false,
      phone: null,
      postalAddress: null,
    },
    pages: {
      information: page("Informationen für Deutschland", "Fachmeister.eu zeigt derzeit einen vorbereiteten, öffentlich lesbaren Gewerke-Katalog für Deutschland.", [
        { title: "Was jetzt verfügbar ist", paragraphs: [
          "Sie können die veröffentlichten Gewerke und Unterkategorien ansehen und im Katalog nach Bezeichnungen suchen. Die Einträge sind eine redaktionelle Übersicht, kein Verzeichnis bereits geprüfter oder verfügbarer Betriebe.",
          "Öffentliche Fachkräfteprofile, Auftrags- und Stellenanzeigen sowie Registrierung oder Einreichungen sind in dieser Vorbereitungsphase nicht freigeschaltet.",
        ] },
        { title: "Was diese Website nicht verspricht", paragraphs: [
          "Ein Katalogeintrag ist weder eine Empfehlung noch eine Prüfung von Qualifikation, Zulassung, Versicherung, Verfügbarkeit, Preis oder Arbeitsqualität. Es werden keine Vermittlung und kein Vertragsabschluss angeboten.",
          "Es gibt derzeit keine für Deutschland bestätigten Werbepakete oder Preise. Verbindliche Nutzungs- und Anbieterinformationen müssen vor einem späteren Start vervollständigt werden.",
        ] },
        { title: "Fragen und rechtliche Hinweise", paragraphs: [
          "Die Kontaktseite nennt die im bestehenden Website-Konfigurationsstand eingetragene E-Mail-Adresse. Der Betreiber muss vor einer Veröffentlichung noch bestätigen, dass sie erreichbar ist, und seine vollständigen Anbieterangaben ergänzen.",
        ] },
      ]),
      privacy: page("Datenschutzhinweise für Deutschland", "Diese Hinweise beziehen sich auf den gegenwärtigen, lesbaren deutschen Gewerke-Katalog und benennen offen, was über die technische Verarbeitung noch geklärt werden muss.", [
        { title: "Wer verantwortlich ist", paragraphs: [
          "Die Marke Fachmeister.eu allein benennt keine verantwortliche natürliche oder juristische Person. Der vollständige Name und die ladungsfähige Anschrift des Verantwortlichen sowie ein bestätigter Datenschutz-Kontakt sind noch nicht hinterlegt. Das ist ein offener Betreiber-Fakt und muss vor einer Erhebung personenbezogener Angaben ergänzt werden.",
        ] },
        { title: "Daten im Katalog und im Browser", paragraphs: [
          "Auf den vorbereiteten Katalogseiten können Sie Gewerke lesen und die Kategorieliste lokal im geöffneten Dokument filtern. Diese Suche wird im aktuellen Katalog-Code nicht als Anfrage an einen Suchdienst übermittelt. Die deutschen Katalogseiten fragen den Standort des Geräts nicht über die GPS- oder Browser-Geolocation-API ab.",
          "Die Seiten laden Schriftarten von Google Fonts über fonts.googleapis.com und fonts.gstatic.com. Beim Abruf einer externen Schriftdatei wird eine Verbindung zu Google hergestellt; die dabei anfallenden Verbindungsdaten und eine mögliche Übermittlung in ein Drittland sind vom Betreiber noch anhand der tatsächlich eingesetzten Konfiguration und Vertragslage zu prüfen.",
          "Beim Aufruf einer Seite sendet Ihr Browser notwendige technische Anfragen an die Website und ihre Auslieferungsdienste. Dabei können Verbindungsdaten wie IP-Adresse, Zeitpunkt, angeforderte Datei und Browserinformationen technisch sichtbar werden. Ob und wie lange solche Daten protokolliert werden, welche Hosting-Unternehmen sie erhalten und auf welcher Grundlage dies erfolgt, ist nicht abschließend verifiziert.",
        ] },
        { title: "Formulare, Konten und öffentliche Beiträge", paragraphs: [
          "Die deutsche Katalog-Vorbereitungsphase nimmt über diese Katalogseiten keine Registrierung, kein Nutzerkonto, keine Stellenanzeige und keinen Auftrag entgegen. Senden Sie keine vertraulichen oder sensiblen Angaben über einen noch nicht freigeschalteten Einreichungsweg.",
          "Es gibt in der geprüften Katalogsuche keine Kontoerstellung oder serverseitig gespeicherten Suchprofile. Sollte später eine Eingabe- oder Kontaktfunktion aktiviert werden, müssen Zweck, Rechtsgrundlage, Empfänger, Speicherfrist und Löschweg vorab konkret beschrieben werden.",
        ] },
        { title: "Ihre Rechte und Anfragen", paragraphs: [
          "Datenschutzrechte können gegenüber dem tatsächlichen Verantwortlichen geltend gemacht werden. Da dessen vollständige Identität und Zustellanschrift noch fehlen und die eingetragene E-Mail-Erreichbarkeit nicht bestätigt ist, kann diese Seite noch keinen verlässlichen Zustellweg für Anträge zusagen.",
          "Für Deutschland ist die jeweils zuständige Datenschutzaufsichtsbehörde des Bundeslands ein möglicher Beschwerdeweg. Die zuständige Behörde richtet sich nach dem tatsächlichen Sitz des Verantwortlichen; dieser ist noch nicht bekannt.",
        ] },
        { title: "Vor dem Start noch zu klären", paragraphs: [
          "Der Betreiber muss Hosting- und Schriftarten-Dienstleister, Serverprotokolle und Löschfristen, Datenübermittlungen, Sicherheitsmaßnahmen sowie einen erreichbaren Datenschutzkontakt dokumentieren. Diese offenen Punkte sind nicht durch eine pauschale Aussage über Datenschutzkonformität ersetzt.",
        ] },
      ]),
      cookies: page("Cookie- und Speicherhinweise", "Der vorbereitete deutsche Gewerke-Katalog hat kein Cookie-Einwilligungsfenster und speichert keine Analytics- oder Werbe-Cookies in seinem Katalog-Code.", [
        { title: "Cookies auf den Katalogseiten", paragraphs: [
          "Die geprüften deutschen Katalog-Komponenten setzen selbst keine Cookie-Dateien. Ein technisch vorhandenes Cookie-Element in einer ungenutzten UI-Komponente ist kein Nachweis dafür, dass dieses Cookie auf den Katalogseiten gesetzt wird.",
          "Im geprüften Katalog-Code sind weder Google Analytics noch ein Meta/Facebook-Pixel oder ein anderer Webanalyse-Dienst eingebunden. Deshalb werden hier keine erfundenen Analyse-Cookie-Namen, Laufzeiten oder Einwilligungseinstellungen aufgeführt.",
        ] },
        { title: "Externe Schriftarten", paragraphs: [
          "Die Website bindet Schriftarten von Google Fonts nach. Dafür verbindet sich Ihr Browser mit Google-Servern. Das ist eine externe Ressourcenanfrage und nicht dasselbe wie ein von dieser Website gesetztes Cookie. Verantwortlicher, Konfiguration, Übermittlungsgrundlage und etwaige Einwilligungsanforderungen müssen vor dem Start geprüft werden.",
        ] },
        { title: "Browser-Speicher und Steuerung", paragraphs: [
          "Der deutsche Katalogfilter hält die Suchzeichenfolge nur im aktuellen Seitenzustand; der geprüfte Katalogcode legt sie nicht dauerhaft in Cookie oder localStorage ab. Es gibt auf diesen Seiten derzeit kein Bedienfeld zum Ändern einer Cookie-Einwilligung, weil im Katalog kein entsprechendes Einwilligungswerkzeug eingerichtet ist.",
          "Sie können externe Schriftarten durch Browser- oder Netzwerk-Einstellungen blockieren. Ohne sie verwendet Ihr Browser verfügbare Ersatzschriftarten; andere Website-Funktionen sollten davon unabhängig bleiben.",
        ] },
        { title: "Umfang dieser Information", paragraphs: [
          "Diese Beschreibung gilt für die vorbereiteten deutschen Katalogseiten, nicht automatisch für andere Bereiche oder künftig eingeschaltete Dienste. Vor jeder Änderung, die nicht notwendige Speichertechnologien oder Drittanbieter einführt, müssen tatsächliche Namen, Zwecke, Anbieter, Speicherdauer und ein geeigneter Einwilligungsweg ermittelt werden.",
        ] },
      ]),
      terms: page("Nutzungshinweise für Deutschland", "Diese verständlichen Vorabhinweise beschreiben den derzeit lesbaren Katalog. Sie sind keine fertig geprüften AGB für ein gestartetes Vermittlungs- oder Inseratedienst-Angebot.", [
        { title: "Derzeitige Leistung", paragraphs: [
          "Im deutschen Vorbereitungsstand ist der öffentliche Zweck die Ansicht einer redaktionell angelegten Liste von Gewerken und Unterkategorien. Die Katalogsuche filtert die angezeigten Begriffe. Registrierung, Anmeldung, öffentliche Profile, Inserate, Auftragsvermittlung und Einreichungsformulare sind nicht freigeschaltet.",
          "Mit dem Aufruf des Katalogs kommt daher kein Auftrag zur Vermittlung, kein Handwerkervertrag und keine kostenpflichtige Werbevereinbarung zustande. Der Katalog verspricht keine bestimmte Anzahl oder Qualität von Betrieben.",
        ] },
        { title: "Sachgerechte Nutzung und Inhalte", paragraphs: [
          "Nutzen Sie die Website rechtmäßig und versuchen Sie nicht, sie zu beeinträchtigen, zu umgehen oder unbefugt auszulesen. Die Kategorieliste dient der allgemeinen Orientierung; prüfen Sie wichtige fachliche und rechtliche Anforderungen eigenständig.",
          "Eine Kategoriebezeichnung stellt keine Zusicherung dar, dass eine bestimmte Leistung in Deutschland angeboten wird oder eine konkrete Person zur Ausführung berechtigt ist.",
        ] },
        { title: "Preise, künftige Funktionen und Anbieter", paragraphs: [
          "Für den derzeitigen Katalog werden keine Gebühren berechnet und es wird kein Preis für künftige Funktionen zugesagt. Etwaige Preise und Leistungsbedingungen müssten vor einer Buchung klar mitgeteilt und gesondert vereinbart werden.",
          "Die vollständige rechtliche Identität des Anbieters, eine zustellfähige Anschrift, Register- und gegebenenfalls Steuerangaben sowie das anwendbare Vertragsregime sind noch offen. Deshalb sind diese Vorabhinweise nicht als vollständiger Ersatz für vor einem Start erforderliche Vertragsbedingungen gedacht.",
        ] },
        { title: "Änderungen und zwingende Rechte", paragraphs: [
          "Der Katalog kann zur Pflege oder Prüfung angepasst oder zeitweise nicht erreichbar sein. Nichts in diesen Hinweisen schränkt zwingende Verbraucherrechte oder sonstige zwingende gesetzliche Rechte ein.",
        ] },
      ]),
      about: page("Über Fachmeister in Deutschland", "Fachmeister.eu bereitet eine deutsche Informationsseite mit einer durchsuchbaren Übersicht von Gewerken vor.", [
        { title: "Was wir hier aufbauen", paragraphs: [
          "Der deutsche Bereich ist in der Vorbereitungsphase. Er soll einen klaren Überblick über Gewerke und Unterkategorien geben, damit Interessierte Leistungen und Begriffe leichter einordnen können.",
          "Die Seite ist keine bereits gestartete Vermittlungsplattform. Öffentliche Fachkräfteprofile, Inserate, Anmeldungen und Einreichungen sind derzeit nicht verfügbar.",
        ] },
        { title: "Keine unbelegten Qualitätsversprechen", paragraphs: [
          "Die bloße Aufnahme eines Gewerks in den Katalog bedeutet weder eine Prüfung von Betrieben noch eine Empfehlung, Zertifizierung oder Qualitätsgarantie. Der Katalog enthält keine Aussage, dass ein bestimmter Betrieb aktuell freie Kapazitäten hat.",
          "Über Team, Unternehmensform, Sitz oder Gründungsdatum liegen für diese Länderfassung keine verifizierten Angaben vor. Wir erfinden dazu keine Zahlen oder Unternehmensgeschichte.",
        ] },
        { title: "Nächster Schritt", paragraphs: [
          "Vor einem Start müssen lokale Anbieterangaben, erreichbare Kontaktwege, die tatsächlichen Funktionen und die dafür benötigten rechtlichen Informationen bestätigt werden.",
        ] },
      ]),
      contact: page("Kontakt für Deutschland", "Diese Länderfassung befindet sich in Vorbereitung; auf den Katalogseiten ist kein Kontaktformular freigeschaltet.", [
        { title: "Allgemeine Fragen", paragraphs: [
          "Die bestehende Website-Konfiguration führt info@fachmeister.eu als Kontaktadresse. Die Erreichbarkeit dieses Postfachs ist nicht unabhängig bestätigt; die Betreiberseite muss sie vor einer Veröffentlichung oder der Bearbeitung von Anfragen prüfen.",
          "Telefonnummer und postalische Betreiberanschrift werden hier nicht angegeben, weil die im älteren Seitenbestand gezeigten Werte nicht als verifiziert gelten.",
        ] },
        { title: "Was Sie derzeit tun können", paragraphs: [
          "Sie können den öffentlichen Gewerke-Katalog ansehen und darin Begriffe durchsuchen. Registrierung, Bewerbungen, Inserate, Aufträge und Kontaktformulare sind während der Vorbereitung nicht freigeschaltet.",
          "Bitte übermitteln Sie keine Ausweisdaten, Zahlungsdaten, Gesundheitsdaten oder andere vertrauliche Informationen über nicht freigeschaltete Funktionen.",
        ] },
        { title: "Betreiberangaben", paragraphs: [
          "Für eine vollständige Kontakt- und Anbieterinformation fehlen noch der rechtliche Name des Betreibers, die zustellfähige Anschrift und die Bestätigung eines erreichbaren Kontaktwegs. Siehe die offenen Betreiberangaben im Impressum.",
        ] },
      ]),
      howItWorks: page("So funktioniert der Katalog in Deutschland", "Derzeit können Sie eine Kategorienübersicht ansehen und lokal nach einem Begriff filtern; eine Vermittlung findet noch nicht statt.", [
        { title: "1. Gewerke ansehen", paragraphs: [
          "Öffnen Sie die Länderübersicht und wählen Sie ein Gewerk oder eine Unterkategorie. So erhalten Sie einen strukturierten Überblick über die derzeit redaktionell eingepflegten Bezeichnungen.",
        ] },
        { title: "2. Begriffe durchsuchen", paragraphs: [
          "Geben Sie einen Suchbegriff in die Katalogsuche ein. Die aktuelle Suche filtert die sichtbaren Katalogbegriffe im Browser; sie sucht nicht nach echten, geprüften Betrieben.",
        ] },
        { title: "3. Noch keine Anfrage oder Vermittlung", paragraphs: [
          "Es sind keine registrierten Profile oder freigegebenen Einreichungen für diese Vorbereitungsansicht zugesichert. Sie können über diese Länderfassung weder ein Angebot anfordern noch einen Auftrag, eine Stelle oder ein Fachkräfteprofil veröffentlichen.",
          "Wenn Funktionen später geöffnet werden, werden Schritte, Voraussetzungen und Bedingungen vor der Eingabe kenntlich gemacht. Bis dahin sollten Sie für die Beauftragung eines Betriebs dessen Qualifikation, Berechtigung, Versicherung, Preis und Referenzen selbst prüfen.",
        ] },
      ]),
      advertising: page("Werbung und Kooperationen in Deutschland", "Für den deutschen Vorbereitungs-Katalog werden derzeit keine Werbeplätze oder Anzeigenpakete angeboten.", [
        { title: "Aktueller Stand", paragraphs: [
          "Die Länderfassung ist ein lesbarer Katalog in Vorbereitung. Es gibt hier keine bestätigte Buchungsmöglichkeit, Werbeinventar, Reichweitenzahl, Leistungszusage oder Preisliste.",
          "Die Website hat in anderen Komponenten technischen Code für bestimmte Werbeflächen. Das allein belegt weder, dass Werbung auf diesen Katalogseiten ausgespielt wird, noch dass ein Anzeigenangebot für Deutschland verfügbar ist.",
        ] },
        { title: "Anfragen", paragraphs: [
          "Ein Werbeformular oder verbindlicher Anfrageweg ist nicht freigeschaltet. Die bestehende Konfiguration nennt info@fachmeister.eu; ob die Adresse erreichbar ist, muss vor einer Nutzung bestätigt werden.",
        ] },
        { title: "Vor einer Buchung", paragraphs: [
          "Vor einem späteren Angebot sind Anbieteridentität, Länder-Verfügbarkeit, Platzierung, Laufzeit, Preis, Zielgruppen- und Messverfahren sowie Datenschutz- und Kennzeichnungspflichten konkret festzulegen. Es werden keine Preise oder Ergebnisse vorweggenommen.",
        ] },
      ]),
      imprint: page("Impressum und Anbieterangaben für Deutschland", "Die rechtliche Anbieteridentität ist noch nicht vollständig bestätigt. Der Domainname allein ist kein Unternehmensname oder vollständiges Impressum.", [
        { title: "Bekannte Website-Angaben", paragraphs: [
          "Website/Markenbezeichnung: Fachmeister.eu. Im bestehenden Website-Konfigurationsstand ist info@fachmeister.eu eingetragen; die Zustellbarkeit ist nicht unabhängig geprüft.",
          "Es wird hier absichtlich keine Unternehmensbezeichnung, Rechtsform, Sitz, Geschäftsanschrift, Register- oder Umsatzsteuer-Identifikationsnummer, vertretungsbefugte Person oder redaktionell verantwortliche Person ergänzt, weil solche Angaben nicht verifiziert vorliegen.",
        ] },
        { title: "Vor Veröffentlichung zu ergänzen", paragraphs: [
          "Der Betreiber muss seine vollständige rechtliche Identität und eine ladungsfähige Postanschrift bestätigen und die für Deutschland geltenden Anbieterkennzeichnungen und verantwortlichen Personen prüfen. Je nach tatsächlicher Tätigkeit können weitere Pflichtangaben gelten.",
          "Auch Hosting-Anbieter, technische Verantwortlichkeiten und Urheberrechtsangaben müssen anhand der tatsächlich eingesetzten Dienste und Rechteverhältnisse kontrolliert werden. Ältere Seiteninhalte sind hierfür kein verlässlicher Nachweis.",
        ] },
        { title: "Keine Zustelladresse", paragraphs: [
          "Die fehlenden Angaben sind ein ausdrücklicher Veröffentlichungsblocker. Diese Seite stellt keine vollständige Anbieterkennzeichnung dar, solange der Betreiber die Pflichtangaben nicht nachweist und freigibt.",
        ] },
      ]),
    },
  },
};