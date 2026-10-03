(function () {
  "use strict";

  var slideFields = [
    ["kind", "title", "body", "caption", "imageUrl", "youtubeUrl", "linkUrl", "altText", "durationSeconds"],
    ["kind", "title", "body", "caption", "imageUrl", "youtubeUrl", "linkUrl", "altText", "durationSeconds"],
    ["kind", "title", "body", "caption", "imageUrl", "youtubeUrl", "linkUrl", "altText", "durationSeconds"]
  ];

  function text(value) {
    return typeof value === "string" ? value : value == null ? "" : String(value);
  }

  function element(tag, className, content) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function addField(parent, labelText, name, value, type, hint, accept) {
    var wrap = element("div", "sza-editor__field");
    var id = "sza-editor-" + name.replace(/[^a-z0-9]+/gi, "-");
    var label = element("label", "", labelText);
    label.htmlFor = id;
    var input;
    if (type === "textarea") {
      input = document.createElement("textarea");
      input.rows = 2;
    } else {
      input = document.createElement("input");
      input.type = type || "text";
      if (accept) input.accept = accept;
    }
    input.id = id;
    input.name = name;
    input.value = text(value);
    input.autocomplete = "off";
    wrap.append(label, input);
    if (hint) wrap.appendChild(element("p", "sza-editor__hint", hint));
    parent.appendChild(wrap);
    return input;
  }

  function normalizeSlide(slide) {
    var source = slide && typeof slide === "object" ? slide : {};
    return {
      kind: source.kind === "video" ? "video" : "image",
      title: text(source.title),
      body: text(source.body),
      caption: text(source.caption),
      imageUrl: text(source.imageUrl),
      youtubeUrl: text(source.youtubeUrl),
      durationSeconds: text(source.durationSeconds),
      linkUrl: text(source.linkUrl),
      altText: text(source.altText)
    };
  }

  function validYouTubeLink(value) {
    var address = text(value).trim();
    if (!address) return false;
    try {
      var url = new URL(address);
      if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
      var id = "";
      if (url.hostname === "youtu.be") id = url.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1] || "";
      if (["youtube.com","www.youtube.com","m.youtube.com","www.youtube-nocookie.com"].indexOf(url.hostname) !== -1) {
        id = url.pathname === "/watch" ? url.searchParams.get("v") || "" : url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1] || "";
      }
      return /^[A-Za-z0-9_-]{11}$/.test(id);
    } catch (_error) {
      return false;
    }
  }

  function start() {
    var host = document.getElementById("networkAdEditor");
    var stateNode = document.getElementById("networkAdState");
    if (!host || !stateNode || host.dataset.editorReady === "true") return;

    var state;
    try {
      state = JSON.parse(stateNode.textContent || "{}");
    } catch (_error) {
      host.textContent = "A hirdetésszerkesztő adatai nem olvashatók.";
      return;
    }

    if (!state || !state.record || typeof state.record !== "object") {
      host.textContent = "A hirdetésszerkesztő jelenleg nem érhető el.";
      return;
    }
    host.dataset.editorReady = "true";

    if (!document.querySelector('link[data-sza-trial-styles]')) {
      var rendererStyles = document.createElement("link");
      rendererStyles.rel = "stylesheet";
      rendererStyles.href = "/css/ad-slider-trial.css";
      rendererStyles.dataset.szaTrialStyles = "true";
      document.head.appendChild(rendererStyles);
    }

    var originalSlides = Array.isArray(state.record.slides) ? state.record.slides : [];
    var savedSlides = slideFields.map(function (_fields, index) {
      return normalizeSlide(originalSlides[index]);
    });
    var market = text(state.market);
    var form = document.createElement("form");
    form.className = "sza-editor__shell";
    form.method = "post";
    form.enctype = "multipart/form-data";
    form.action = text(state.action) || window.location.href;
    form.noValidate = true;

    var hiddenFields = [
      ["slider_csrf", text(state.csrf)],
      ["slider_revision", text(state.revision)],
      ["slider_market", market]
    ];
    hiddenFields.forEach(function (entry) {
      var input = document.createElement("input");
      input.type = "hidden";
      input.name = entry[0];
      input.value = entry[1];
      form.appendChild(input);
    });

    var masthead = element("header", "sza-editor__masthead");
    var titleBlock = document.createElement("div");
    titleBlock.appendChild(element("p", "sza-editor__eyebrow", "Szakmester.hu · hálózati hirdetések"));
    titleBlock.appendChild(element("h2", "sza-editor__heading", "Forgó hirdetéssáv"));
    titleBlock.appendChild(element(
      "p",
      "sza-editor__intro",
      "A három kreatív a portálokon egymás után jelenik meg, a nyilvános felületen jóváhagyott elrendezésben."
    ));
    masthead.appendChild(titleBlock);

    if (state.canChooseMarket && Array.isArray(state.markets)) {
      var marketLabel = element("label", "sza-editor__market", "Ország / portál");
      var marketSelect = document.createElement("select");
      marketSelect.setAttribute("aria-label", "Ország / portál kiválasztása");
      state.markets.forEach(function (item) {
        if (!item || !item.code) return;
        var option = document.createElement("option");
        option.value = text(item.code);
        option.textContent = text(item.label) || text(item.code);
        option.selected = text(item.code) === market;
        marketSelect.appendChild(option);
      });
      marketSelect.addEventListener("change", function () {
        var allowed = (state.markets || []).some(function (item) {
          return item && text(item.code) === marketSelect.value;
        });
        if (!allowed) return;
        window.location.assign(window.location.pathname + "?tab=banners&market=" +
          encodeURIComponent(marketSelect.value));
      });
      marketLabel.appendChild(marketSelect);
      masthead.appendChild(marketLabel);
    } else {
      var staticMarket = element("div", "sza-editor__market");
      staticMarket.appendChild(element("span", "", "Ország / portál"));
      var activeMarket = (state.markets || []).filter(function (item) {
        return item && text(item.code) === market;
      })[0];
      staticMarket.appendChild(element(
        "span",
        "sza-editor__market-static",
        activeMarket ? text(activeMarket.label) : market
      ));
      masthead.appendChild(staticMarket);
    }
    form.appendChild(masthead);

    var messageArea = element("div", "", "");
    messageArea.setAttribute("aria-live", "polite");
    messageArea.setAttribute("aria-atomic", "true");
    function addServerMessage(message, isError) {
      if (!message) return;
      var notice = element(
        "div",
        "sza-editor__message" + (isError ? " sza-editor__message--error" : ""),
        text(message)
      );
      notice.setAttribute("role", isError ? "alert" : "status");
      messageArea.appendChild(notice);
    }
    addServerMessage(state.message, false);
    addServerMessage(state.error, true);
    if (messageArea.childNodes.length) form.appendChild(messageArea);

    var body = element("div", "sza-editor__body");
    var fieldsColumn = element("div", "sza-editor__fields");
    var inputsBySlide = [];
    var fileInputs = [];

    slideFields.forEach(function (fieldNames, index) {
      var slide = savedSlides[index];
      var fieldset = element("fieldset", "sza-editor__slide");
      var slideHeading = element("div", "sza-editor__slide-head");
      slideHeading.appendChild(element("h3", "sza-editor__slide-title", "Kreatív " + (index + 1)));
      slideHeading.appendChild(element("span", "sza-editor__slide-number", "0" + (index + 1) + " / 03"));
      fieldset.appendChild(slideHeading);

      var slideInputs = {};
      var kindRow = element("div", "sza-editor__kind-row");
      var kindWrap = element("div", "sza-editor__field");
      var kindLabel = element("label", "sza-editor__kind-label", "Kreatív típusa");
      var kindSelect = document.createElement("select");
      kindSelect.id = "sza-editor-slides-" + index + "-kind";
      kindSelect.name = "slides[" + index + "][kind]";
      [["image", "Kép"], ["video", "YouTube-videó"]].forEach(function (optionData) {
        var option = document.createElement("option");
        option.value = optionData[0];
        option.textContent = optionData[1];
        option.selected = slide.kind === optionData[0];
        kindSelect.appendChild(option);
      });
      kindLabel.htmlFor = kindSelect.id;
      kindWrap.append(kindLabel, kindSelect);
      kindRow.appendChild(kindWrap);
      slideInputs.kind = kindSelect;

      var typeHint = element("p", "sza-editor__hint", "");
      kindRow.appendChild(typeHint);
      fieldset.appendChild(kindRow);

      slideInputs.title = addField(
        fieldset,
        "Hirdetés címe *",
        "slides[" + index + "][title]",
        slide.title,
        "text",
        "Rövid, jól olvasható cím."
      );
      slideInputs.body = addField(
        fieldset,
        "Leírás",
        "slides[" + index + "][body]",
        slide.body,
        "textarea",
        "Opcionális kiegészítő szöveg."
      );
      slideInputs.caption = addField(
        fieldset,
        "Képaláírás *",
        "slides[" + index + "][caption]",
        slide.caption,
        "text",
        "A kreatív alatt, a nyilvános felületen jelenik meg."
      );
      slideInputs.imageUrl = addField(
        fieldset,
        "Kép URL-je",
        "slides[" + index + "][imageUrl]",
        slide.imageUrl,
        "text",
        "Teljes webcím vagy a portálon elérhető relatív útvonal."
      );
      var upload = addField(
        fieldset,
        "Képfájl feltöltése",
        "slide_images[" + index + "]",
        "",
        "file",
        "JPEG, PNG, WebP vagy GIF. Feltöltéskor a fájl használata elsőbbséget élvez.",
        "image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
      );
      fileInputs[index] = upload;
      slideInputs.youtubeUrl = addField(
        fieldset,
        "YouTube-videó hivatkozása",
        "slides[" + index + "][youtubeUrl]",
        slide.youtubeUrl,
        "text",
        "YouTube-videó teljes hivatkozása."
      );
      slideInputs.durationSeconds = addField(
        fieldset,
        "Videó megjelenési ideje (másodperc)",
        "slides[" + index + "][durationSeconds]",
        slide.durationSeconds,
        "number",
        "Üresen legfeljebb 15 másodperc. Megadásakor ennyi ideig jelenik meg a videós hirdetés, majd a következő diára vált."
      );
      slideInputs.durationSeconds.min = "1";
      slideInputs.durationSeconds.max = "86400";
      slideInputs.durationSeconds.step = "1";
      slideInputs.durationSeconds.placeholder = "15";
      slideInputs.linkUrl = addField(
        fieldset,
        "Kattintási cél URL-je",
        "slides[" + index + "][linkUrl]",
        slide.linkUrl,
        "text",
        "Opcionális hivatkozás a hirdetéshez."
      );
      slideInputs.altText = addField(
        fieldset,
        "Kép alternatív szövege",
        "slides[" + index + "][altText]",
        slide.altText,
        "text",
        "Rövid leírás a képernyőolvasót használóknak."
      );

      function updateKindHelp() {
        var isVideo = kindSelect.value === "video";
        typeHint.textContent = isVideo
          ? "Videónál YouTube-hivatkozás szükséges; a lejátszás némítva indul."
          : "Kép URL-je vagy feltöltött képfájl szükséges.";
        slideInputs.imageUrl.closest(".sza-editor__field").hidden = isVideo;
        upload.closest(".sza-editor__field").hidden = isVideo;
        slideInputs.youtubeUrl.closest(".sza-editor__field").hidden = !isVideo;
        slideInputs.durationSeconds.closest(".sza-editor__field").hidden = !isVideo;
      }
      kindSelect.addEventListener("change", function () {
        updateKindHelp();
        schedulePreview();
      });
      updateKindHelp();
      inputsBySlide.push(slideInputs);
      fieldsColumn.appendChild(fieldset);
    });

    var previewPanel = element("aside", "sza-editor__preview");
    var previewHeading = element("div", "sza-editor__preview-heading");
    previewHeading.appendChild(element("h3", "", "Élő előnézet"));
    previewHeading.appendChild(element("span", "", "Nyilvános méret · 3 kreatív"));
    previewPanel.appendChild(previewHeading);
    var previewStage = element("div", "sza-editor__preview-stage");
    previewStage.setAttribute("aria-label", "A hirdetéssáv előnézete");
    previewPanel.appendChild(previewStage);
    previewPanel.appendChild(element(
      "p",
      "sza-editor__preview-note",
      "Az előnézeten a hirdetésre mutató hivatkozások nem nyithatók meg."
    ));
    body.append(fieldsColumn, previewPanel);
    form.appendChild(body);

    var actions = element("footer", "sza-editor__actions");
    var activeLabel = element("label", "sza-editor__active");
    var activeCheckbox = document.createElement("input");
    activeCheckbox.type = "checkbox";
    activeCheckbox.name = "slider_active";
    activeCheckbox.value = "1";
    activeCheckbox.checked = !!state.record.active;
    activeLabel.append(activeCheckbox, element("span", "", "Hirdetéssáv aktív"));
    actions.appendChild(activeLabel);

    var buttons = element("div", "sza-editor__buttons");
    var resetButton = element("button", "sza-editor__button", "Visszaállítás");
    resetButton.type = "reset";
    buttons.appendChild(resetButton);
    var saveButton = element("button", "sza-editor__button sza-editor__button--save", "Mentés");
    saveButton.type = "submit";
    buttons.appendChild(saveButton);
    actions.appendChild(buttons);
    form.appendChild(actions);
    host.replaceChildren(form);

    var clientError;
    function clearClientError() {
      if (clientError && clientError.parentNode) clientError.parentNode.removeChild(clientError);
      clientError = null;
    }

    function showClientError(message, focusTarget) {
      clearClientError();
      clientError = element("div", "sza-editor__message sza-editor__message--error", message);
      clientError.setAttribute("role", "alert");
      clientError.setAttribute("aria-live", "assertive");
      form.insertBefore(clientError, body);
      if (focusTarget) focusTarget.focus();
    }

    function currentSlides() {
      return inputsBySlide.map(function (fields, index) {
        var slide = {};
        slideFields[index].forEach(function (key) {
          slide[key] = key === "kind" ? fields[key].value : fields[key].value;
        });
        return slide;
      });
    }

    function rebuildPreview() {
      if (!window.SzakmesterAdTrial || typeof window.SzakmesterAdTrial.build !== "function") {
        previewStage.textContent = "Az előnézeti megjelenítő nem tölthető be.";
        return;
      }
      var previewRecord = Object.assign({}, state.record, {
        slides: currentSlides()
      });
      var preview = window.SzakmesterAdTrial.build(previewRecord, 1);
      if (!preview) {
        previewStage.textContent = "Az előnézet jelenleg nem érhető el.";
        return;
      }
      previewStage.replaceChildren(preview);
    }

    var previewTimer = null;
    function schedulePreview() {
      window.clearTimeout(previewTimer);
      previewTimer = window.setTimeout(rebuildPreview, 160);
    }

    previewStage.addEventListener("click", function (event) {
      var link = event.target.closest && event.target.closest("a");
      if (link && previewStage.contains(link)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    form.addEventListener("input", function (event) {
      if (event.target.name && event.target.name.indexOf("slides[") === 0) {
        clearClientError();
        schedulePreview();
      }
    });
    form.addEventListener("change", function (event) {
      if (event.target.name && (event.target.name.indexOf("slides[") === 0 ||
          event.target.name.indexOf("slide_images[") === 0)) {
        clearClientError();
        schedulePreview();
      }
    });

    form.addEventListener("reset", function (event) {
      event.preventDefault();
      savedSlides.forEach(function (slide, index) {
        Object.keys(slide).forEach(function (key) {
          inputsBySlide[index][key].value = slide[key];
        });
        fileInputs[index].value = "";
        inputsBySlide[index].kind.dispatchEvent(new Event("change"));
      });
      activeCheckbox.checked = !!state.record.active;
      clearClientError();
      schedulePreview();
    });

    form.addEventListener("submit", function (event) {
      var slides = currentSlides();
      for (var index = 0; index < slides.length; index += 1) {
        var slide = slides[index];
        var fields = inputsBySlide[index];
        if (!slide.title.trim()) {
          event.preventDefault();
          showClientError((index + 1) + ". kreatív: a cím megadása kötelező.", fields.title);
          return;
        }
        if (!slide.caption.trim()) {
          event.preventDefault();
          showClientError((index + 1) + ". kreatív: a képaláírás megadása kötelező.", fields.caption);
          return;
        }
        if (slide.kind === "image" && !slide.imageUrl.trim() && !fileInputs[index].files.length) {
          event.preventDefault();
          showClientError((index + 1) + ". kreatív: adjon meg kép-URL-t vagy töltsön fel egy képet.", fields.imageUrl);
          return;
        }
        if (slide.kind === "video" && !validYouTubeLink(slide.youtubeUrl)) {
          event.preventDefault();
          showClientError((index + 1) + ". kreatív: adjon meg érvényes YouTube-hivatkozást.", fields.youtubeUrl);
          return;
        }
        if (slide.kind === "video" && slide.durationSeconds !== "" &&
            (!/^\d{1,5}$/.test(slide.durationSeconds) || Number(slide.durationSeconds) < 1 || Number(slide.durationSeconds) > 86400)) {
          event.preventDefault();
          showClientError((index + 1) + ". kreatív: egész másodpercet adjon meg (1–86400), vagy hagyja üresen a 15 másodperces alapértékhez.", fields.durationSeconds);
          return;
        }
      }
      clearClientError();
    });

    rebuildPreview();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();