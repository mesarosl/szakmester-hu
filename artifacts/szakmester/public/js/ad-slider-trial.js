(function () {
  "use strict";

  var scriptUrl = document.currentScript && document.currentScript.src;
  var artifactBase = scriptUrl ? new URL("../", scriptUrl) : new URL("/", window.location.href);
  var youtubeId = "HtTHf3ZGrgo";
  var youtubeHref = "https://www.youtube.com/watch?v=" + youtubeId;
  var activeInstances = new Set();
  var promoData = null;
  var promoPending = false;
  var promoAttempted = false;
  var promoVersion = "";
  var sectionPromoData={},sectionPromoPending={};
  var masterFinderPath="/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
  var jobBoardPath="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok";
  function huArtifact() {
    return window.location.hostname.replace(/^www\./,"")==="szakmester.hu" ||
      artifactBase.pathname.replace(/\/$/,"")==="/szakmester";
  }
  function promoIsHome() {
    if(!huArtifact())return false;
    var route=window.location.hash.indexOf("#/")===0
      ? window.location.hash.slice(1).split("?")[0] : window.location.pathname;
    var base=artifactBase.pathname.replace(/\/$/,"");
    if(base && (route===base || route.indexOf(base+"/")===0))route=route.slice(base.length)||"/";
    return route==="/" || route==="/index.php" || route==="/index.html";
  }
  function promoIsSection(path) {
    if(!huArtifact())return false;
    var route=window.location.hash.indexOf("#/")===0?window.location.hash.slice(1).split("?")[0]:window.location.pathname;
    var base=artifactBase.pathname.replace(/\/$/,"");
    if(base && route.indexOf(base+"/")===0)route=route.slice(base.length);
    var params=new URLSearchParams(location.search);
    if(location.hash.indexOf("#/")===0)new URLSearchParams(location.hash.split("?")[1]||"").forEach(function(v,k){params.set(k,v);});
    return route.replace(/\/$/,"")===path && !["category","kategoria","id","master","masterId","profile","ad","adId","job","jobId"].some(function(key){return params.has(key);});
  }
  function promoIsMasters(){return promoIsSection(masterFinderPath);}
  function promoIsJobs(){return promoIsSection(jobBoardPath);}
  function activePromo(){return promoIsJobs()?sectionPromoData.jobs:promoIsMasters()?sectionPromoData.masters:promoIsHome()?promoData:null;}
  function loadSectionPromo(){
    var key=promoIsJobs()?"jobs":promoIsMasters()?"masters":"";
    if(!key||sectionPromoData[key]||sectionPromoPending[key])return;
    sectionPromoPending[key]=true;
    var controller=new AbortController(),timeout=setTimeout(function(){controller.abort();},8000);
    fetch(new URL("data/"+(key==="jobs"?"job-board":"master-finder")+"-platform-promo.json",artifactBase).href,{cache:"no-store",credentials:"same-origin",signal:controller.signal})
      .then(function(response){if(!response.ok)throw Error("HTTP "+response.status);return response.json();})
      .then(function(data){
        if(data.version!==(key==="jobs"?"hu-job-board-promo-1":"hu-master-finder-promo-1")||!Array.isArray(data.slides)||data.slides.length!==(key==="jobs"?2:4)||!Array.isArray(data.links)||data.links.length!==2)throw Error("Érvénytelen képes tájékoztató");
        sectionPromoData[key]=data;
        window.dispatchEvent(new CustomEvent("hu-home-platform-promo-ready",{detail:{version:data.version,page:key}}));
      })
      .catch(function(error){console.warn("A képes tájékoztató most nem tölthető be; újrapróbálható:",error.message);})
      .finally(function(){clearTimeout(timeout);sectionPromoPending[key]=false;});
  }

  function loadPromo() {
    if (!huArtifact() || promoPending || promoData) return;
    promoPending = true;
    var url = new URL("data/home-platform-promo.json", artifactBase);
    var controller = new AbortController();
    var timeout = window.setTimeout(function () { controller.abort(); }, 8000);
    fetch(url.href, { cache: "no-store", credentials: "same-origin", signal: controller.signal })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        if (!data || data.version !== "hu-home-platform-promo-people-1" || !Array.isArray(data.slides) ||
            data.slides.length !== 6 || !Array.isArray(data.links) || data.links.length !== 7) {
          throw new Error("Érvénytelen főoldali promóciós adat");
        }
        promoData = data;
        promoVersion = data.version;
        window.dispatchEvent(new CustomEvent("hu-home-platform-promo-ready", { detail: { version: promoVersion } }));
      })
      .catch(function (error) {
        console.warn("A főoldali promóciós diák most nem tölthetők be; újrapróbálható:", error && error.message || "network failure");
      })
      .finally(function () {
        window.clearTimeout(timeout);
        promoPending = false;
        promoAttempted = true;
      });
  }
  loadPromo();
  window.addEventListener("focus", loadPromo);
  window.addEventListener("online", loadPromo);
  loadSectionPromo();
  ["hashchange","popstate","focus","online"].forEach(function(event){window.addEventListener(event,loadSectionPromo);});

  function jobBoardOwnsScroll() {
    var route = window.location.hash.indexOf("#/") === 0
      ? window.location.hash.slice(1).split("?")[0] : window.location.pathname;
    var base = artifactBase.pathname.replace(/\/$/, "");
    if (base && route.indexOf(base + "/") === 0) route = route.slice(base.length);
    return (window.location.hostname.replace(/^www\./, "") === "szakmester.hu" || base === "/szakmester")
      && /^\/munkaborze(?:[-/?#]|$)/.test(route);
  }

  function durationMilliseconds(record, index) {
    var data = Array.isArray(record.slides) ? record.slides[index] : null;
    if (data ? data.kind !== "video" : index !== 1) return 9000;
    var seconds = data && Number(data.durationSeconds);
    return Number.isInteger(seconds) && seconds >= 1 && seconds <= 86400 ? seconds * 1000 : 15000;
  }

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

  function startVideo(slide, muted) {
    if (!slide || slide.hidden) return;
    var video = slide.querySelector(".sza-trial__video");
    if (!video || video.dataset.playing === "true") return;
    if (Object.prototype.hasOwnProperty.call(video.dataset, "youtubeId") && !/^[A-Za-z0-9_-]{11}$/.test(video.dataset.youtubeId)) return;
    var frame = document.createElement("iframe");
    var id = video.dataset.youtubeId || youtubeId;
    var limit = Number(video.dataset.durationSeconds);
    if (!Number.isInteger(limit) || limit < 1 || limit > 86400) limit = 15;
    frame.src = "https://www.youtube-nocookie.com/embed/" + id +
      "?autoplay=1&mute=" + (muted ? "1" : "0") + "&playsinline=1&rel=0&end=" + limit;
    frame.title = video.dataset.title || "Ungers Clean Windows Like a Pro | Window Cleaning";
    frame.loading = "eager";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    video.dataset.playing = "true";
    video.replaceChildren(frame);
  }

  function makeSlide(index, record) {
    if (Array.isArray(record.slides) && record.slides.length >= 3 && index < record.slides.length) return makeManagedSlide(index, record);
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
      video.dataset.durationSeconds = "15";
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
        if (video.isConnected) startVideo(slide, false);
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

  function makeManagedSlide(index, record) {
    var data = record.slides[index];
    var t = record.i18n || {};
    var slide = element("section", "sza-trial__slide");
    slide.setAttribute("aria-label", (t.ad || "Hirdetés") + " " + (index + 1) + " / 3");
    slide.dataset.slide = String(index);
    var destination = safeUrl(data.linkUrl, true);
    var isVideo = data.kind === "video";
    var creative = element(!isVideo && destination ? "a" : "div", "sza-trial__creative");
    if (!isVideo && destination) { creative.href = destination; creative.target = "_blank"; creative.rel = "noopener noreferrer"; }
    if (isVideo) {
      var id = typeof data.youtubeId === "string" && /^[A-Za-z0-9_-]{11}$/.test(data.youtubeId) ? data.youtubeId : "";
      if (data.youtubeUrl) {
        id = "";
        try {
          var url = new URL(data.youtubeUrl);
          if (url.protocol === "https:" && !url.username && !url.password && !url.port && ["youtube.com","www.youtube.com","m.youtube.com","youtu.be","www.youtube-nocookie.com"].indexOf(url.hostname) !== -1) {
            id = url.hostname === "youtu.be" ? url.pathname.slice(1) : url.searchParams.get("v") || url.pathname.split("/")[2] || "";
            if (!/^[A-Za-z0-9_-]{11}$/.test(id)) id = "";
          }
        } catch (_) { id = ""; }
      }
      var video = element("div", "sza-trial__video");
      video.dataset.youtubeId = id;
      video.dataset.durationSeconds = String(durationMilliseconds(record, index) / 1000);
      video.dataset.title = text(data.title);
      var poster = element("img", "sza-trial__video-poster");
      if (id) poster.src = "https://img.youtube.com/vi/" + id + "/hqdefault.jpg";
      poster.alt = text(data.altText);
      video.appendChild(poster);
      var play = element("button", "sza-trial__play", t.play || "Videó lejátszása");
      play.type = "button";
      play.addEventListener("click", function () { if (video.isConnected) startVideo(slide, false); });
      video.appendChild(play);
      creative.appendChild(video);
      var links = element("div", "sza-trial__video-links");
      var external = element(id ? "a" : "span", "sza-trial__external", t.youtube || "Megnyitás a YouTube-on");
      if (id) external.href = "https://www.youtube.com/watch?v=" + id;
      external.target = "_blank"; external.rel = "noopener noreferrer";
      links.appendChild(external); creative.appendChild(links);
    } else {
      var image = element("img", "sza-trial__image");
      image.src = safeUrl(data.imageUrl, false);
      image.alt = text(data.altText) || text(data.title);
      image.loading = "lazy";
      creative.appendChild(image);
      creative.appendChild(element("span", "sza-trial__scrim"));
    }
    var copy = element("div", "sza-trial__copy");
    copy.appendChild(element("span", "sza-trial__eyebrow", text(record.brand)));
    copy.appendChild(element("span", "sza-trial__title", text(data.title)));
    if (text(data.body)) {
      var body = element("span", "sza-trial__body");
      if (window.SzakmesterBannerText) window.SzakmesterBannerText.render(body, data.body);
      else body.textContent = text(data.body);
      copy.appendChild(body);
    }
    if (!isVideo && destination) copy.appendChild(element("span", "sza-trial__tap", t.details || "Részletek"));
    creative.appendChild(copy);
    slide.appendChild(creative);
    slide.appendChild(element("p", "sza-trial__caption", text(data.caption)));
    return slide;
  }

  function makePromoSlide(data, index, total, promotion) {
    var slide = element("section", "sza-trial__slide sza-trial__slide--platform");
    slide.dataset.slide = String(index);
    if(promotion.version==="hu-job-board-promo-1")slide.dataset.huHomePlatformPromo=promotion.version;
    slide.setAttribute("aria-label", "Hirdetés " + (index + 1) + " / " + total);
    var creative = element("div", "sza-trial__creative sza-trial__creative--platform");
    var image = element("img", "sza-trial__image");
    image.src = safeUrl(data.image, false);
    image.alt = text(data.alt);
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", function () {
      image.hidden = true;
      creative.classList.add("sza-trial__creative--image-failed");
    }, { once: true });
    creative.appendChild(image);
    creative.appendChild(element("span", "sza-trial__scrim"));
    var copy = element("div", "sza-trial__copy");
    copy.appendChild(element("span", "sza-trial__eyebrow", promotion.eyebrow || "Szakmai lehetőségek"));
    copy.appendChild(element("h2", "sza-trial__title", data.heading));
    var body = element("div", "sza-trial__body sza-trial__body--platform");
    data.paragraphs.forEach(function (paragraph) {
      body.appendChild(element("p", "", paragraph));
    });
    if(Array.isArray(data.items)&&data.items.length){
      var list=element("ul","sza-trial__promo-items");
      data.items.forEach(function(item){list.appendChild(element("li","",item));});
      body.appendChild(list);
    }
    copy.appendChild(body);
    creative.appendChild(copy);
    slide.appendChild(creative);
    var links = element("nav", "sza-trial__promo-links");
    links.setAttribute("aria-label", promotion.eyebrow || "Szakmai lehetőségek");
    promotion.links.forEach(function (entry) {
      var link = element("a", "", entry.label);
      if(entry.url.indexOf("#")===0){
        link.setAttribute("href",entry.url);
        link.addEventListener("click",function(event){
          event.preventDefault();
          var target=document.getElementById(entry.url.slice(1));
          if(target){target.scrollIntoView({behavior:"smooth",block:"start"});target.setAttribute("tabindex","-1");target.focus({preventScroll:true});}
          else console.warn("A szakemberkereső találati címe még nem érhető el.");
        });
        links.appendChild(link);
        return;
      }
      var destination=entry.url;
      try {
        var parsed=new URL(destination,artifactBase);
        if(parsed.hostname.replace(/^www\./,"")==="szakmester.hu")
          destination=parsed.pathname+parsed.search+parsed.hash;
      } catch (_) { destination=""; }
      link.href = safeUrl(destination, false);
      if (link.href && new URL(link.href).origin !== window.location.origin) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      links.appendChild(link);
    });
    slide.appendChild(links);
    return slide;
  }

  function build(record, position) {
    if (Number(position) !== 1 || !record || typeof record !== "object") return null;
    // The owner removed the original three creatives from this homepage slot.
    // Do not flash them while the replacement people-photo collection loads.
    var promoOnly=promoIsHome()||promoIsMasters();
    var promotion=activePromo(),promoPage=promoIsJobs()?"jobs":promoIsMasters()?"masters":"home";
    if((promoOnly||promoIsJobs()) && !promotion){loadSectionPromo();return null;}
    var t = record.i18n || {};
    var duration = promoOnly ? 9000 : durationMilliseconds(record, 0);
    function translate(key, fallback) { return t[key] || fallback; }
    function statusLine(key, fallback, seconds) { return (current + 1) + " / " + slides.length + " · " + translate(key, fallback).replace("{seconds}", String(seconds)); }

    var root = element("aside", "managed-banner-slot sza-trial-slot");
    root.id = "hirdetes-1";
    root.dataset.bannerStudioLive = "true";
    root.dataset.slotNumber = "1";
    root.dataset.testid = "ad-slider-trial";
    root.setAttribute("aria-label", translate("label", "Hirdetés") + " 1");
    if (promotion) {
      root.setAttribute("itemscope", "");
      root.setAttribute("itemtype", "https://schema.org/WebPageElement");
      if(promoPage==="jobs")root.dataset.huJobBoardPromo=promotion.version;
      else root.dataset.huHomePlatformPromo = promotion.version;
      root.dataset.huPromoPage=promoPage;
      [
        ["name", promotion.seo.title],
        ["headline", promotion.seo.title],
        ["description", promotion.seo.description],
        ["keywords", promotion.seo.keywords]
      ].forEach(function (field) {
        var meta = element("meta");
        meta.setAttribute("itemprop", field[0]);
        meta.content = field[1];
        root.appendChild(meta);
      });
      var semanticCopy = element("p", "sza-trial__semantic-copy", promotion.slides
        .reduce(function (all, item) { return all.concat(item.paragraphs,item.items||[]); }, []).join(" "));
      root.appendChild(semanticCopy);
    }

    var banner = element("div", "managed-banner sza-trial");
    var label = element("div", "sza-trial__label", translate("label", "Hirdetés"));
    label.setAttribute("aria-label", translate("label", "Hirdetés"));
    banner.appendChild(label);

    var frame = element("div", "sza-trial__frame");
    var slides = promoOnly ? [] : Array.isArray(record.slides) && record.slides.length >= 3
      ? record.slides.map(function (_data, index) { return makeSlide(index, record); })
      : [makeSlide(0, record), makeSlide(1, record), makeSlide(2, record)];
    banner.dataset.slideCount = String(slides.length);
    if (promotion) {
      var baseCount = slides.length;
      promotion.slides.forEach(function (data, offset) {
        slides.push(makePromoSlide(data, baseCount + offset, baseCount + promotion.slides.length,promotion));
      });
    }
    banner.dataset.slideCount = String(slides.length);
    slides.forEach(function (slide, index) {
      slide.setAttribute("aria-label", translate("ad", "Hirdetés") + " " + (index + 1) + " / " + slides.length);
    });
    slides.forEach(function (slide, index) {
      slide.hidden = index !== 0;
      slide.setAttribute("aria-hidden", index === 0 ? "false" : "true");
      frame.appendChild(slide);
    });
    banner.appendChild(frame);

    var controls = element("div", "sza-trial__controls");
    controls.setAttribute("aria-label", promoOnly ? "Hirdetések vezérlése" : translate("series", "Hirdetések vezérlése"));
    var nav = element("div", "sza-trial__nav");
    var previous = element("button", "sza-trial__button", "‹");
    previous.type = "button";
    previous.setAttribute("aria-label", translate("previous", "Előző hirdetés"));
    var next = element("button", "sza-trial__button", "›");
    next.type = "button";
    next.setAttribute("aria-label", translate("next", "Következő hirdetés"));
    nav.append(previous, next);

    var dots = element("div", "sza-trial__dots");
    dots.setAttribute("role", "group");
    dots.setAttribute("aria-label", translate("series", "Válasszon hirdetést"));
    var dotButtons = slides.map(function (_slide, index) {
      var dot = element("button", "sza-trial__dot", String(index + 1));
      dot.type = "button";
      dot.setAttribute("aria-label", (index + 1) + ". " + translate("ad", "hirdetés"));
      dot.setAttribute("aria-pressed", index === 0 ? "true" : "false");
      dot.addEventListener("click", function () { show(index, true); });
      dots.appendChild(dot);
      return dot;
    });
    var pause = element("button", "sza-trial__button sza-trial__button--pause", translate("pause", "Szünet"));
    pause.type = "button";
    pause.setAttribute("aria-label", translate("pause", "Automatikus váltás szüneteltetése"));
    controls.append(nav, dots, pause);
    banner.appendChild(controls);

    var status = element("div", "sza-trial__status");
    var statusText = element("span", "", "1 / " + slides.length + " · " + translate("nextIn", "automatikus váltás {seconds} mp múlva").replace("{seconds}", String(duration / 1000)));
    var prototype = element("span", "sza-trial__prototype", record.prototype === false
      ? (promotion ? slides.length + " hirdetés" : translate("series", slides.length + " hirdetés"))
      : "Próba megjelenés");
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
      poster.src = "https://img.youtube.com/vi/" + (video.dataset.youtubeId || youtubeId) + "/hqdefault.jpg";
      poster.alt = "";
      poster.loading = "lazy";
      var scrim = element("span", "sza-trial__scrim");
      var play = element("button", "sza-trial__play");
      play.type = "button";
      play.setAttribute("aria-label", translate("play", "Videó lejátszása"));
      play.append(element("span", "sza-trial__play-mark", "▶"), element("span", "", translate("play", "Videó lejátszása")));
      play.addEventListener("click", function () {
        if (video.isConnected) startVideo(slide, false);
      });
      video.replaceChildren(poster, scrim, play);
    }

    function show(index, manual) {
      if (destroyed) return;
      var normalized = (index + slides.length) % slides.length;
      if (normalized !== current) stopVideo(slides[current]);
      current = normalized;
      duration = promoOnly ? 9000 : durationMilliseconds(record, current);
      slides.forEach(function (slide, slideIndex) {
        var active = slideIndex === current;
        slide.hidden = !active;
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        dotButtons[slideIndex].setAttribute("aria-pressed", active ? "true" : "false");
      });
      startVideo(slides[current], true);
      statusText.textContent = paused ? statusLine("paused", "automatikus váltás szüneteltetve") : statusLine("nextIn", "automatikus váltás {seconds} mp múlva", duration / 1000);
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
        statusText.textContent = statusLine("nextIn", "automatikus váltás {seconds} mp múlva", Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
      }
    }

    function resetTimer() {
      remaining = duration;
      deadline = Date.now() + duration;
      if (!paused) statusText.textContent = statusLine("nextIn", "automatikus váltás {seconds} mp múlva", duration / 1000);
      progressBar.style.transform = "scaleX(1)";
    }

    previous.addEventListener("click", function () { show(current - 1, true); });
    next.addEventListener("click", function () { show(current + 1, true); });
    pause.addEventListener("click", function () {
      if (paused) {
        paused = false;
        deadline = Date.now() + remaining;
        pause.textContent = translate("pause", "Szünet");
        pause.setAttribute("aria-label", translate("pause", "Automatikus váltás szüneteltetése"));
      } else {
        remaining = Math.max(0, deadline - Date.now());
        paused = true;
        pause.textContent = translate("resume", "Folytat");
        pause.setAttribute("aria-label", translate("resume", "Automatikus váltás folytatása"));
      }
      statusText.textContent = paused ? statusLine("paused", "automatikus váltás szüneteltetve") : statusLine("resumed", "automatikus váltás folytatva");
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
    if (Number.isInteger(requestedSlide) && requestedSlide >= 1 && requestedSlide <= slides.length) show(requestedSlide - 1, true);
    startVideo(slides[current], true);
    timer = window.setInterval(updateProgress, 200);
    if ("MutationObserver" in window && document.documentElement) {
      observer = new MutationObserver(function () {
        if (root.isConnected) {
          everConnected = true;
          if (root.dataset.promoMounted !== "true" && promotion && slides.length > 3) {
            root.dataset.promoMounted = "true";
            root.dataset.homePlatformPromoVersion = promotion.version;
            window.dispatchEvent(new CustomEvent("hu-home-platform-promo-mounted", {
              detail: { root: root, version: promotion.version, slideCount: promotion.slides.length,page:promoPage }
            }));
          }
          if (window.location.search.indexOf("adpreview=1") !== -1 && !root.dataset.previewScrolled && !jobBoardOwnsScroll()) {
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
    root.addEventListener("sza-trial-dispose", destroy, { once: true });
    activeInstances.add(root);
    return root;
  }

  window.SzakmesterAdTrial = window.SzakmesterAdTrial || {};
  window.SzakmesterAdTrial.build = build;
  window.SzakmesterAdTrial.durationMilliseconds = durationMilliseconds;
  window.SzakmesterAdTrial.promoVersion = function () { return activePromo()?.version || ""; };
  window.SzakmesterAdTrial.isPromoRoute=function(){return promoIsHome()||promoIsMasters()||promoIsJobs();};
  window.SzakmesterAdTrial.retryPromo = function () {
    if (!promoData && !promoPending) { promoAttempted = false; loadPromo(); }
    loadSectionPromo();
  };
})();