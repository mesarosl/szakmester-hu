# Fachmeister Österreich – öffentliche Seitenabdeckung

Abgleich für die getrennte `/at`-Oberfläche. Die Einträge unterscheiden vorhandene, codegestützte Funktionen von nicht bestätigten oder noch unvollständigen Paritäten; dies ist ausdrücklich keine Vollständigkeitserklärung.

## Verbindliche Nummern- und Reihenfolgenparität

Jede Eigentümer-Prüfnummer muss denselben Inhalt und dieselbe Funktion an derselben relativen Stelle wie auf der aktuellen Live-Seite szakmester.hu bezeichnen. Eine gleiche Ziffer auf einem anderen oder unvollständigen Block ist keine Parität. Die HU-Referenz darf nicht an die österreichische Abweichung angepasst werden.

Der ausschließlich lesende Live-Abgleich über elf öffentliche Seitenpaare hat diese Anforderung **nicht bestanden**. Unter anderem verwendet der AT-Katalog den Seitenpräfix 12 statt 2, die Fachbetriebssuche 13 statt 3, „Über uns“ 14 statt 7 und die Fachbetriebsanzeigen 15 statt 9. Auch Startseitenblöcke sind anders nummeriert und angeordnet. Die Demo-Anzeigen befinden sich nicht an derselben relativen Stelle wie in der HU-Referenz.

Reproduzierbare Erfassung: `scripts/network-platforms/at-section-order-audit.cjs`; Ergebnisdateien unter `generated-artifacts/fachmeister-section-audit/`. Der Abgleich umfasst sichtbare öffentliche Prüfnummern nach vollständigem Scrollen, nicht geschlossene Dialoge oder angemeldete Konten. Nicht eindeutig zugeordnete Elemente und ungeprüfte Interaktionen gelten ausdrücklich nicht als bestätigt.

## Bereits zugeordnete öffentliche Seiten

| Öffentliches Seitenbild | Österreichischer Einstieg | Aktuelle Implementierung / Status |
| --- | --- | --- |
| Startseite | `/at` | `CountryHomeAdapter` zeigt vor dem vorhandenen CountryHome-Inhalt den fünfteiligen HU-Quellslider mit kopierten Originalbildern unter deutschen Dateinamen und echten `/at`-Zielen. Der native Próba-Controller platziert seine Demo danach; vorhandene Sektionen bleiben erhalten. AT-CSS ordnet den redaktionellen Inhalt näher an die HU-Reihenfolge. |
| Gewerke-Katalog und Kategorie-Suche | `/at/gewerke`, `/at/gewerke/:slug`, `/at/gewerke/:slug/:subslug` | `CountryPublicPages` rendert den freigegebenen Katalog, lokale AT-Bezeichnungen, Beschreibungen, Detailseiten und Suche. |
| Fachbetriebssuche | `/at/fachbetriebssuche` | `CountryPublicPages` filtert den bestehenden AT-Feed mit Text-, Bundesland-, Gewerkgruppen-, Gewerk- und Untergewerkfiltern; Suchergebnis- und Detailzustände bleiben an den bestehenden Feed gebunden. Regionseingabe bietet lokale AT-Ortsvorschläge. |
| Jobbörse / Aufträge | `/at/auftraege` | Derselbe Seitenarchetyp nutzt den AT-Auftragsfeed, Gewerkegruppen-/Kategorie-, Bundesland-, Ort-, Reihenfolge-, Status-, Fehler- und Leerzustände sowie Detailauswahl. |
| Arbeitssuchende | `/at/arbeitssuchende` | Der öffentliche AT-Suchfeed behält seine Länder-, Berufs-, Beschäftigungs- und Statusfilter; die AT-Seite erhält dieselben lokalen Gewerkegruppenfilter. Keine Worker-Karte hinzugefügt (separat beim Hauptagenten). |
| Tipps & Tricks | `/at/tipps-tricks` | Länderredaktioneller Inhaltsbereich im bestehenden AT-Seitenarchetyp. |
| Über Fachmeister / Info | `/at/ueber-uns`, `/at/informationen` | Länderbezogene Infoseiten und Inhaltsdaten werden über `CountryPublicPages` geladen. |
| Kontakt | `/at/kontakt` | AT-Kontaktinhalt und vorhandene Kontakt-/Versandstatusanzeige; keine Zustellung über einen simulierten Erfolg. |
| Rechtliches | `/at/rechtliches/:slug`, `/at/preise` | Länderbezogene Rechtstexte und Preis-/Werbeinformationen werden über die vorhandenen redaktionellen Inhalte abgebildet. |
| Fachbetriebsanzeigen | `/at/meisteranzeigen` | Bestehender Anzeigen-Einstieg bleibt bestehen. Der sichtbare Verwaltungsbereich ist derzeit ein leerer Integrations-Slot; vollständige Verwaltung ist damit nicht nachgewiesen. |
| Marktplatz und Vermietung | `/at/webshop` | Leitet zum vorhandenen `premium-shop/index.php`-Dienst mit `country=AT` weiter; dessen Live-Verfügbarkeit ist separat zu prüfen. |
| Konto | `/at/konto` | Verwendet bestehende Statusendpunkte, AT-Onboarding-Webkomponente und Arbeitssuchenden-Konto-Links. Eingeloggte Freigabe- und Datenschutzabläufe sind nicht vollständig nachgewiesen. |
| SOS 0–24 | Header-Link aus `/at` | Auf die bestehende SOS-PHP-Seite mit `country=AT` verlinkt. Länderunterstützung und österreichische Zielseiten-Texte sind noch live zu bestätigen. |

