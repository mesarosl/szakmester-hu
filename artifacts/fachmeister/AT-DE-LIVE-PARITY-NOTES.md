# Österreich und Deutschland – Abgleich mit der Live-Seite

Stand: 13. Oktober 2026. Maßstab ist die *aktuelle* öffentliche szakmester.hu, nicht eine ältere lokale Kopie. Beide Länder behalten ihre eigenen Sprach- und Länderkontexte. Diese Notiz beschreibt den überprüften Umfang, nicht eine Freigabe als vollständig gleichwertige Plattform.

## Österreich (`AT`, `/at`)
- Öffentliche Konto-Einstiege und Arbeitssuchenden-Seiten wurden im Gastmodus geprüft. PDF- und Office-Vorlagen stammen von den bestehenden ungarischen Vorlagen, wurden deutschsprachig angepasst und haben wieder die tatsächlichen Dateiformate. Eine Bildvorschau darf niemals die PDF-Datei überschreiben.
- Die 20 vorhandenen Testkategorien und ihre Fragen-IDs bleiben erhalten. Die Laufzeit regelt weiterhin 35 Fragen, 18 Sekunden pro Frage, die Freigabe der nächsten Frage nach der Rückmeldung und keine Punktzahl beim Abbruch. Die Fortschaltung im vollständigen Browserdialog ist nach der letzten Korrektur noch nicht erneut geprüft.
- Die Länderwahl ist im mobilen Menü ergänzt. SOS-Texte, Fußzeile und Beispiele für Ort und Koordinaten verwenden Österreich. Benutzerdefinierte Daten werden nicht automatisch übersetzt.
- Versicherungsanfragen sind ergänzt: Name, Telefon, optionale E-Mail, sechs Themen und ausdrückliche Zustimmung zur Weitergabe an die österreichische Fachmeister-Kontaktstelle. Die bestehende Checkliste bleibt erhalten; ihre Themenwahl und das Anfrageformular sind synchronisiert. Die Live-PHP-Schnittstelle hat eine ausdrücklich als technisch gekennzeichnete Testnachricht erfolgreich an den Mailserver übergeben. Ein tatsächlicher Posteingang ist damit nicht bewiesen.
- Offen: Eingeloggte Genehmigungs-, Datenschutz- und Veröffentlichungsabläufe sind nicht nachgewiesen. Zentrale Verkaufs-/Mietkatalogabfragen und Werbebanner liefern einen echten 503-Fehler; keine erfundenen Produkte oder Anzeigen einsetzen.

## Deutschland (`DE`, `/de`)
- Dieselben öffentlichen Konto- und Arbeitssuchenden-Einstiege sind vorhanden. PDF-/Office-Vorlagen und Tests sind deutschsprachig mit den gleichen Vorlagen, Kennungen und Regeln wie in Österreich. Die Dateiformate wurden lokal geprüft; die vollständige Browserinteraktion nach der Reparatur bleibt zu prüfen.
- Mobile Länderwahl sowie deutsche SOS-Texte, rechtliche Verweise und Beispiele für Ort/Koordinaten wurden angepasst. Die reine Textlokalisierung von Kontoformularen darf keinerlei vom Nutzer eingegebene Inhalte, Berechtigungen oder Formularwerte umschreiben.
- Dieselbe deutschsprachige Versicherungsanfrage leitet ausschließlich an die freigegebene deutsche Fachmeister-Kontaktstelle weiter. Der Server lehnt unbekannte Länder, andere Empfänger, fehlende Zustimmung und Fremd-Origin-Anfragen ab. Auch die deutsche technische Testnachricht wurde vom Mailserver angenommen; die Zustellung ins Postfach bleibt unbestätigt.
- Dieselben offenen Punkte gelten: keine behauptete Ende-zu-Ende-Freigabe bei eingeloggten Konten und ungelöste 503-Antworten für den zentralen Verkaufs-/Mietkatalog und die Banner.

Änderungen an zentral administrierten Kategorien, aktiven Anzeigen, Nutzerdaten oder genehmigten Profilen gehören nicht in einen statischen Veröffentlichungsabgleich. Nur öffentlich freigegebene Code- und Assetdateien gezielt auf Loopia hochladen und anschließend per HTTP prüfen.

Die Replit-Vorschau führt die PHP-Dateien nicht aus. Dort kann der Versand deshalb als nicht verfügbar angezeigt werden, mit einer direkten E-Mail-Alternative. Maßgeblich für die Sendefunktion sind die Live-PHP-Prüfungen auf Loopia, nicht eine simulierte Erfolgsmeldung in der Vorschau.
