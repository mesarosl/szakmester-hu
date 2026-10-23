# Fachmeister Österreich – Source-first Umsetzung und offene Parität

**NICHT QUELLENGLEICH, NICHT ZUR VERÖFFENTLICHUNG FREIGEGEBEN.**

Die neuen AT-Seiten sind weiterhin ein unvollständiger Entwurf. Separate Routen und erfolgreiche TypeScript-Prüfungen sind keine Bestätigung einer vollständigen Originalkopie. Unter anderem sind die redaktionellen Innenseiten gekürzt, die eigenständige Arbeitgeber-/Arbeitssuchenden-Funktion nicht vollständig angeschlossen und die nativen HU-Ergänzungen nicht vollständig übertragen. Diesen Entwurf nicht als Erfüllung des Auftrags veröffentlichen.

Die elf öffentlichen HU-/AT-Seiten wurden tatsächlich gepaart inventarisiert; der Stand liegt unter `generated-artifacts/fachmeister-section-audit`. Die DOM-Blockzahlen sind dabei kein Funktionsnachweis und müssen wegen dynamischer Anzeigen und verschachtelter Elemente auch nicht identisch sein. Entscheidend sind Inhalt, Reihenfolge und Bedienung der entsprechenden Originalabschnitte.

Der vollständige Source-Publisher verlangt eine erfolgreiche, zum konkreten Build gehörende Abnahme aller elf Seiten. Der vorhandene Finder-Test allein erfüllt diese Abnahme ausdrücklich nicht.

## Umsetzung in diesem Arbeitsschritt

Die AT-Startseite nutzt jetzt `src/components/austria-source-home/AustriaSourceHome.tsx` statt `CountryHomeAdapter` und des generischen Country-Platform-Home-Layouts. Die Original-HU-Hero-, Promotions- und How-it-works-Komponenten der vorhandenen Quellübernahme bleiben dabei erhalten. Ergänzt wurden der echte AT-Bundesländer-/Gewerkesucher sowie ein österreichisch beschrifteter Katalog-Einstieg, der die vorhandenen, geprüften Elternkategorie-IDs und ihre bestehende Gruppen-Zuordnung verwendet. Die lokalen IDs, Elternbeziehungen und Reihenfolge der Taxonomie wurden nicht geändert.

Die österreichischen Einstiege `/at/meisteranzeigen` und `/at/webshop` verwenden den vorhandenen Service-Launcher statt der pausierten Vorschauseite. Dieser leitet weiterhin zu `master/dashboard.php?country=AT` beziehungsweise `premium-shop/index.php?country=AT`; der Backend-Vertrag wird nicht simuliert. Die DE-Routen wurden nicht geändert.

## Quellen- und Nummernreferenz

Die geprüfte HU-Referenz ist nicht allein `src/pages/Home.tsx`. Die Live-Aufnahmen in `generated-artifacts/fachmeister-section-audit/` enthalten native, live gerenderte Ergänzungen und deren Reihenfolge. Die öffentliche Live-Audit-Zusammenfassung vom vorliegenden Stand zählt:

| HU-Prüfseite | HU-Blöcke | AT-Blöcke | Noch unbestätigte HU-Blöcke |
| --- | ---: | ---: | ---: |
| 1 Startseite | 255 | 76 | 230 |
| 2 Gewerke-Katalog | 47 | 17 | 44 |
| 3 Fachbetriebssuche | 247 | 13 | 245 |
| 4 Jobbörse | 66 | 13 | 64 |
| 5 Arbeitssuchende | 213 | 89 | 179 |
| 6 Tipps & Tricks | 74 | 37 | 56 |
| 7 Über uns / Info | 42 | 15 | 41 |
| 8 Kontakt | 62 | 12 | 60 |
| 9 Meisteranzeigen | 60 | 12 | 57 |
| 10 Shop / Vermietung | 28 | 17 | 20 |
| 11 SOS 0–24 | 22 | 12 | 12 |

Diese Werte stammen aus dem gepaarten DOM-/Overlay-Audit (`summary.json`), nicht aus einer React-Quelltextzählung. Sie zeigen ausdrücklich, dass die aktuelle AT-Oberfläche **keine vollständige Live-Parität** erreicht. Die HU-Prüfnummern und Funktionszuordnungen bleiben die Referenz; sie wurden nicht an die AT-Abweichungen angepasst.

## Weiterverwendete öffentliche AT-Flächen

- `/at/gewerke`, Detail- und Unterdetailrouten: bestehender lokalisierter Katalog auf denselben geprüften IDs.
- `/at/fachbetriebssuche`, `/at/auftraege` und `/at/arbeitssuchende`: bestehende AT-Länderfeeds, Filter, Detailzustände und Lade-/Fehler-/Leerzustände über `CountryPublicPages`.
- `/at/tipps-tricks`, `/at/ueber-uns`, `/at/informationen`, `/at/kontakt` und Rechtliches: vorhandene Länderinhalte und Kontaktstatus.
- `/at/meisteranzeigen` und `/at/webshop`: vorhandene AT-Serviceziele; deren vollständige Live-Verfügbarkeit ist keine Frontend-Paritätsbehauptung.
- SOS bleibt auf dem vorhandenen `sos-notdienst.php?country=AT`-Ziel. Länderumfang und österreichische Oberfläche müssen dort separat bestätigt werden.