## Noch nicht als gleichwertig bestätigt

- Eingeloggte Verwaltungs-, Veröffentlichung-, Freigabe- und Datenschutzabläufe.
- Die aktuelle HU-Arbeitssuchendenkarte mit separatem Stellenanbieter-Modus, gemeinsamem automatischem Suchformular und eigenständigem freigegebenem Stellenangebots-Dienst. Der Auftragsfeed darf nicht als Stellenangebotsfeed ausgegeben werden.
- Die vollständige Fachbetriebsanzeigenverwaltung (auf `/at/meisteranzeigen` ist aktuell ein Integrations-Slot).
- Live-Verfügbarkeit und vollständiger Länderumfang des Verkaufs-/Mietmarktplatzes.
- Ob der SOS-Dienst `country=AT` verarbeitet und seine gesamte Zieloberfläche auf österreichischem Deutsch ausgibt.
- Vollständiger sprachlicher Abgleich sämtlicher dynamischer Feed-Felder und redaktioneller Detailtexte mit österreichischem Sprachgebrauch. Gespeicherte Nutzerwerte werden nicht übersetzt.
- Das HU-Homepage-Preisraster wurde nicht übertragen: österreichische Preise/Tarife werden nicht aus HU-Werten abgeleitet. Der AT-Informations-/Preisbereich bleibt maßgeblich.
- Das HU Hero-Admin-Konfigurationsendpoint (`api/content.php` / `data/home-hero-defaults.json`) existiert im Fachmeister-Public-Asset-Verzeichnis nicht. Der AT-Slider verwendet daher die fünf HU-Quellfotos als optimierte WebP-Dateien mit deutschen Namen und lokalisierten, codegebundenen Inhalten statt eines nicht bestätigten Endpoints.

## Verifizierter Teilumfang

- TypeScript-Prüfung und statischer Produktionsbuild erfolgreich.
- Desktop-Startseite und mobile Arbeitssuchendenseite in der Vorschau geprüft; fehlende lokale PHP-Dienste sind damit nicht als funktionsfähig bestätigt.
- Guardierte AT-Veröffentlichung mit unveränderlichen Assets und einem ausschließlich für `/at` aktiven PHP-Ausgabefilter. Bestehende Sprach-/SEO-Dokumente bleiben erhalten.
- Elf öffentliche AT-Einstiege liefern die neue Frontend-Version. Alle fünf WebP-Fotos und die drei öffentlichen AT-Länderfeeds antworten erfolgreich; die Feeds waren zum Prüfzeitpunkt leer.
- Root-/DE-Module und Styles sowie die gemeinsamen Asset-Aliase wurden nicht überschrieben. Der gemeinsame PHP-Einstieg enthält lediglich die AT-begrenzte Asset-Auswahl.
- Dies ist ein öffentlicher Teilabgleich, keine vollständige Funktionsparität.

## Abgrenzung

Die AT-Navigation übernimmt die HU-Reihenfolge; der bestehende Gewerke-Einstieg bleibt zusätzlich erhalten. SOS nutzt `sos-notdienst.php?country=AT`. Die Ungarn-Seite, DE-Ausgabe, Länderfeeds, Konten und geschützten Daten wurden nicht verändert. Der gemeinsame PHP-Einstieg wurde ausschließlich um die AT-begrenzte Asset-Auswahl ergänzt.

