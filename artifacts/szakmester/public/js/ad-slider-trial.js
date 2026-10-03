(function () {
  "use strict";

  var scriptUrl = document.currentScript && document.currentScript.src;
  var artifactBase = scriptUrl ? new URL("../", scriptUrl) : new URL("/", window.location.href);
  var duration = 9000;
  var youtubeId = "HtTHf3ZGrgo";
  var youtubeHref = "https://www.youtube.com/watch?v=" + youtubeId;
  var activeInstances = new Set();

  function text(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function safeUrl(value, allowMailto) {
    var candidate = text(value);
    if (!candidate) return "";

    try {
      if (/^(?:https?:)?\/\//i.test(candidate)) {
        var remote = new URL(candidate, window.location.href);
        return remote.protocol === "http:" || remote.protocol === "https:" ? remote.href : "";
      }
      if (/^[a-z][a-z0-9+.-]*:/i.test(candidate)) {
        var explicit = new URL(candidate);
        return allowMailto && explicit.protocol === "mailto:" ? explicit.href : "";
      }
      var localPath = candidate.replace(/^\/+/, "");
      var resolved = new URL(localPath, artifactBase);
      if ((resolved.protocol !== "http:" && resolved.protocol !== "https:") ||
          resolved.origin !== artifactBase.origin ||
          !resolved.pathname.startsWith(artifactBase.pathname)) return "";
      return resolved.href;
    } catch (_error) {
      return "";
    }
  }

  function element(tag, className, content) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function makeSlide(index, record) {
    var slide = element("section", "sza-trial__slide");
    slide.dataset.slide = String(index);
    slide.setAttribute("aria-label", "Hirdetés " + (index + 1) + " / 3");

    if (index === 0) {
      var imageHref = safeUrl(record.imageUrl, false);
      var destination = safeUrl(record.linkUrl, true);
      var creative = element(destination ? "a" : "div", "sza-trial__creative");
      if (destination) {
        creative.href = destination;
        if (!destination.startsWith("mailto:")) {
          creative.target = "_blank";
          creative.rel = "noopener noreferrer";
        }
        creative.setAttribute("aria-label", text(record.title) || "Hirdetés megnyitása");
      }

      if (imageHref) {
        var image = element("img", "sza-trial__image");
        image.src = imageHref;
        image.alt = text(record.altText) || text(record.title) || "Szakmester.hu hirdetési kép";
        image.loading = "lazy";
        image.decoding = "async";
        creative.appendChild(image);
      } else {
        var fallback = element("div", "sza-trial__fallback", "Szakmester.hu");
        creative.appendChild(fallback);
      }
      creative.appendChild(element("span", "sza-trial__scrim"));
      var copy = element("span", "sza-trial__copy");
      copy.appendChild(element("span", "sza-trial__eyebrow", "Szakmester.hu"));
      copy.appendChild(element("span", "sza-trial__title", text(record.title) || text(record.name) || "Szakmester.hu"));
      var body = text(record.body);
      if (body) {
        var bodyNode = element("span", "sza-trial__body", body);
        if (window.SzakmesterBannerText) window.SzakmesterBannerText.render(bodyNode, body);
        copy.appendChild(bodyNode);
      }
      if (destination) copy.appendChild(element("span", "sza-trial__tap", "Részletek"));
      creative.appendChild(copy);
      slide.appendChild(creative);
      slide.appendChild(element(
        "p",
        "sza-trial__caption",
        "Szakmester.hu saját tájékoztatója – a szakmakategóriákat kereső látogatóknak."
      ));
      return slide;
    }

    if (index === 1) {
      var videoCreative = element("div", "sza-trial__creative");
      videoCreative.setAttribute("aria-label", "Unger Consumer ablakmosási útmutató videó");
      var video = element("div", "sza-trial__video");
      var poster = element("img", "sza-trial__video-poster");
      poster.src = "https://img.youtube.com/vi/" + youtubeId + "/hqdefault.jpg";
      poster.alt = "";
      poster.loading = "lazy";
      poster.decoding = "async";
      poster.addEventListener("error", function () {
        poster.hidden = true;
        videoCreative.classList.add("sza-trial__video--poster-failed");
      }, { once: true });
      video.appendChild(poster);

      var scrim = element("span", "sza-trial__scrim");
      video.appendChild(scrim);
      var play = element("button", "sza-trial__play");
      play.type = "button";
      play.setAttribute("aria-label", "Videó lejátszása: Ungers Clean Windows Like a Pro");
      play.appendChild(element("span", "sza-trial__play-mark", "▶"));
      play.appendChild(element("span", "", "Videó lejátszása"));
      play.addEventListener("click", function () {
        if (!video.isConnected || slide.hidden || video.dataset.playing === "true") return;
        video.dataset.playing = "true";
        video.replaceChildren();
        var frame = document.createElement("iframe");
        frame.src = "https://www.youtube-nocookie.com/embed/" + youtubeId + "?autoplay=1&rel=0";
        frame.title = "Ungers Clean Windows Like a Pro | Window Cleaning";
        frame.loading = "eager";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        frame.allowFullscreen = true;
        video.appendChild(frame);
      });
      video.appendChild(play);
      videoCreative.appendChild(video);

      var videoOverlay = element("div", "sza-trial__copy");
      videoOverlay.appendChild(element("span", "sza-trial__eyebrow", "Oktatóvideó · bemutató"));
      videoOverlay.appendChild(element("span", "sza-trial__title", "Tiszta ablak, " + "profi mozdulat."));
      videoOverlay.appendChild(element("span", "sza-trial__body", "Unger Consumer · Window Cleaning"));
      videoCreative.appendChild(videoOverlay);

      var videoLinks = element("div", "sza-trial__video-links");
      var external = element("a", "sza-trial__external", "Megnyitás a YouTube-on");
      external.href = youtubeHref;
      external.target = "_blank";
      external.rel = "noopener noreferrer";
      external.setAttribute("aria-label", "Unger Consumer videó megnyitása a YouTube-on, új lapon");
      videoLinks.appendChild(external);
      videoCreative.appendChild(videoLinks);
      slide.appendChild(videoCreative);
      slide.appendChild(element(
        "p",
        "sza-trial__caption",
        "Bemutató videó: Unger Consumer – ablakmosási útmutató az érdeklődőknek."
      ));
      return slide;
    }

    var demoCreative = element("div", "sza-trial__creative");
    var demoImage = element("img", "sza-trial__image");
    demoImage.src = safeUrl("images/hero-carpenter.jpg", false);
    demoImage.alt = "Asztalos szakember dolgozik a műhelyben";
    demoImage.loading = "lazy";
    demoImage.decoding = "async";
    demoImage.addEventListener("error", function () {
      demoImage.hidden = true;
      demoCreative.classList.add("sza-trial__creative--image-failed");
    }, { once: true });
    demoCreative.appendChild(demoImage);
    var demo = element("div", "sza-trial__demo-card");
    demo.appendChild(element("span", "sza-trial__demo-mark", "Bemutató hirdetés – Szakmester.hu"));
    var demoTitle = element("h2", "sza-trial__demo-title");
    demoTitle.appendChild(document.createTextNode("Találja meg "));
    demoTitle.appendChild(element("span", "", "a megfelelő"));
    demoTitle.appendChild(document.createTextNode(" szakembert."));
    demo.appendChild(demoTitle);
    demo.appendChild(element("p", "sza-trial__demo-line", "Jó munka a jó szakemberrel kezdődik."));
    demoCreative.appendChild(demo);
    slide.appendChild(demoCreative);
    slide.appendChild(element(
      "p",
      "sza-trial__caption",
      "Bemutató hirdetés: Szakmester.hu – szakembereket kereső megrendelőknek."
    ));
    return slide;
  }

  function build(record, position) {
    if (Number(position) !== 1 || !record || typeof record !== "object") return null;

    var root = element("aside", "managed-banner-slot sza-trial-slot");
    root.id = "hirdetes-1";
    root.dataset.bannerStudioLive = "true";
    root.dataset.slotNumber = "1";
    root.dataset.testid = "ad-slider-trial";
    root.setAttribute("aria-label", "Hirdetési hely 1");

    var banner = element("div", "managed-banner sza-trial");
    var label = element("div", "sza-trial__label", "Hirdetés");
    label.setAttribute("aria-label", "Hirdetés");
    banner.appendChild(label);

    var frame = element("div", "sza-trial__frame");
    var slides = [
      makeSlide(0, record),
      makeSlide(1, record),
      makeSlide(2, record)
    ];
    slides.forEach(function (slide, index) {
      slide.hidden = index !== 0;
      slide.setAttribute("aria-hidden", index === 0 ? "false" : "true");
      frame.appendChild(slide);
    });
    banner.appendChild(frame);

    var controls = element("div", "sza-trial__controls");
    controls.setAttribute("aria-label", "Hirdetések vezérlése");
    var nav = element("div", "sza-trial__nav");
    var previous = element("button", "sza-trial__button", "‹");
    previous.type = "button";
    previous.setAttribute("aria-label", "Előző hirdetés");
    var next = element("button", "sza-trial__button", "›");
    next.type = "button";
    next.setAttribute("aria-label", "Következő hirdetés");
    nav.append(previous, next);

    var dots = element("div", "sza-trial__dots");
    dots.setAttribute("role", "group");
    dots.setAttribute("aria-label", "Válasszon hirdetést");
    var dotButtons = slides.map(function (_slide, index) {
      var dot = element("button", "sza-trial__dot", String(index + 1));
      dot.type = "button";
      dot.setAttribute("aria-label", (index + 1) + ". hirdetés megjelenítése");
      dot.setAttribute("aria-pressed", index === 0 ? "true" : "false");
      dot.addEventListener("click", function () { show(index, true); });
      dots.appendChild(dot);
      return dot;
    });
    var pause = element("button", "sza-trial__button sza-trial__button--pause", "Szünet");
    pause.type = "button";
    pause.setAttribute("aria-label", "Automatikus váltás szüneteltetése");
    controls.append(nav, dots, pause);
    banner.appendChild(controls);

    var status = element("div", "sza-trial__status");
    var statusText = element("span", "", "1 / 3 · automatikus váltás 9 mp múlva");
    var prototype = element("span", "sza-trial__prototype", "Próba megjelenés");
    status.append(statusText, prototype);
    banner.appendChild(status);
    var progress = element("div", "sza-trial__progress");
    progress.setAttribute("aria-hidden", "true");
    var progressBar = element("div", "sza-trial__progress-bar");
    progress.appendChild(progressBar);
    banner.appendChild(progress);
    root.appendChild(banner);

    var current = 0;
    var paused = false;
    var remaining = duration;
    var deadline = Date.now() + duration;
    var destroyed = false;
    var everConnected = false;
    var observer = null;
    var timer = null;
    var connectionCheck = null;

    function stopVideo(slide) {
      if (!slide) return;
      var video = slide.querySelector(".sza-trial__video");
      if (!video || video.dataset.playing !== "true") return;
      video.dataset.playing = "false";
      var poster = document.createElement("img");
      poster.className = "sza-trial__video-poster";
      poster.src = "https://img.youtube.com/vi/" + youtubeId + "/hqdefault.jpg";
      poster.alt = "";
      poster.loading = "lazy";
      var scrim = element("span", "sza-trial__scrim");
      var play = element("button", "sza-trial__play");
      play.type = "button";
      play.setAttribute("aria-label", "Videó lejátszása: Ungers Clean Windows Like a Pro");
      play.append(element("span", "sza-trial__play-mark", "▶"), element("span", "", "Videó lejátszása"));
      play.addEventListener("click", function () {
        if (!video.isConnected || slide.hidden || video.dataset.playing === "true") return;
        video.dataset.playing = "true";
        video.replaceChildren();
        var frame = document.createElement("iframe");
        frame.src = "https://www.youtube-nocookie.com/embed/" + youtubeId + "?autoplay=1&rel=0";
        frame.title = "Ungers Clean Windows Like a Pro | Window Cleaning";
        frame.loading = "eager";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        frame.allowFullscreen = true;
        video.appendChild(frame);
      });
      video.replaceChildren(poster, scrim, play);
    }

    function show(index, manual) {
      if (destroyed) return;
      var normalized = (index + slides.length) % slides.length;
      if (normalized !== current) stopVideo(slides[current]);
      current = normalized;
      slides.forEach(function (slide, slideIndex) {
        var active = slideIndex === current;
        slide.hidden = !active;
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        dotButtons[slideIndex].setAttribute("aria-pressed", active ? "true" : "false");
      });
      statusText.textContent = (current + 1) + " / 3 · " +
        (paused ? "automatikus váltás szüneteltetve" : "automatikus váltás 9 mp múlva");
      if (manual) resetTimer();
      else {
        remaining = duration;
        deadline = Date.now() + duration;
      }
    }

    function updateProgress() {
      if (destroyed) return;
      var fraction = paused ? remaining / duration : Math.max(0, (deadline - Date.now()) / duration);
      progressBar.style.transform = "scaleX(" + Math.max(0, Math.min(1, fraction)) + ")";
      if (!paused && Date.now() >= deadline) show(current + 1, false);
      if (!paused) {
        statusText.textContent = (current + 1) + " / 3 · automatikus váltás " +
          Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) + " mp múlva";
      }
    }

    function resetTimer() {
      remaining = duration;
      deadline = Date.now() + duration;
      if (!paused) statusText.textContent = (current + 1) + " / 3 · automatikus váltás 9 mp múlva";
      progressBar.style.transform = "scaleX(1)";
    }

    previous.addEventListener("click", function () { show(current - 1, true); });
    next.addEventListener("click", function () { show(current + 1, true); });
    pause.addEventListener("click", function () {
      if (paused) {
        paused = false;
        deadline = Date.now() + remaining;
        pause.textContent = "Szünet";
        pause.setAttribute("aria-label", "Automatikus váltás szüneteltetése");
      } else {
        remaining = Math.max(0, deadline - Date.now());
        paused = true;
        pause.textContent = "Folytat";
        pause.setAttribute("aria-label", "Automatikus váltás folytatása");
      }
      statusText.textContent = (current + 1) + " / 3 · " +
        (paused ? "automatikus váltás szüneteltetve" : "automatikus váltás folytatva");
      updateProgress();
    });

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      window.clearInterval(timer);
      window.clearInterval(connectionCheck);
      if (observer) observer.disconnect();
      stopVideo(slides[current]);
      activeInstances.delete(root);
    }

    var requestedSlide = Number(new URL(window.location.href).searchParams.get("adslide"));
    if (Number.isInteger(requestedSlide) && requestedSlide >= 1 && requestedSlide <= 3) show(requestedSlide - 1, true);
    timer = window.setInterval(updateProgress, 200);
    if ("MutationObserver" in window && document.documentElement) {
      observer = new MutationObserver(function () {
        if (root.isConnected) {
          everConnected = true;
          if (window.location.search.indexOf("adpreview=1") !== -1 && !root.dataset.previewScrolled) {
            root.dataset.previewScrolled = "true";
            window.requestAnimationFrame(function () {
              var reduceMotion = window.matchMedia &&
                window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              if (root.isConnected) window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - 20, behavior: "instant" });
            });
          }
        } else if (everConnected) {
          destroy();
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
    connectionCheck = window.setInterval(function () {
      if (root.isConnected) {
        everConnected = true;
        return;
      }
      if (everConnected) destroy();
    }, 1200);
    activeInstances.add(root);
    return root;
  }

  window.SzakmesterAdTrial = window.SzakmesterAdTrial || {};
  window.SzakmesterAdTrial.build = build;
})();