Diese verbleibenden öffentlichen Seiten verwenden weiterhin `CountryPublicPages` und damit kein vollständiges, quellgetreues Layout-Mirror. Die Homepage-Erweiterung ist ein konkreter Source-first-Schritt, keine Erklärung, dass alle elf Seiten fertig übernommen wurden.

`useCountryPublicFeed` akzeptiert nun `submissionsPaused` als echten booleschen Statuswert und übergibt ihn weiter, statt Einträge mit `false` pauschal als ungültig zu verwerfen. Feed-Laden und öffentliche Quellaktionen werden durch diesen Status nicht clientseitig abgeschaltet; bei Transport- oder Vertragsfehlern bleibt der Fehlerzustand sichtbar.

## Implementierungsentscheidung

`official-country-mirror.cjs` ist kein AT-Publisher und erlaubt keine Übernahme von AT-Einstieg/Assets über seinen freigegebenen Länderumfang. Der Romanian-localizer transformiert festgelegte Textliterale in einem Mirror-Pfad, ersetzt aber keine fehlenden Abschnitte, nativen Browser-Overlays, Seitenrouten oder länderspezifischen Form-/API-Verträge. Deshalb wurde keine blinde Vollkopie oder Text-Rewrite-Pipeline auf AT angewendet. Stattdessen werden freigegebene originale React-Bausteine selektiv genutzt; landesspezifische Daten und bestehende AT-Dienste bleiben an ihren AT-Verträgen. PHP, Admin, Kontodaten, HU-Profile, Secrets und DE-Dateien wurden nicht kopiert oder verändert.

## Noch offene Source- und Vertragsarbeit

- Native HU-Overlays, Anzeigenpositionen, Reihenfolge und Eigentümer-Prüfnummern auf allen elf Seiten einzeln mit den AT-Paaren abgleichen und fehlende Source-Bausteine ohne Umnummerierung übertragen.
- Die aktuelle HU-Arbeitssuchenden-Karte, Arbeitgebermodus, gemeinsames automatisches Suchformular und freigegebener Stellenangebots-Dienst sind nicht mit dem Auftragsfeed gleichzusetzen. Ein vollständiger AT-Vertrag für diesen Ablauf ist noch nicht bestätigt; daher wurde kein Jobfeed als Stellenangebot ausgegeben.
- Vollständige Meisteranzeigen-Verwaltung inklusive bestehender AT-Veröffentlichungs-/Rücknahme-/Löschaktionen muss anhand des tatsächlichen authentifizierten AT-Dienstes geprüft werden.
- Preise/Pakete, Shop-Bestand und Vermietung dürfen nur nach Bestätigung ihrer bestehenden österreichischen Daten- und Serviceverträge gespiegelt werden.
- SOS muss auf `country=AT`, Österreich-Bezeichnungen, Versand, Rückmeldung und Empfänger geprüft werden.
- Sämtliche redaktionellen und dynamischen Texte sind noch nicht vollständig auf österreichisches Deutsch abgeglichen.
- Der sichtbare Live-Abgleich muss nach Einbindung aller Bausteine wiederholt werden. Es wurde weder ein Browser-/Screenshot-Test noch ein Build, Testlauf oder FTP-Vorgang ausgeführt.

### Verträge zur Bestätigung durch den Hauptagenten

- **Öffentliche Marktfeeds:** `GET /php/markets/at/listings.php?type=masters|workers|jobs`. Bestätigen, dass `country`, `type`, `items`, `total` und `submissionsPaused` (echter boolescher Status) dem tatsächlichen AT-Vertrag entsprechen. `jobs` bleibt der Munkabörze-Auftragsfeed.
- **Arbeitssuchenden-Karte / Stellenangebote:** `GET /php/at-employment-search.php?mode=seekers|offers&offset=…&limit=20&…` sowie `GET /php/at-employment-offers.php` für ausschließlich AT-Kontostatus und eigene Inserate. Die bereits vorhandenen Client-Schreibverträge sind `POST /php/at-employment-offers.php` mit authentifiziertem Cookie, `X-CSRF-Token` und `action=submit|withdraw`; vor einer Routenintegration Auth-/CSRF-, Zustimmung-, Eigentums-, Freigabe- und Rücknahmeprüfungen anhand des PHP-Verhaltens bestätigen. Diese Daten sind keine Munkabörze-Aufträge.
- **Meisteranzeigen:** `master/dashboard.php?country=AT` und seine AT-Admin-/Veröffentlichungsverträge; verifizieren, dass Registrierung, Bearbeitung, Zustimmung, Freigabe, Rücknahme und Löschung nur AT-Datensätze betreffen.
- **Marktplatz/Vermietung:** `premium-shop/index.php?country=AT`; Länderfilter, Angebot, Kontakt und jede Bestell-/Mietaktion samt Fehlerantworten bestätigen.
- **SOS/Kontakt:** `sos-notdienst.php?country=AT`; AT-Verarbeitung, österreichische Empfänger/Ortsangaben, Persistenz und Versandfehler bestätigen.

Diese Vertragsliste ist eine Abnahmeanforderung, keine Behauptung, dass jeder Dienst verfügbar oder durch den Frontend-Code vollständig verifiziert ist.