## Noch nicht veröffentlichte Originalquell-Übernahme

- Die Komponenten unter `src/components/austria-source-home/` stammen aus dem ursprünglichen HU-Home-, HeroSlider- und HowItWorks-Aufbau. Sie ersetzen noch keine öffentliche Route.
- `src/components/austria-employment/` übernimmt die Zwei-Modus-Arbeitssuche aus der HU-Vorlage und ist an die neuen AT-Such-/Inseratverträge gebunden. Auch diese Komponenten sind noch nicht in den öffentlichen Router eingebunden.
- `php/at-employment-*.php` trennt österreichische Konten, Bundesländer, Arbeitgeberinserate und Zustimmung zur Veröffentlichung von HU/DE. Der bestehende Workers-Admin erhält die Moderation nur unter `COUNTRY === 'at'`.
- Die PHP-Prüfungen decken Länder-/Kontogrenzen, Herkunftsprüfung, Validierung, Freigabe, Ablauf, Rücknahme, private Felder, kombinierte Filter, Kartenstatistik, 20er-Seiten und isoliertes atomisches Speichern ab.
- Offene Freigabegrenzen: vollständige Übernahme aller übrigen öffentlichen HU-Seiten und ihrer nativen Ergänzungen; Hero-Verwaltung und Nachrichtenverwaltung mit AT-Speicherung; genehmigte AT-Paketdaten; komplette Routeneinbindung und authentifizierte Browserprüfung; Vergleich mit dem tatsächlich gerenderten aktuellen HU-Aufbau; gezielte Loopia-Veröffentlichung mit Rücklesekontrolle.
- Die neuen Originalquell-Komponenten sind noch nicht öffentlich eingebunden. Diese Quellübernahme ist ausdrücklich **keine fertige AT-Funktionsparität**. Eine davon unabhängige, gezielte Loopia-Korrektur platziert die bestehenden sechs Probe-Inserate unterhalb des Karten-/Suchbereichs statt vor dem Hero oder am Seitenende. Saubere und Hash-Einstiege von AT/DE sowie beide AT-Einstiege auf Mobilgeräten wurden auf diese Platzierung geprüft. Keine Profil-, Konto-, Katalog- oder Freigabedaten wurden geändert; dies bestätigt nicht die übrige Länderparität.

## Verbindliche paarweise Abnahme

Jede österreichische Haupt- und Unterseite wird mit ihrer aktuell gerenderten HU-Referenz verglichen. Eine reine Asset-, Quelltext- oder Seitennummernprüfung ersetzt diesen Vergleich nicht.

Für jedes entsprechende Seitenpaar müssen folgende Punkte einzeln belegt sein:

- Alle Abschnitte und Bänder sind vorhanden; Reihenfolge, Position, Breite, Höhe und Inhalt entsprechen der HU-Vorlage. Desktop und Mobilansicht sind getrennt zu prüfen.
- Auch Inhalte unterhalb des ersten Bildschirms, Footer, Dialoge und nach Interaktionen sichtbare Bereiche gehören zum Vergleich.
- Navigation, Schaltflächen, Karten, kombinierte Filter, Detailansichten und Fortsetzung der Trefferliste führen dieselben Aktionen aus.
- Formulare decken gültige und ungültige Eingaben, erfolgreiche und fehlgeschlagene Speicherung sowie vorhandene Bearbeitungs-/Rücknahme-/Löschaktionen ab. Ein Erfolgshinweis allein belegt keine gespeicherten Daten.
- Anmeldung, Rollen, Freigaben und Administratoraktionen greifen auf die richtigen österreichischen Datensätze zu; geschützte oder fremde Länder-/Kontodaten bleiben getrennt.
- Änderungen müssen nach Neuladen und beim zuständigen Admin sichtbar sein. Netzwerkfehler dürfen nicht als erfolgreicher Leerzustand gelten.

Offene oder nicht geprüfte Punkte bleiben ausdrücklich offen; sie dürfen nicht durch eine ähnliche Informationsfläche oder einen Platzhalter als erledigt markiert werden. Die deutsche Übernahme beginnt erst nach vollständiger österreichischer Abnahme und wird dann ebenso mit HU verglichen.
