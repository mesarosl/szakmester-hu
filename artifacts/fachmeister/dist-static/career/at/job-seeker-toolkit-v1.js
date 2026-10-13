(function () {
  'use strict';

  var script = document.currentScript;
  var parity = window.CareerCountryParity;
  var config = parity && parity.config || window.__careerCountryParity || {};
  var baseUrl;
  try {
    baseUrl = parity ? parity.assetBase(script, '../') :
      new URL(script && script.getAttribute('data-base') || '../', script && script.src ? script.src : window.location.href);
  } catch (error) { baseUrl = new URL('../', window.location.href); }
  if (!baseUrl.pathname.endsWith('/')) baseUrl.pathname += '/';

  var ROOT_ID = 'jst-job-seeker-toolkit-v1';
  var careerSlider = null;
  var MODAL_ID = 'jst-job-seeker-modal-v1';
  var cachedManifest = null;
  var loadingPromise = null;
  var observerTimer = null;
  var currentModal = null;
  var previousFocus = null;
  var previousBodyOverflow = '';
  var mountedRoute = false;

  var guideContent = [
    {
      title: "Gespräch im Vorstellungsgespräch",
      intro: "Ein gutes Gespräch ist keine Präsentation: Höre auf die Frage und antworte aus deiner eigenen Erfahrung.",
      points: [
        "Höre die Frage zu Ende an, antworte kurz und ehrlich. Nenne ein konkretes, reales Beispiel dafür, was du gemacht hast und wie das Ergebnis war.",
        "Kläre das Gehalt respektvoll und direkt. Frage nach dem Lohn, der Arbeitszeit und den Bedingungen, wenn etwas unklar ist.",
        "Behaupte keine Fachkenntnisse, über die du nicht verfügst. Sage genau, was du selbstständig kannst und wobei du eine Einarbeitung bräuchtest.",
        "Vermeide Beleidigungen, Gerüchte, diskriminierende Bemerkungen, Schimpfwörter und das Unterbrechen der anderen Person.",
        "Teile nicht mehr über dein Privatleben mit als nötig. Blickkontakt ist nicht verpflichtend; sprich so, wie es für dich natürlich und angenehm ist.",
        "Eine Vorstrafe gehört nicht zu den routinemäßigen Angaben im Lebenslauf. Wenn eine rechtmäßige und begründete, mit der Tätigkeit zusammenhängende Frage aufkommt, antworte sachlich; gib sensible Daten nicht unnötig preis."
      ]
    },
    {
      title: "Ankunft beim Vorstellungsgespräch",
      intro: "Vorbereitung und pünktliches Erscheinen helfen dir, dich auf das Gespräch zu konzentrieren.",
      points: [
        "Prüfe vorher die genaue Adresse, den Zugang und den Termin. Plane den Weg und etwas Reservezeit ein.",
        "Komme etwa 5–10 Minuten früher. Wenn du dich verspätest, rufe so bald wie möglich die Kontaktperson an und sage ehrlich, wann du ankommst.",
        "Wähle saubere, zur Arbeit und zur Situation passende Kleidung; achte auf grundlegende persönliche Hygiene.",
        "Schalte dein Telefon auf lautlos. Gehe nicht unter dem Einfluss von Alkohol oder anderen berauschenden Substanzen zum Gespräch.",
        "Sprich verständlich und realistisch über deine Sprachkenntnisse, beruflichen Fähigkeiten und Erfahrungen. Versprich nichts, was du nicht einhalten kannst.",
        "Blickkontakt ist keine Pflicht. Ruhige, respektvolle Kommunikation kann auf verschiedene Weise funktionieren.",
        "Über eine Vorstrafe musst du im Lebenslauf nicht routinemäßig berichten. Antworte nur auf eine rechtmäßige, begründete und mit der Stelle zusammenhängende Frage sachlich; lege sensible Daten nicht unnötig offen."
      ]
    },
    {
      title: "Bewerbung auf eine Online-Anzeige",
      intro: "Bevor du etwas abschickst, prüfe, wer dich kontaktiert hat und welche Daten verlangt werden.",
      points: [
        "Sieh dir den Firmennamen, die eigene Webdomain und die Kontaktdaten der Kontaktperson an. Bei verdächtigen Abweichungen prüfe die Anzeige über einen separaten, vertrauenswürdigen Kanal.",
        "Zahle niemals im Voraus Bewerbungs-, Vermittlungs-, Geräte- oder „Registrierungs“-Gebühren. Gib weder Bank-Zugangsdaten noch PIN, CVV oder dein Passwort weiter.",
        "Sende keine persönlichen Identifikationsnummern, Ausweisfotos oder deine vollständige Wohnadresse über ein unbekanntes Bewerbungsformular. Der Arbeitgeber soll nur tatsächlich notwendige Daten über einen geprüften, sicheren Kanal anfordern.",
        "Passe den Lebenslauf an die Stelle an und schreibe eine kurze, persönliche Nachricht dazu, warum du dich bewirbst. Halte dich an das verlangte Dateiformat und Betreffzeile.",
        "Prüfe das Ziel des Links, speichere eine Kopie der Anzeige und der Bewerbung. Öffne unerwartete, verdächtige Anhänge nicht und aktiviere keine Makros.",
        "Wenn etwas fehlt, frage nach Aufgaben, Vergütung, Arbeitsort und Arbeitszeiten. Auch auf Wunsch des Arbeitgebers musst du nicht alle deine persönlichen Daten preisgeben."
      ]
    }
  ];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function routeIsActive() {
    var path = (window.location.pathname || '').replace(/\/+$/, '');
    var hash = (window.location.hash || '').replace(/^#/, '').replace(/\/+$/, '');
    if (parity) return parity.isWorkerRoute();
    return /\/munkat-keresok$/i.test(path) || /^\/munkat-keresok(?:\/|$)/i.test(hash);
  }

  function assetUrl(relativePath) {
    if (typeof relativePath !== 'string' || !relativePath.trim()) return null;
    try {
      relativePath = config.imageMap && config.imageMap[relativePath] || relativePath;
      var clean = relativePath.trim().replace(/^\/+/, '');
      var resolved = new URL(clean, baseUrl);
      if ((resolved.protocol !== 'https:' && resolved.protocol !== 'http:') ||
          resolved.origin !== baseUrl.origin ||
          !resolved.pathname.startsWith(baseUrl.pathname)) return null;
      return resolved.href;
    } catch (error) {
      return null;
    }
  }

  function fetchManifest(force) {
    if (cachedManifest && !force) return Promise.resolve(cachedManifest);
    if (loadingPromise && !force) return loadingPromise;
    var manifestUrl = new URL(config.resourcesManifest || 'job-seeker-resources/manifest.json?v=matching-cvs-3', baseUrl).href;
    loadingPromise = fetch(manifestUrl, { credentials: 'same-origin', cache: force ? 'reload' : 'default' })
      .then(function (response) {
        if (!response.ok) throw new Error("Die Dateiliste ist derzeit nicht verfügbar. Prüfe die Verbindung und versuche es erneut.");
        return response.json();
      })
      .then(function (manifest) {
        if (!manifest || !Array.isArray(manifest.cv) || !Array.isArray(manifest.letters) ||
            manifest.cv.length !== 10 || manifest.letters.length !== 5) {
          throw new Error("Die Dokumentenliste ist unvollständig oder hat ein ungeeignetes Format. Versuche es später erneut.");
        }
        var allItems = manifest.cv.concat(manifest.letters);
        if (!allItems.every(function (item) {
          var valid = item && typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.title === 'string' &&
            typeof item.pdf === 'string' &&
            typeof item.preview === 'string' &&
            (item.subtitle === undefined || typeof item.subtitle === 'string');
          if (!valid) return false;
          if (item.docx || item.doc || item.rtf) {
            if (item.formatSet !== 'matching' || item.pdfEditable !== true) return false;
            var stem = item.pdf.replace(/\.pdf$/, '');
            return ['pdf', 'docx', 'doc', 'rtf'].every(function (format) {
              return item[format] === stem + '.' + format && assetUrl(item[format]);
            });
          }
          return true;
        })) {
          throw new Error("Die Daten einer Dokumentvorlage sind unvollständig. Versuche es später erneut.");
        }
        cachedManifest = manifest;
        loadingPromise = null;
        return manifest;
      })
      .catch(function (error) {
        loadingPromise = null;
        throw error;
      });
    return loadingPromise;
  }

  function makeCard(item, kind, index) {
    var card = el('article', 'jst-doc-card');
    var open = el('button', 'jst-doc-open');
    open.type = 'button';
    open.setAttribute('aria-label', (kind === 'cv' ? "Lebenslaufvorlage: " : "Motivationsschreiben-Vorlage: ") + item.title + ", Vorschau öffnen");

    var thumb = el('span', 'jst-thumb');
    if (assetUrl(item.preview)) {
      var image = document.createElement('img');
      image.src = assetUrl(item.preview);
      image.alt = "Vorschau der Seite der Dokumentvorlage";
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', function () {
        image.remove();
        thumb.appendChild(el('span', 'jst-thumb-placeholder'));
      }, { once: true });
      thumb.appendChild(image);
    } else {
      thumb.appendChild(el('span', 'jst-thumb-placeholder'));
    }
    thumb.appendChild(el('span', 'jst-thumb-type', kind === 'cv' ? "LEBENSLAUF" : "BRIEF"));
    open.appendChild(thumb);
    open.appendChild(el('span', 'jst-doc-title', item.title || (kind === 'cv' ? "Lebenslaufvorlage " + (index + 1) : "Motivationsschreiben-Vorlage " + (index + 1))));
    if (item.subtitle) open.appendChild(el('span', 'jst-doc-subtitle', item.subtitle));
    var action = el('span', 'jst-doc-action');
    action.appendChild(el('span', '', "Vorschau und Leitfaden"));
    action.appendChild(el('span', '', '↗'));
    open.appendChild(action);
    open.addEventListener('click', function () { openDocumentModal(item, kind); });
    card.appendChild(open);
    return card;
  }

  function loadingState() {
    var wrapper = el('div', '');
    wrapper.setAttribute('role', 'status');
    wrapper.setAttribute('aria-live', 'polite');
    wrapper.appendChild(el('p', 'jst-loading-label', "Dokumentvorlagen werden geladen…"));
    var grid = el('div', 'jst-skeleton-grid');
    for (var i = 0; i < 5; i += 1) {
      var skeleton = el('div', 'jst-skeleton');
      skeleton.setAttribute('aria-hidden', 'true');
      grid.appendChild(skeleton);
    }
    wrapper.appendChild(grid);
    return wrapper;
  }

  function sectionHeading(kicker, heading, intro, count) {
    var wrap = el('div', 'jst-section-head');
    var copy = document.createElement('div');
    copy.appendChild(el('p', 'jst-section-kicker', kicker));
    copy.appendChild(el('h3', '', heading));
    if (intro) copy.appendChild(el('p', 'jst-section-intro', intro));
    wrap.appendChild(copy);
    if (count) wrap.appendChild(el('span', 'jst-count', count));
    return wrap;
  }

  function renderDocumentSets(target, manifest) {
    target.replaceChildren();
    var cvSection = el('section', 'jst-section');
    cvSection.id = 'jst-cv-gallery';
    cvSection.tabIndex = -1;
    cvSection.setAttribute('aria-labelledby', 'jst-cv-heading');
    var cvHeading = sectionHeading("10 bearbeitbare Lebenslaufvorlagen", "Ein Lebenslauf, der von dir handelt", "Wähle einen Ausgangspunkt. Die farbigen Vorlagen lassen sich in Word und Pages bearbeiten; ausfüllbare PDFs bleiben weiterhin verfügbar.", '10 minta');
    cvHeading.querySelector('h3').id = 'jst-cv-heading';
    cvSection.appendChild(cvHeading);
    var cvGrid = el('div', 'jst-doc-grid');
    manifest.cv.forEach(function (item, index) { cvGrid.appendChild(makeCard(item, 'cv', index)); });
    cvSection.appendChild(cvGrid);
    target.appendChild(cvSection);

    var letterSection = el('section', 'jst-section');
    letterSection.setAttribute('aria-labelledby', 'jst-letter-heading');
    var letterHeading = sectionHeading("5 Motivationsschreiben-Vorlagen", "Kurz gesagt: warum du, warum diese Arbeit", "Ein gutes Schreiben wiederholt nicht den Lebenslauf: Es verbindet deine Erfahrung mit der konkreten Aufgabe und bleibt sachlich.", '5 minta');
    letterHeading.querySelector('h3').id = 'jst-letter-heading';
    letterSection.appendChild(letterHeading);
    var letterGrid = el('div', 'jst-doc-grid');
    manifest.letters.forEach(function (item, index) { letterGrid.appendChild(makeCard(item, 'letter', index)); });
    letterSection.appendChild(letterGrid);
    target.appendChild(letterSection);
  }

  function closeModal() {
    if (!currentModal) return;
    document.removeEventListener('keydown', currentModal.keydown, true);
    currentModal.backdrop.remove();
    currentModal = null;
    document.body.classList.remove('jst-modal-locked');
    document.body.style.overflow = previousBodyOverflow;
    if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    previousFocus = null;
  }

  function addModalShell(kicker, title, buildContent) {
    closeModal();
    previousFocus = document.activeElement;
    previousBodyOverflow = document.body.style.overflow;
    document.body.classList.add('jst-modal-locked');
    document.body.style.overflow = 'hidden';

    var backdrop = el('div', 'jst-modal-backdrop');
    backdrop.id = MODAL_ID;
    backdrop.setAttribute('data-jst-owned', 'modal');
    var dialog = el('section', 'jst-modal');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'jst-modal-title');
    dialog.setAttribute('tabindex', '-1');
    var head = el('header', 'jst-modal-head');
    var titleWrap = document.createElement('div');
    titleWrap.appendChild(el('p', 'jst-modal-kicker', kicker));
    var heading = el('h2', '', title);
    heading.id = 'jst-modal-title';
    titleWrap.appendChild(heading);
    head.appendChild(titleWrap);
    var close = el('button', 'jst-modal-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', "Fenster schließen");
    close.addEventListener('click', closeModal);
    head.appendChild(close);
    dialog.appendChild(head);

    var content = el('div', 'jst-modal-content');
    buildContent(content);
    dialog.appendChild(content);
    backdrop.appendChild(dialog);
    backdrop.addEventListener('click', function (event) {
      if (event.target === backdrop) closeModal();
    });
    document.body.appendChild(backdrop);

    var keydown = function (event) {
      if (!currentModal) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key !== 'Tab') return;
      var focusables = dialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      var available = Array.prototype.filter.call(focusables, function (node) { return !node.hidden && node.offsetParent !== null; });
      if (!available.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      var first = available[0];
      var last = available[available.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) {
        event.preventDefault();
        first.focus();
      }
    };
    currentModal = { backdrop: backdrop, keydown: keydown };
    document.addEventListener('keydown', keydown, true);
    close.focus();
  }

  function addListBlock(parent, title, lines, warning) {
    var block = el('section', 'jst-modal-block' + (warning ? ' jst-warning-block' : ''));
    block.appendChild(el('h4', '', title));
    var list = document.createElement('ul');
    lines.forEach(function (line) { list.appendChild(el('li', '', line)); });
    block.appendChild(list);
    parent.appendChild(block);
  }

  function openDocumentModal(item, kind) {
    var label = kind === 'cv' ? "Lebenslaufvorlage" : "Motivationsschreiben-Vorlage";
    addModalShell(label, item.title || label, function (content) {
      var layout = el('div', 'jst-modal-document');
      var previewUrl = assetUrl(item.preview);
      if (previewUrl) {
        var preview = document.createElement('img');
        preview.className = 'jst-large-preview';
        preview.src = previewUrl;
        preview.alt = item.title ? item.title + " Dokumentvorschau" : "Vorschau der Dokumentvorlage";
        preview.addEventListener('error', function () {
          var fallback = el('div', 'jst-preview-missing', "Das Vorschaubild kann derzeit nicht geladen werden. Du kannst das PDF trotzdem herunterladen und öffnen.");
          if (preview.parentNode) preview.parentNode.replaceChild(fallback, preview);
        }, { once: true });
        layout.appendChild(preview);
      } else {
        layout.appendChild(el('div', 'jst-preview-missing', "Für diese Vorlage ist derzeit kein Vorschaubild verfügbar."));
      }
      var copy = el('div', 'jst-modal-copy');
      copy.appendChild(el('h3', '', item.title || label));
      if (item.subtitle) copy.appendChild(el('p', '', item.subtitle));
      else copy.appendChild(el('p', '', kind === 'cv'
        ? "Lade das PDF herunter und fülle es dann lokal auf deinem eigenen Gerät aus."
        : "Wähle die zu deiner Situation passende Vorlage und speichere sie nach der Anpassung lokal ab."));
      if (kind === 'cv' && item.designLabel) {
        copy.appendChild(el('p', 'jst-design-label', item.designLabel + " · bearbeitbare Word-/Pages-Vorlage"));
      }
      var formats = el('div', 'jst-download-options');
      function addDownload(field, label, className) {
        var url = assetUrl(item[field]);
        if (!url) return false;
        var link = el('a', className || 'jst-download-option', label);
        link.href = url;
        link.setAttribute('data-template-id', item.id);
        link.setAttribute('data-template-format', field);
        link.setAttribute('download', '');
        link.setAttribute('rel', 'noopener');
        link.setAttribute('target', '_blank');
        formats.appendChild(link);
        return true;
      }
      var hasNewCv = kind === 'cv' && (item.docx || item.doc || item.rtf);
      if (hasNewCv) {
        addDownload('docx', 'Word / Mac · DOCX', 'jst-download jst-download-primary');
        addDownload('doc', "Älteres Word · DOC", 'jst-download-option');
        addDownload('rtf', 'Mac / TextEdit · RTF', 'jst-download-option');
        addDownload('pdf', item.pdfEditable ? "Dieselbe Vorlage · ausfüllbares PDF" : "Farbiges Druck-PDF", 'jst-download-option jst-download-pdf');
      } else {
        addDownload('pdf', "PDF herunterladen", 'jst-download jst-download-primary');
      }
      if (formats.childNodes.length) copy.appendChild(formats);
      else copy.appendChild(el('p', 'jst-state-error', "Für diese Vorlage ist kein Download-Link verfügbar."));
      if (hasNewCv) {
        copy.appendChild(el('p', 'jst-design-label', "Alle oben genannten Formate gehören zu dem hier angezeigten Lebenslauf."));
        if (item.legacyPdf && item.legacyPreview) {
          var older = el('button', 'jst-download-option', "Ältere PDF-Vorlage · eigene Vorschau öffnen");
          older.type = 'button';
          older.addEventListener('click', function () {
            openDocumentModal({
              id: item.id + '-legacy',
              title: item.title + " – ältere PDF-Version",
              subtitle: "Dies ist das frühere Layout. Die hier angezeigte PDF-Vorlage kann heruntergeladen und ausgefüllt werden.",
              pdf: item.legacyPdf,
              preview: item.legacyPreview
            }, kind);
          });
          copy.appendChild(older);
        }
      }

      if (kind === 'cv' && hasNewCv) {
        addListBlock(copy, "Word und Mac · auf deinem eigenen Gerät bearbeiten", [
          "In DOCX kannst du Name, Kontaktdaten, Foto und den gesamten Text direkt bearbeiten. Das Porträt ist optional: In Word auf das Bild klicken, dann Bild ändern oder löschen; in Pages auswählen und löschen oder ersetzen.",
          "Jeder Block zur Berufserfahrung enthält separat die Felder Beginn, Ende, Arbeitgeber, Ort, Tätigkeit sowie Aufgaben und Ergebnisse. Für weitere Stellen kopiere den gesamten Block zur Berufserfahrung.",
          "Mac / Pages: Öffne die heruntergeladene Word-Datei in Pages. Speichere sie mit Datei > Sichern in einem lokalen Ordner auf dem Mac; wenn du ein eigenes Pages-Dokument möchtest, speichere es auf deinem Mac im .pages-Format. Für PDF wähle Datei > Exportieren > PDF, für ein bearbeitbares Word-Dokument Datei > Exportieren > Word.",
          "Windows / Word: Öffne die DOCX, ersetze die Beispieldaten und speichere dann über Datei > Speichern unter eine neue Kopie auf deinem eigenen Gerät. DOCX lässt sich sowohl in Word als auch in Apple Pages bearbeiten; RTF ist eine weit verbreitete Alternative zum Öffnen.",
          item.pdfEditable ? "Das PDF enthält dieselbe ausgewählte Vorlage mit ausfüllbaren Textfeldern. Fülle es in Adobe Acrobat Reader, Edge oder auf dem Mac in Vorschau aus und speichere dann eine lokale Kopie. Position und Größe der Felder sind festgelegt: Prüfe bei längerem Text die gespeicherte und gedruckte Version. Zum Ändern des Fotos und zum Hinzufügen neuer Blöcke zur Berufserfahrung verwende die Word-/Pages-Version." : "Das farbige PDF ist für den Druck gedacht; zum Bearbeiten von Text verwende die Word-/Pages-Datei.",
          "Das Porträt ist eine persönliche Entscheidung, keine Voraussetzung. Wenn du ein Bild verwendest, wähle ein aktuelles, professionelles Foto; wenn du kein Foto möchtest, lösche das optionale Bild."
        ]);
        addListBlock(copy, 'Beispiel, keine offizielle EU-Vorlage', [
          "Der Inhalt ist ein erfundenes Beispiel, keine Europass-Zertifizierung und kein EU-Zertifikat. Die gegliederte Struktur mit umgekehrter Chronologie und prägnanten, relevanten Ergebnissen orientiert sich an den bewährten Leitlinien europäischer Lebensläufe.",
          "Halte deinen Lebenslauf im Allgemeinen auf ein bis zwei A4-Seiten. Ersetze jeden Musternamen, Arbeitgeber, jedes Datum, jede Kontaktangabe, jedes Porträt und jede Behauptung durch echte, zu dir passende Informationen.",
          "Die Fußzeile „Arbeiten wir zusammen! www.fachmeister.eu“ ist normaler, bearbeitbarer Dokumententext — kein Eingabefeld, und wir versprechen nicht, dass sie nicht entfernt werden kann."
        ]);
      } else addListBlock(copy, "Ausfüllen und offline speichern", [
        "Nachdem du deine eigenen Daten eingegeben hast, lösche auch die ausfüllbare Markierung der Vorlage und die Fußnoten mit Hinweisen auf Beispieldaten: Klicke in das Textfeld, markiere den Text und lösche ihn. Die Markenkennzeichnung „Arbeiten wir zusammen! www.fachmeister.eu“ ist jedoch ein fester Bestandteil der Seite und kein Eingabefeld.",
        "Windows: Öffne die heruntergeladene Datei in Microsoft Edge oder Adobe Acrobat Reader. Fülle sie aus und speichere mit Strg+S eine neue Kopie im lokalen Downloads-Ordner von Dieser PC, nicht in OneDrive oder in der Adobe-Cloud. Zum Drucken kann Microsoft Print to PDF verwendet werden.",
        "MacBook oder Mac: Fülle sie in der App Vorschau aus und speichere dann mit Cmd+S eine Kopie im lokalen Downloads-Ordner des Geräts, nicht in iCloud Drive. Über Datei > Drucken > PDF kannst du eine endgültige PDF-Kopie erstellen.",
        "iPhone oder iPad: Teilen > In Dateien sichern, dann den lokalen Ordner Auf meinem iPhone oder Auf meinem iPad wählen, nicht iCloud Drive. Wenn der Reader das Ausfüllen der Felder nicht zulässt, verwende einen zuverlässigen, tatsächlich offline arbeitenden PDF-Editor; erlaube kein Hochladen in die Cloud.",
        "Die Textfelder haben eine feste Größe: Langer Text wird nicht automatisch auf eine neue Seite umgebrochen. Öffne die Datei nach dem Speichern und dem PDF-Druck erneut und prüfe, ob alle Daten und der vollständige Text sichtbar sind. Kürze ihn bei Bedarf.",
        "Android: Lade die Datei in den Ordner Dateien oder Downloads herunter, öffne sie in einem kompatiblen Offline-PDF-Reader und speichere eine Kopie. Wähle beim Drucken die Option PDF speichern."
      ]);
      addListBlock(copy, "Die Vorlage muss personalisiert werden", [
        "Ersetze alle erfundenen Namen, Kontaktdaten, Daten, Arbeitgeber, Fähigkeiten und Beispiele durch deine eigenen, echten Angaben oder lösche sie, wenn sie nicht auf dich zutreffen.",
        hasNewCv ? "Der Text und das Bild der Word-/Pages-Datei sind bearbeitbar. Die Textfelder der ausgewählten PDF-Vorlage lassen sich ebenfalls lokal ausfüllen; das Foto und das Seitenlayout der PDF sind festgelegt." : "Die ausfüllbaren Felder der PDF können lokal bearbeitet werden. Die Marke und das feste Seitenlayout sind kein Eingabefeld; umfangreichere PDF-Bearbeitung kann die Darstellung verändern.",
        "Die Datei enthält kein Makro, kein JavaScript und keinen Passwortschutz. Verwende einen aktuellen, vertrauenswürdigen Dokumenteneditor."
      ]);
      addListBlock(copy, "Datenschutz — behalte es bei dir", [
        "Lade den ausgefüllten Lebenslauf nicht auf diese Seite hoch und sende ihn nicht zufällig an Websites oder Cloud-Dienste.",
        "Teile ihn nur, wenn du dich bewusst bewirbst und geprüft hast, dass ein vertrauenswürdiger Arbeitgeber ihn verlangt. Die Anfrage allein bedeutet nicht, dass du alle Daten übergeben musst.",
        "Es dürfen keine Bank- oder Kartendaten, PIN, CVV, Passwort, Identifikationsnummern, Sozialversicherungs- oder Steuernummer, Ausweiskopie oder Ausweisnummer, vollständige Wohnadresse sowie sensible Gesundheits-, Religions- oder Familiendaten enthalten sein.",
        "Gib dein Geburtsdatum standardmäßig nicht an. Das Foto ist optional, eine persönliche Entscheidung — kein Pflichtbestandteil. Bankdaten gibst du erst später in einem geprüften und sicheren HR-Prozess an, wenn sie wirklich nötig sind."
      ], true);
      layout.appendChild(copy);
      content.appendChild(layout);
    });
  }

  function openGuideModal(guide, index) {
    addModalShell("Leitfaden " + String(index + 1).padStart(2, '0'), guide.title, function (content) {
      var copy = el('div', 'jst-guide-modal-content');
      copy.appendChild(el('p', '', guide.intro));
      var list = document.createElement('ul');
      guide.points.forEach(function (point) { list.appendChild(el('li', '', point)); });
      copy.appendChild(list);
      content.appendChild(copy);
    });
  }

  function createGuideSection(parent) {
    var section = el('section', 'jst-section');
    section.setAttribute('aria-labelledby', 'jst-guides-heading');
    var heading = sectionHeading("Praktischer Leitfaden", "Bewirb dich vorbereitet", "Drei separate Leitfäden, die du öffnen, durchlesen und dann zu den Vorlagen zurückkehren kannst.");
    heading.querySelector('h3').id = 'jst-guides-heading';
    section.appendChild(heading);
    var grid = el('div', 'jst-guide-grid');
    guideContent.forEach(function (guide, index) {
      var card = el('article', 'jst-guide-card');
      card.appendChild(el('span', 'jst-guide-index', '0' + (index + 1) + ' / 03'));
      card.appendChild(el('h4', '', guide.title));
      card.appendChild(el('p', '', guide.intro));
      var button = el('button', '', '');
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      button.appendChild(el('span', '', "Leitfaden öffnen"));
      button.appendChild(el('span', '', '↗'));
      button.addEventListener('click', function () { openGuideModal(guide, index); });
      card.appendChild(button);
      grid.appendChild(card);
    });
    section.appendChild(grid);
    parent.appendChild(section);
  }

  function createTipsSection(parent) {
    var section = el('section', 'jst-section jst-tips');
    var copy = document.createElement('div');
    copy.appendChild(el('p', 'jst-section-kicker', "Lebenslauf kurz erklärt"));
    copy.appendChild(el('h3', '', "Fakten, gute Reihenfolge, leicht zu lesen"));
    var list = document.createElement('ul');
    list.className = 'jst-tips-list';
    [
      "Bleibe auf das Wesentliche konzentriert: Relevante Erfahrung und Fähigkeiten lassen sich meist auch auf ein bis zwei Seiten übersichtlich darstellen.",
      "Hebe die jüngste, auf die angestrebte Stelle bezogene Erfahrung hervor. Beschreibe konkret, was du getan hast, mit welchem Werkzeug und mit welcher Verantwortung.",
      "Gib Schule, Ausbildung, Führerschein und Sprachkenntnisse mit echten Daten an. Bei der Sprachstufe nenne dein tatsächliches Können.",
      "Verwende übersichtliche Überschriften, einheitliche Daten und einen leicht lesbaren Dateinamen, zum Beispiel: Nachname_Vorname_CV.pdf.",
      "Prüfe vor jeder Bewerbung die Kontaktdaten, Schreibfehler und ob du wirklich die richtige Datei anhängst."
    ].forEach(function (line) { list.appendChild(el('li', '', line)); });
    copy.appendChild(list);
    section.appendChild(copy);
    var safety = el('aside', 'jst-safety-box');
    safety.appendChild(el('strong', '', "Was nicht in den Lebenslauf gehört"));
    safety.appendChild(el('p', '', "Gib keine Bank- oder Kartendaten, PIN, CVV, Passwort, Identifikationsnummern, Sozialversicherungs- oder Steuernummer, Ausweisdaten oder -kopie, vollständige Wohnadresse oder sensible Gesundheits-, Religions- oder Familieninformationen an. Geburtsdatum und Foto sind standardmäßig ebenfalls nicht nötig."));
    section.appendChild(safety);
    parent.appendChild(section);
  }

  function makeCareerSlider() {
    var hub = el('section', 'jst-career-hub jst-career-slider');
    hub.id = 'jst-career-slider-v1';
    hub.setAttribute('aria-label', "Möglichkeiten und Hilfe für Arbeitssuchende");
    var inner = el('div', 'jst-career-slider-inner');
    var tabs = el('div', 'jst-career-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', "Wähle ein Thema für Arbeitssuchende");
    tabs.setAttribute('aria-orientation', 'horizontal');
    var stage = el('div', 'jst-career-stage');
    var live = el('p', 'jst-career-live');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.hidden = true;
    var slides = [
      {
        title: "1. Rekrutierung und kostenlose Anzeige",
        headline: "Fachkraft- und Arbeitssuchenden-Datenbank – Sichere Anzeigenschaltung für 0 EUR",
        cta: "ANZEIGE SCHALTEN FÜR 0 EUR",
        target: 'registration',
        image: 'job-seeker-resources/career-slide-1.jpg',
        alt: "Lächelnde Arbeitnehmerin mit Telefon — illustrative Aufnahme, kein echtes Mitglied.",
        paragraph: "Hier sind Sie genau richtig, wenn Sie eine stabile Existenz, zuverlässige Facharbeit oder einen langfristigen Auftrag als Unternehmer suchen! Diese Oberfläche ist das offizielle Zentrum für Arbeitssuchende und die Suche nach Arbeitssuchenden. In unserem System können Unternehmen, Generalunternehmer und private Auftraggeber Fachkräfte direkt rekrutieren oder die präzise Person finden, auf die sie für Arbeiten rund ums Haus oder für Industrieprojekte schon lange gewartet haben. Arbeitssuchende können ihre Anzeige nach der Registrierung völlig kostenlos, zu einem festen Preis von 0 EUR und ohne versteckte Kosten erstellen. Wenn Sie neben Ihrer aktuellen Arbeit diskret nach neuen Möglichkeiten suchen, können Sie die Sichtbarkeit Ihrer persönlichen Daten nach Ihrer eigenen Entscheidung und den verfügbaren Profileinstellungen steuern."
      },
      {
        title: "2. Arbeitssuchende",
        headline: "Genehmigte Profile von Arbeitssuchenden und direkte Erreichbarkeit von Fachkräften in Ungarn",
        cta: "IN KATEGORIEN BROWSEN",
        target: 'search',
        image: 'job-seeker-resources/career-jobseekers-group-20261008.jpg',
        alt: "Männlicher Arbeiter, lernende junge Frau, Krankenschwester und älterer Mensch auf einem gemeinsamen Bild — von KI erstellte Illustration, keine echten Mitglieder.",
        caption: "Von KI erstellte Illustration — keine echten Mitglieder.",
        paragraph: "Auf dieser Oberfläche können Sie bequem und übersichtlich durch aktive, genehmigte Profile von Arbeitssuchenden und freiberuflichen Fachkräften stöbern, die in Ungarn oder im Auslandseinsatz arbeiten möchten. Die Suche hilft mit fachlichen Kategorien: von den Meistern im Bauwesen wie Zimmerleuten, Maurern und Tischlern über Logistikfahrer und landwirtschaftliche Saisonarbeiter bis hin zu IT-Fachkräften bietet sie Möglichkeiten in vielen Bereichen. Es gibt keine Vermittlungsgebühr, keine Agenturprovision! Die ausgewählten Personen können Sie als Arbeitgeber direkt telefonisch, per E-Mail oder über jede von der Person öffentlich gemachte Kontaktmöglichkeit erreichen, um eine sofortige Einigung und einen schnellen Arbeitsbeginn zu ermöglichen!"
      },
      {
        title: "3. Hilfe für den Lebenslauf",
        headline: "Karriereberatung für Berufseinsteiger – herunterladbare, mit Word und MacBook kompatible Lebensläufe",
        cta: "DOWNLOAD VON PREMIUM-LEBENSLAUFVORLAGEN",
        target: 'jst-cv-gallery',
        image: 'job-seeker-resources/career-slide-3.jpg',
        alt: "Selbstbewusste Geschäftsfrau mit Aktenmappe — illustrative Aufnahme, kein echtes Mitglied.",
        paragraph: "Wir bieten Berufseinsteigern und Neustartern maximale fachliche Unterstützung für eine erfolgreiche Arbeitsaufnahme! Schritt für Schritt zeigen wir, wie man einen modernen, aufmerksamkeitsstarken Lebenslauf oder ein Motivationsschreiben verfasst. Wir zeigen dir, wie du dich in einem Telefonat selbstbewusst vorstellst, worauf du beim persönlichen Vorstellungsgespräch achten solltest und worauf du achten musst, wenn dich ein auftraggebendes Unternehmen kontaktiert. Von der Oberfläche kannst du völlig kostenlos 10 professionelle, vorformatierte Lebenslaufvorlagen und 5 Motivationsschreiben-Vorlagen für Microsoft Word und Apple Pages herunterladen; das Layout kann sich je nach Programm unterscheiden, das PDF bietet ein festes Layout. Du musst die Vorlage mit deinen eigenen, echten Daten ausfüllen und dann bewusst entscheiden, wem du sie schickst, wenn dich ein Unternehmen kontaktiert oder wenn du selbst ein Unternehmen findest, das neue Arbeitskräfte sucht!"
      },
      {
        title: "Übungstests",
        headline: "Übungstests",
        cta: "ÜBUNGSTESTS ANSEHEN",
        target: 'quiz',
        image: 'job-seeker-resources/career-slide-4.jpg',
        alt: "Ein am Laptop notierender, konzentrierter Arbeitnehmer — illustrative Aufnahme, kein echtes Prüfungsergebnis.",
        paragraph: "Wir haben für Sie ein interaktives Testsystem erstellt, mit dem Sie Ihre Vorbereitung unterstützen oder einfach zum Üben und zur Selbstentwicklung Ihr Wissen in mehreren Themenbereichen testen können. Wenn Sie bereit sind, wählen Sie einen Test aus; für ein im Konto gespeichertes Ergebnis melden Sie sich an und starten nach Annahme der Bedingungen die Übungsrunde! Für jede Frage haben Sie genau 18 Sekunden, und das Verlassen der Seite unterbricht die Runde; das schließt die Nutzung eines anderen Geräts oder von KI nicht vollständig aus. Nach dem vollständigen Durchlauf bleibt das im Konto gespeicherte Ergebnis privat und kann durch eine separate Entscheidung in Prozentform auf Ihrem genehmigten öffentlichen Profil angezeigt werden. Das Ergebnis ist keine zertifizierte Prüfung, kein Arbeitgeber-Nachweis der Eignung und kein Beleg für selbstständige Arbeitsausführung. Übung gibt Ihnen die Möglichkeit, Ihre Stärken und Entwicklungsbereiche kennenzulernen. Arbeiten wir zusammen!"
      }
    ];
    function findDestination(kind) {
      if (kind === 'registration') return document.querySelector('#worker-registration, [data-worker-registration], .worker-search__hero, .worker-search__availability, .worker-live__availability, a[href*="munkakereso-jelentkezes"]');
      if (kind === 'search') return document.querySelector('.worker-search__panel, .worker-live .job-live__panel, [data-worker-search]');
      if (kind === 'quiz') return document.querySelector('#jst-quiz-v1 .jst-quiz-categories, #jst-quiz-v1, .jst-quiz-categories');
      return document.getElementById(kind);
    }
    function navigate(kind, cardStatus) {
      var tries = 0;
      cardStatus.hidden = false;
      cardStatus.textContent = "Den ausgewählten Abschnitt öffnen…";
      function seek() {
        var target = findDestination(kind);
        if (target && document.contains(target)) {
          var focusTarget = target.matches('a[href]') ? target : target.querySelector('h1, h2, h3, [tabindex]') || target;
          if (!focusTarget.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(focusTarget.tagName)) focusTarget.setAttribute('tabindex', '-1');
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          focusTarget.focus({ preventScroll: true });
          window.setTimeout(function () { cardStatus.hidden = true; }, 1200);
          return;
        }
        tries += 1;
        if (tries < 16) {
          window.setTimeout(seek, 350);
        } else {
          cardStatus.textContent = "Dieser Abschnitt ist derzeit nicht verfügbar. Versuchen Sie es später erneut.";
          var retry = el('button', 'jst-hub-retry', "Erneut versuchen");
          retry.type = 'button';
          retry.addEventListener('click', function () { navigate(kind, cardStatus); });
          cardStatus.appendChild(retry);
        }
      }
      seek();
    }
    slides.forEach(function (slide, index) {
      var tab = el('button', 'jst-career-tab', '');
      tab.type = 'button';
      tab.id = 'jst-career-tab-' + (index + 1);
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', 'jst-career-panel-' + (index + 1));
      tab.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
      tab.tabIndex = index === 0 ? 0 : -1;
      var icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 40 40');
      icon.setAttribute('aria-hidden', 'true');
      icon.setAttribute('focusable', 'false');
      var svgTitle = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      svgTitle.textContent = slide.title;
      icon.appendChild(svgTitle);
      var number = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      number.setAttribute('x', '20');
      number.setAttribute('y', '27');
      number.setAttribute('text-anchor', 'middle');
      number.textContent = String(index + 1);
      icon.appendChild(number);
      tab.appendChild(icon);
      tab.appendChild(el('span', '', slide.title));
      tab.addEventListener('click', function () { selectSlide(index, true); });
      tab.addEventListener('keydown', function (event) {
        var next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % slides.length;
        else if (event.key === 'ArrowLeft') next = (index + slides.length - 1) % slides.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = slides.length - 1;
        else return;
        event.preventDefault();
        selectSlide(next, true);
        tabs.children[next].focus();
      });
      tabs.appendChild(tab);

      var panel = el('article', 'jst-career-panel');
      panel.id = 'jst-career-panel-' + (index + 1);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      panel.hidden = index !== 0;
      var imageWrap = el('figure', 'jst-career-photo');
      var image = document.createElement('img');
      image.src = assetUrl(slide.image);
      image.alt = slide.alt;
      if (index === 3) image.style.objectPosition = 'right center';
      image.loading = index === 0 ? 'eager' : 'lazy';
      image.decoding = 'async';
      imageWrap.appendChild(image);
      var brand = el('figcaption', 'jst-career-photo-brand');
      brand.setAttribute('role', 'img');
      brand.setAttribute('aria-label', (config.brand || 'Szakmester.hu') + ' logó');
      var sourceBrand = document.querySelector('header [data-brand-part="first"]');
      var sourceLogo = sourceBrand && sourceBrand.closest('a');
      if (sourceLogo) {
        Array.prototype.forEach.call(sourceLogo.childNodes, function (child) { brand.appendChild(child.cloneNode(true)); });
      } else {
        var first = el('span', '', 'SZAK');
        first.setAttribute('data-brand-part', 'first');
        var second = el('span', '', 'MESTER');
        second.setAttribute('data-brand-part', 'second');
        brand.appendChild(first);
        brand.appendChild(second);
      }
      if (!brand.querySelector('[data-brand-domain]')) {
        var domain = el('span', '', config.brand || '.HU');
        domain.setAttribute('data-brand-domain', '');
        brand.appendChild(domain);
      }
      imageWrap.appendChild(brand);
      panel.appendChild(imageWrap);
      var copy = el('div', 'jst-career-copy');
      copy.appendChild(el('p', 'jst-career-eyebrow', "FACHMEISTER.EU · FÜR ARBEITSSUCHENDE"));
      copy.appendChild(el('h2', '', slide.headline));
      copy.appendChild(el('p', 'jst-career-paragraph', slide.paragraph));
      var action = el('button', 'jst-career-cta', slide.cta);
      action.type = 'button';
      action.addEventListener('click', function () {
        var registration = parity && parity.registrationUrl();
        if (slide.target === 'registration' && registration) {
          window.location.assign(registration);
          return;
        }
        if (slide.target === 'registration' && config.country && config.country !== 'hu') {
          live.hidden = false;
          live.textContent = config.labels && config.labels.registrationUnavailable ||
            'Local registration URL is not configured.';
          return;
        }
        navigate(slide.target, live);
      });
      copy.appendChild(action);
      panel.appendChild(copy);
      stage.appendChild(panel);
    });
    function selectSlide(index, announce) {
      Array.prototype.forEach.call(tabs.children, function (tab, tabIndex) {
        var selected = tabIndex === index;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.tabIndex = selected ? 0 : -1;
        stage.children[tabIndex].hidden = !selected;
      });
      if (announce) live.textContent = slides[index].title;
    }
    inner.appendChild(tabs);
    inner.appendChild(stage);
    inner.appendChild(live);
    hub.appendChild(inner);
    return hub;
  }

  function makeToolkit() {
    var root = el('section', 'js-toolkit');
    root.id = ROOT_ID;
    root.setAttribute('aria-label', "Leitfaden für Lebenslauf und Bewerbung für Arbeitssuchende");
    var hub = careerSlider || (careerSlider = makeCareerSlider());
    root.appendChild(hub);
    var hero = el('header', 'jst-hero');
    var heroInner = el('div', 'jst-wrap jst-hero-inner');
    heroInner.appendChild(el('p', 'jst-kicker', config.labels && config.labels.brandLine || "Fachmeister.eu · Für Arbeitssuchende"));
    var h = document.createElement('h2');
    h.appendChild(document.createTextNode("Bereite dich vor. "));
    var accent = document.createElement('em');
    accent.textContent = "Zeig, was du kannst.";
    h.appendChild(accent);
    heroInner.appendChild(h);
    heroInner.appendChild(el('p', 'jst-hero-lead', "Herunterladbare, lokal ausfüllbare Vorlagen für Lebenslauf und Motivationsschreiben sowie kurze Leitfäden zu wichtigen Schritten der Arbeitssuche."));
    var note = el('div', 'jst-hero-note');
    note.appendChild(el('span', 'jst-hero-note-mark'));
    note.appendChild(el('span', '', "Die Vorlagen lädst du auf dein eigenes Gerät herunter. Das ausgefüllte Dokument musst du nicht hier hochladen."));
    heroInner.appendChild(note);
    hero.appendChild(heroInner);
    root.appendChild(hero);

    var body = el('div', 'jst-wrap jst-body');
    var docs = el('div', '');
    docs.setAttribute('data-jst-document-area', '');
    docs.appendChild(loadingState());
    body.appendChild(docs);
    createGuideSection(body);
    createTipsSection(body);
    var privacy = el('aside', 'jst-section jst-privacy');
    privacy.appendChild(el('h3', '', "Die Daten deiner Bewerbung liegen in deiner Entscheidung"));
    privacy.appendChild(el('p', '', "Teile mit dem Arbeitgeber nur bewusst und über einen geprüften Kanal die notwendigen Informationen. Eine Stellenanzeige oder Anfrage berechtigt nicht dazu, alle persönlichen Daten von dir zu verlangen. Bankdaten werden bei der Bewerbung nicht benötigt; gib sie höchstens später in einem geprüften HR-Prozess an."));
    body.appendChild(privacy);
    root.appendChild(body);
    return root;
  }

  function findFooter() {
    return document.querySelector('footer, [data-site-footer], .site-footer, #site-footer, #footer');
  }

  function findWorkerMain() {
    var workerMain = document.querySelector('main.worker-search');
    if (workerMain) return workerMain;
    var countryMain = document.querySelector('main.country-public-main, main.country-worker-main');
    if (countryMain && routeIsActive()) {
      countryMain.classList.add('worker-search');
      return countryMain;
    }
    var mains = document.querySelectorAll('main');
    for (var i = 0; i < mains.length; i += 1) {
      if (mains[i].matches('.worker-search') || mains[i].querySelector('.worker-live, .worker-search__panel')) return mains[i];
    }
    return null;
  }

  function placeCareerSlider() {
    var root = document.getElementById(ROOT_ID);
    var hub = careerSlider || (root && root.querySelector('.jst-career-slider')) ||
      document.querySelector('.jst-career-slider[data-jst-relocated]');
    var main = findWorkerMain();
    if (!hub || !main) return;
    main.classList.add('jst-hierarchy-active');
    hub.setAttribute('data-jst-relocated', 'true');
    if (main.firstElementChild !== hub) main.insertBefore(hub, main.firstElementChild);
    var searchBody = main.querySelector(':scope > .worker-search__body');
    if (searchBody && hub.nextElementSibling !== searchBody) {
      // The search retains its React parent; only sibling order changes.
      main.insertBefore(searchBody, hub.nextSibling);
    }
  }

  function showError(container, error) {
    container.replaceChildren();
    var state = el('div', 'jst-state jst-state-error');
    state.setAttribute('role', 'alert');
    state.appendChild(el('strong', '', "Die Vorlagen können derzeit nicht geladen werden"));
    state.appendChild(el('span', '', error && error.message ? error.message : "Prüfe die Verbindung und versuche es erneut."));
    var retry = el('button', '', "Erneut versuchen");
    retry.type = 'button';
    retry.addEventListener('click', function () {
      state.replaceChildren(el('strong', '', "Erneuter Versuch läuft"), el('span', '', "Wir laden die Dokumentvorlagen…"));
      fetchManifest(true).then(function (manifest) {
        if (!routeIsActive() || !document.contains(container)) return;
        renderDocumentSets(container, manifest);
      }).catch(function (retryError) {
        if (document.contains(container)) showError(container, retryError);
      });
    });
    state.appendChild(retry);
    container.appendChild(state);
  }

  function mount() {
    if (!routeIsActive()) {
      unmount();
      return;
    }
    var existing = document.getElementById(ROOT_ID);
    if (existing) {
      placeCareerSlider();
      mountedRoute = true;
      return;
    }
    var footer = findFooter();
    if (!footer || !footer.parentNode) return;
    var root = makeToolkit();
    footer.parentNode.insertBefore(root, footer);
    placeCareerSlider();
    mountedRoute = true;
    var area = root.querySelector('[data-jst-document-area]');
    fetchManifest(false).then(function (manifest) {
      if (!routeIsActive() || !document.contains(root)) return;
      renderDocumentSets(area, manifest);
    }).catch(function (error) {
      if (routeIsActive() && document.contains(root)) showError(area, error);
    });
  }

  function unmount() {
    var root = document.getElementById(ROOT_ID);
    var main = findWorkerMain();
    var relocated = document.querySelector('.jst-career-slider[data-jst-relocated]');
    if (relocated) relocated.remove();
    if (careerSlider) careerSlider.remove();
    careerSlider = null;
    if (main) main.classList.remove('jst-hierarchy-active');
    if (root) root.remove();
    var modal = document.getElementById(MODAL_ID);
    if (modal) closeModal();
    mountedRoute = false;
  }

  function scheduleRouteCheck() {
    if (observerTimer) window.clearTimeout(observerTimer);
    observerTimer = window.setTimeout(function () {
      observerTimer = null;
      if (routeIsActive()) mount();
      else if (mountedRoute || document.getElementById(ROOT_ID) || document.getElementById(MODAL_ID)) unmount();
    }, 90);
  }

  if (parity) parity.onRoute(scheduleRouteCheck);
  else {
    window.addEventListener('hashchange', scheduleRouteCheck);
    window.addEventListener('popstate', scheduleRouteCheck);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleRouteCheck, { once: true });
  } else {
    scheduleRouteCheck();
  }
  if (window.MutationObserver && document.documentElement) {
    var observer = new MutationObserver(function (changes) {
      var relevant = changes.some(function (change) {
        if (change.target.nodeType === 1 && change.target.closest && change.target.closest('#' + ROOT_ID)) return false;
        var changedNodes = Array.prototype.slice.call(change.addedNodes).concat(Array.prototype.slice.call(change.removedNodes));
        if (changedNodes.length && changedNodes.every(function (node) {
          return node.nodeType === 1 && (node.id === ROOT_ID ||
            (node.matches && node.matches('.jst-career-slider[data-jst-relocated]')) ||
            (node.closest && node.closest('#' + ROOT_ID)));
        })) return false;
        return true;
      });
      if (!relevant) return;
      if (observerTimer) return;
      scheduleRouteCheck();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
}());
