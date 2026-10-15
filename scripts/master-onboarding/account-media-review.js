/* Isolated account media review only. No API, storage, account data or uploads. */
(() => {
  "use strict";
  const form = document.querySelector("szakmester-registration-form");
  if (!form || form.__accountMediaReviewInstalled) return;
  form.__accountMediaReviewInstalled = true;

  const catalog = Array.isArray(window.accountMusicCatalog) ? window.accountMusicCatalog : [];
  let selectedId = catalog.some((track) => track.id === "pop-1") ? "pop-1" : catalog[0]?.id || "";
  let filterStyle = "all";
  let searchText = "";
  let activeAudio = null;
  let exportState = null;
  let resultUrl = "";
  let resultBlob = null;
  let resultFileName = "szakmester-mintavideo.webm";
  let resultTrackTitle = "";
  let playingId = "";
  let sampleMode = false;
  let sampleFrame = 0;
  const durationMs = 40000;
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
  const trackById = (id) => catalog.find((track) => track.id === id) || catalog[0] || null;
  const selectedTrack = () => trackById(selectedId);
  const setTrackStyle = () => {
    if (form.state?.draft?.video && selectedTrack()) form.state.draft.video.musicStyle = selectedTrack().style;
  };
  const baseListings = form.renderListings.bind(form);
  const baseConsent = form.renderVideoConsent.bind(form);
  const baseDashboard = form.renderOwnerDashboard.bind(form);
  const baseRender = form.render.bind(form);

  function navLinks() {
    return `<nav class="am-nav" aria-label="Média és nyomtatható anyagok">
      <a href="#hirdetes">Hirdetés szerkesztése</a><a href="#zene">Zeneválasztás</a>
      <a href="#videominta">Mintavideó</a><a href="#letoltes">Fiók és letöltés</a>
      <a href="#nyomtatas">Nyomtatható sablonok</a></nav>`;
  }
  function musicMarkup() {
    const genres = [...new Map(catalog.map((track) => [track.style, track.styleLabel || track.style])).entries()];
    const opts = genres.map(([value, label]) =>
      `<option value="${esc(value)}"${filterStyle === value ? " selected" : ""}>${esc(label)}</option>`).join("");
    return `<section class="am-media-section" id="zene" aria-labelledby="am-music-title">
      <div class="am-section-head"><div><p class="sm-kicker">Hirdetés · videóhangulat</p>
        <h3 id="am-music-title">Válasszon háttérzenét</h3>
        <p>Hallgassa meg a 40 másodperces instrumentális mintákat. A választás csak ebben a bemutatóban él.</p></div>
        <span class="am-count">${catalog.length} minta · 10 stílus</span></div>
      <div class="am-filters"><label for="am-genre">Műfaj<select id="am-genre" class="sm-control">
        <option value="all"${filterStyle === "all" ? " selected" : ""}>Minden műfaj</option>${opts}
      </select></label><label for="am-search">Keresés cím alapján<input id="am-search" type="search" value="${esc(searchText)}" placeholder="Például: Reggeli lendület"></label></div>
      <div class="am-track-list" id="am-track-list" role="list" aria-label="Háttérzene minták"></div>
      <div class="am-audio-wrap"><div><strong id="am-active-title">${selectedTrack() ? esc(selectedTrack().title) : "Nincs elérhető zeneminta"}</strong>
        <p>Lejátszás csak a lejátszás gombbal vagy a natív vezérlővel indul.</p></div>
        <audio id="am-audio" controls preload="none" aria-label="Kiválasztott zene lejátszása"></audio></div>
      <p id="am-music-status" class="am-status" role="status" aria-live="polite">Nincs automatikus lejátszás.</p>
      <div class="am-sample" id="videominta">
        <div class="am-stage"><canvas id="am-sample-canvas" width="960" height="540" role="img" aria-label="Kitalált víz- és fűtésszerelő vállalkozás mintavideójának képkockája"></canvas></div>
        <div class="am-sample-copy"><p class="sm-kicker">Csak kitalált minta</p><h4>Így áll össze egy rövid szakmai bemutató</h4>
          <p>Az Ön videója is így készül el, a saját adataival, képeivel és választott zenéjével.</p>
          <button class="sm-btn sm-btn--quiet" type="button" data-action="am-sample-play">Mintavideó lejátszása · 40 mp</button>
          <p class="am-status" id="am-sample-status" role="status" aria-live="polite">A lejátszás indításához válassza ki a gombot.</p>
          <p class="am-anchor-note">A képek, a vállalkozás és az elérhetőségek kitaláltak. Ez nem elkészült ügyfélvideó, és nem kerül közzétételre.</p>
        </div>
      </div>
    </section>`;
  }
  function trackListMarkup() {
    const q = searchText.trim().toLocaleLowerCase("hu");
    const shown = catalog.filter((track) =>
      (filterStyle === "all" || track.style === filterStyle) &&
      (!q || track.title.toLocaleLowerCase("hu").includes(q)));
    return shown.length ? shown.map((track) => `<article class="am-track${track.id === selectedId ? " is-selected" : ""}"
      role="listitem" aria-current="${track.id === selectedId}">
      <div class="am-track-meta"><span class="am-track-title">${esc(track.title)}</span>
        <span class="am-track-sub">${esc(track.styleLabel || track.style)} · ${esc(track.duration || 40)} mp</span></div>
      <div class="am-track-actions"><button type="button" data-action="am-listen" data-track="${esc(track.id)}" aria-label="${playingId === track.id ? "Szünet" : "Lejátszás"}: ${esc(track.title)}">${playingId === track.id ? "Szünet" : "Lejátszás"}</button>
        <button type="button" data-action="am-select" data-track="${esc(track.id)}" aria-pressed="${track.id === selectedId}">${track.id === selectedId ? "Kiválasztva" : "Kiválasztom"}</button></div>
    </article>`).join("") : `<div class="am-empty">Nincs ilyen című minta. Próbáljon más keresőkifejezést.</div>`;
  }
  function templateMarkup() {
    const templates = [
      ["auto", "Autómatrica"], ["kirakat", "Kirakat"], ["nyitvatartas", "Nyitvatartás"],
      ["huzni", "Húzni"], ["tolni", "Tolni"],
    ];
    return `<section class="am-profile-tools" id="nyomtatas" aria-labelledby="am-print-title">
      <p class="sm-kicker">Fiókeszközök · letöltés</p><h3 class="am-subhead" id="am-print-title">Nyomtatható mintasablonok</h3>
      <p class="sm-help">A sablonok a kitalált mintahirdetéshez vezető QR-kódot tartalmaznak. Nem hivatalos, jóváhagyott mester-QR-kódok.</p>
      <div class="am-print-grid">${templates.map(([slug, label]) => `<div class="am-print-item">
        <img src="print/${slug}.svg" alt="${esc(label)} sablon előnézete" loading="lazy">
        <a href="print/${slug}.svg" download="${slug}.svg">${esc(label)} · SVG letöltése</a></div>`).join("")}</div>
      <p class="am-anchor-note">A valódi hirdetéshez tartozó QR-kód csak jóváhagyás és aktiválás után érhető el. A logó eltávolítása nem garantálható automatikus felismeréssel.</p>
      <p><a class="sm-btn sm-btn--quiet" href="print/index.html" target="_blank" rel="noopener">Nyomtatási oldal megnyitása · PDF a böngészőből</a></p>
    </section>`;
  }
  function exportMarkup() {
    return `<section class="am-profile-tools" id="letoltes" aria-labelledby="am-export-title">
      <p class="sm-kicker">Személyes fiók · helyi mintafunkció</p><h3 class="am-subhead" id="am-export-title">Mintavideó elkészítése</h3>
      <p class="sm-help">A böngésző 40 másodpercben rögzíti a kitalált mintaképeket és a kiválasztott zenét. A fájl csak ebben a böngészőlapban készül el, nem kerül szerverre, és nem a saját hirdetés videója.</p>
      <canvas id="am-record-canvas" class="am-hidden-canvas" width="960" height="540" aria-hidden="true"></canvas>
      <div class="am-export"><div><strong>Helyi videófájl készítése</strong><p class="am-anchor-note" id="am-export-status" role="status" aria-live="polite">Még nincs létrehozott fájl.</p>
        <progress class="am-progress" id="am-export-progress" max="40" value="0" aria-label="Videó rögzítésének előrehaladása" hidden></progress></div>
        <div class="sm-inline-actions"><button class="sm-btn" type="button" data-action="am-record">Mintavideó elkészítése</button>
          <button class="sm-btn sm-btn--danger" type="button" data-action="am-cancel" hidden>Rögzítés megszakítása</button></div></div>
      <div id="am-result" class="am-result" hidden></div>
    </section>${templateMarkup()}`;
  }

  form.renderVideoConsent = function (prefix) {
    return baseConsent(prefix).replace(/<label class="sm-field sm-music-style">[\s\S]*?<\/label>/, "");
  };
  form.renderListings = function () {
    const original = baseListings();
    return `${navLinks()}<div id="hirdetes" class="am-ad-anchor"></div>${original}${musicMarkup()}`;
  };
  form.renderOwnerDashboard = function () {
    const html = baseDashboard();
    return html.replace(/<\/section>\s*$/, `${exportMarkup()}</section>`);
  };
  form.render = function (...args) {
    if (exportState) stopExportPlayback();
    stopAudio();
    playingId = "";
    sampleMode = false;
    cancelAnimationFrame(sampleFrame);
    const result = baseRender(...args);
    bindRenderedUi();
    if (location.hash === "#hirdetes" || location.hash === "#zene" || location.hash === "#videominta") {
      requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "start", behavior: "instant" }));
    }
    return result;
  };

  function stopAudio(except) {
    [form.querySelector("#am-audio"), form.querySelector("#am-sample-audio")].forEach((audio) => {
      if (audio && audio !== except) { audio.pause(); audio.currentTime = 0; }
    });
    activeAudio = except || null;
  }
  function setAudioSource(audio, track) {
    if (!audio || !track) return;
    if (audio.dataset.trackId !== track.id) {
      audio.src = track.file;
      audio.dataset.trackId = track.id;
      audio.load();
    }
  }
  function bindRenderedUi() {
    renderResult();
    const list = form.querySelector("#am-track-list");
    if (!list) return;
    setTrackStyle();
    list.innerHTML = trackListMarkup();
    const audio = form.querySelector("#am-audio");
    setAudioSource(audio, selectedTrack());
    const title = form.querySelector("#am-active-title");
    if (title && selectedTrack()) title.textContent = selectedTrack().title;
    audio?.addEventListener("error", () => {
      const status = form.querySelector("#am-music-status");
      if (status) status.textContent = "A zeneminta most nem tölthető be. Ellenőrizze, hogy a fájl elérhető-e ezen az előnézeti oldalon.";
    });
    audio?.addEventListener("play", () => {
      stopAudio(audio); playingId = audio.dataset.trackId || ""; updatePlayButtons();
      if (sampleMode) {
        const sampleButton = form.querySelector('[data-action="am-sample-play"]');
        if (sampleButton) sampleButton.textContent = "Mintavideó szüneteltetése";
        const canvas = form.querySelector("#am-sample-canvas");
        animate(canvas, performance.now() - audio.currentTime * 1000, () => {
          status("A 40 másodperces mintavideó véget ért.", "#am-sample-status");
        });
      }
    });
    audio?.addEventListener("pause", () => {
      if (activeAudio === audio) activeAudio = null;
      playingId = ""; updatePlayButtons();
      if (sampleMode && !audio.ended) {
        cancelAnimationFrame(sampleFrame);
        const sampleButton = form.querySelector('[data-action="am-sample-play"]');
        if (sampleButton) sampleButton.textContent = "Mintavideó folytatása";
        status("Mintavideó megállítva. A hangvezérlővel folytathatja.", "#am-sample-status");
      }
    });
    audio?.addEventListener("ended", () => {
      if (activeAudio === audio) activeAudio = null;
      playingId = ""; updatePlayButtons();
      if (sampleMode) {
        sampleMode = false;
        const sampleButton = form.querySelector('[data-action="am-sample-play"]');
        if (sampleButton) sampleButton.textContent = "Mintavideó lejátszása · 40 mp";
        cancelAnimationFrame(sampleFrame);
        drawScene(form.querySelector("#am-sample-canvas"), 40);
        status("A 40 másodperces mintavideó véget ért.", "#am-sample-status");
      }
    });
    audio?.addEventListener("seeked", () => {
      if (!sampleMode) return;
      const canvas = form.querySelector("#am-sample-canvas");
      drawScene(canvas, audio.currentTime);
      if (!audio.paused) animate(canvas, performance.now() - audio.currentTime * 1000);
    });
    const canvas = form.querySelector("#am-sample-canvas");
    if (canvas) drawScene(canvas, 0);
  }
  function updatePlayButtons() {
    form.querySelectorAll('[data-action="am-listen"]').forEach((button) => {
      const isPlaying = playingId && button.dataset.track === playingId;
      button.textContent = isPlaying ? "Szünet" : "Lejátszás";
      button.setAttribute("aria-label", `${isPlaying ? "Szünet" : "Lejátszás"}: ${trackById(button.dataset.track)?.title || "zeneminta"}`);
    });
  }

  function loadSceneImages() {
    if (loadSceneImages.cache) return loadSceneImages.cache;
    loadSceneImages.cache = [1, 2, 3].map((n) => {
      const image = new Image();
      image.onload = () => {
        if (!sampleMode && !exportState) drawScene(form.querySelector("#am-sample-canvas"), 0);
      };
      image.src = `images/reference-${n}.webp`;
      return image;
    });
    return loadSceneImages.cache;
  }
  function drawScene(canvas, elapsed) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const width = canvas.width, height = canvas.height;
    const scene = Math.min(2, Math.floor(Math.max(0, elapsed) / 13.34));
    const images = loadSceneImages();
    const image = images[scene];
    ctx.fillStyle = "#263c32";
    ctx.fillRect(0, 0, width, height);
    if (image?.complete && image.naturalWidth) {
      const scale = Math.max(width / image.width, height / image.height);
      const sw = width / scale, sh = height / scale;
      const sx = (image.width - sw) / 2, sy = (image.height - sh) / 2;
      ctx.drawImage(image, sx, sy, sw, sh, 0, 0, width, height);
    } else {
      ctx.fillStyle = ["#6f8b73", "#56745e", "#405b49"][scene];
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = "#c7d6c2";
      ctx.lineWidth = 4;
      for (let x = -height; x < width; x += 58) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + height, height); ctx.stroke();
      }
    }
    const fadeIn = Math.min(1, Math.max(0, elapsed / 0.7));
    const fadeOut = elapsed > 38.8 ? Math.max(0, (40 - elapsed) / 1.2) : 1;
    ctx.fillStyle = `rgba(28,47,35,${0.62 * fadeIn * fadeOut})`;
    ctx.fillRect(0, height * .59, width, height * .41);
    ctx.fillStyle = "#f8fcf5";
    ctx.font = "700 24px 'DM Sans', sans-serif";
    ctx.fillText("SZAKMESTER.HU · MINTA", 42, height - 112);
    ctx.font = "700 38px 'Fraunces', Georgia, serif";
    ctx.fillText(["Minta Víz- és Fűtésszerelés", "Gondos munka, tiszta megoldás", "Budapest · kitalált vállalkozás"][scene], 42, height - 62);
    ctx.font = "600 20px 'DM Sans', sans-serif";
    ctx.fillStyle = "#e1edda";
    ctx.fillText("+36 00 000 0000  ·  Vízvezeték és fűtés", 42, height - 24);
    ctx.fillStyle = "#f1f8ed";
    ctx.fillRect(width - 62, 28, 28, 4);
    ctx.fillStyle = "#a7bba7";
    ctx.fillRect(width - 62, 39, 28, 4);
    ctx.fillRect(width - 62, 50, 28, 4);
  }
  function animate(canvas, startTime, onComplete) {
    cancelAnimationFrame(sampleFrame);
    const frame = (now) => {
      const elapsed = Math.min(40, (now - startTime) / 1000);
      drawScene(canvas, elapsed);
      if (elapsed >= 40) { sampleFrame = 0; onComplete?.(); }
      else sampleFrame = requestAnimationFrame(frame);
    };
    sampleFrame = requestAnimationFrame(frame);
  }
  function status(text, id = "#am-music-status") {
    const node = form.querySelector(id);
    if (node) node.textContent = text;
  }
  async function playSample() {
    const track = selectedTrack(), audio = form.querySelector("#am-audio");
    const canvas = form.querySelector("#am-sample-canvas");
    if (!track || !audio || !canvas) return;
    if (sampleMode && !audio.paused) { audio.pause(); return; }
    if (sampleMode && audio.paused) {
      try { await audio.play(); } catch { status("A mintavideó folytatása nem sikerült.", "#am-sample-status"); }
      return;
    }
    stopAudio();
    sampleMode = true;
    setAudioSource(audio, track);
    audio.currentTime = 0;
    try {
      await audio.play();
      activeAudio = audio;
      status(`Lejátszás: ${track.title} · a képek és a zene együtt futnak.`, "#am-sample-status");
    } catch {
      sampleMode = false;
      const sampleButton = form.querySelector('[data-action="am-sample-play"]');
      if (sampleButton) sampleButton.textContent = "Mintavideó lejátszása · 40 mp";
      status("A lejátszás nem indult el. Próbálja a natív hangvezérlőt, vagy ellenőrizze a mintafájl elérhetőségét.", "#am-sample-status");
    }
  }
  function stopExportPlayback() {
    if (!exportState) return;
    clearInterval(exportState.interval);
    clearTimeout(exportState.timeout);
    exportState.audio.pause();
    exportState.audio.currentTime = 0;
    exportState.audio.removeAttribute("src");
    exportState.audio.load();
    if (exportState.stream) exportState.stream.getTracks().forEach((track) => track.stop());
    if (exportState.context) exportState.context.close().catch(() => {});
    if (exportState.recorder && exportState.recorder.state !== "inactive") {
      exportState.cancelled = true;
      exportState.recorder.stop();
    }
    exportState = null;
    setMediaBusy(false);
    const progress = form.querySelector("#am-export-progress");
    if (progress) { progress.hidden = true; progress.value = 0; }
    form.querySelector('[data-action="am-record"]')?.removeAttribute("hidden");
    form.querySelector('[data-action="am-cancel"]')?.setAttribute("hidden", "");
  }
  function setMediaBusy(busy) {
    form.querySelectorAll('[data-action="am-listen"],[data-action="am-select"],[data-action="am-sample-play"]').forEach((button) => {
      button.disabled = busy;
    });
    const audio = form.querySelector("#am-audio");
    if (audio) audio.controls = !busy;
    const search = form.querySelector("#am-search");
    const genre = form.querySelector("#am-genre");
    if (search) search.disabled = busy;
    if (genre) genre.disabled = busy;
  }
  function renderResult() {
    const result = form.querySelector("#am-result");
    if (!result || !resultBlob || !resultUrl) return;
    result.hidden = false;
    result.innerHTML = `<strong>Elkészült a helyi, kitalált mintavideó.</strong><p>${Math.round(resultBlob.size / 1024)} kB · ${esc(resultTrackTitle)} · csak ebben a böngészőlapban érhető el.</p>
      <video controls playsinline src="${resultUrl}" aria-label="Az elkészült mintavideó lejátszása"></video>
      <a href="${resultUrl}" download="${resultFileName}">Videó letöltése</a>
      <button type="button" class="sm-btn sm-btn--quiet" data-action="am-share">Megosztás, ha a böngésző támogatja</button>`;
    status("Valódi videófájl készült a böngészőben. A szerverre nem töltődött fel.", "#am-export-status");
  }
  async function recordSample() {
    const canvas = form.querySelector("#am-record-canvas"), track = selectedTrack();
    const statusEl = form.querySelector("#am-export-status");
    const progress = form.querySelector("#am-export-progress");
    if (!canvas || !track || !statusEl) return;
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      statusEl.textContent = "Ez a böngésző nem támogatja a helyi videórögzítést. Próbálja a mintavideót lejátszani; fájl nem készült.";
      return;
    }
    const mime = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"].find((type) => MediaRecorder.isTypeSupported(type));
    if (!mime) { statusEl.textContent = "A böngésző nem kínál támogatott videóformátumot. Nem készült üres fájl."; return; }
    const stream = canvas.captureStream(30);
    const audio = new Audio(track.file);
    audio.preload = "auto";
    let context = null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) throw new Error("audio");
      context = new AudioCtx();
      const source = context.createMediaElementSource(audio);
      const destination = context.createMediaStreamDestination();
      source.connect(destination);
      source.connect(context.destination);
      destination.stream.getAudioTracks().forEach((item) => stream.addTrack(item));
      await context.resume();
      drawScene(canvas, 0);
      const recorder = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];
      exportState = { stream, audio, context, recorder, chunks, cancelled: false, started: performance.now(), interval: null, timeout: null };
      recorder.ondataavailable = (event) => { if (event.data?.size) chunks.push(event.data); };
      recorder.onerror = () => {
        statusEl.textContent = "A böngésző rögzítési hibát jelzett. Próbálja újra; fájl nem készült.";
        stopExportPlayback();
      };
      recorder.onstop = () => {
        const state = exportState;
        if (!state || state.cancelled) return;
        const blob = new Blob(chunks, { type: recorder.mimeType || mime });
        stopExportPlayback();
        if (!blob.size) { statusEl.textContent = "A böngésző nem adott vissza videóadatot. Fájl nem készült."; return; }
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        resultUrl = URL.createObjectURL(blob);
        const ext = (recorder.mimeType || mime).includes("mp4") ? "mp4" : "webm";
        resultBlob = blob;
        resultFileName = `szakmester-mintavideo.${ext}`;
        resultTrackTitle = track.title;
        renderResult();
      };
      recorder.start(250);
      setMediaBusy(true);
      await audio.play();
      const start = performance.now();
      animate(canvas, start);
      form.querySelector('[data-action="am-record"]')?.setAttribute("hidden", "");
      form.querySelector('[data-action="am-cancel"]')?.removeAttribute("hidden");
      progress.hidden = false;
      progress.value = 0;
      statusEl.textContent = `Rögzítés folyamatban · ${track.title} · 40 másodperc. Ne zárja be ezt a lapot.`;
      exportState.started = start;
      exportState.interval = setInterval(() => {
        if (!exportState) return;
        const elapsed = Math.min(40, (performance.now() - exportState.started) / 1000);
        progress.value = elapsed;
        statusEl.textContent = `Rögzítés folyamatban · ${Math.floor(elapsed)} / 40 másodperc.`;
      }, 200);
      exportState.timeout = setTimeout(() => {
        if (exportState && recorder.state !== "inactive") recorder.stop();
      }, durationMs);
    } catch {
      if (context) context.close().catch(() => {});
      stream.getTracks().forEach((item) => item.stop());
      audio.pause();
      setMediaBusy(false);
      statusEl.textContent = "A hang- vagy videórögzítés nem indítható el ebben a böngészőben. Fájl nem készült.";
      stopExportPlayback();
    }
  }

  form.addEventListener("input", (event) => {
    if (event.target.id === "am-search") {
      searchText = event.target.value;
      const list = form.querySelector("#am-track-list");
      if (list) list.innerHTML = trackListMarkup();
    }
  });
  form.addEventListener("change", (event) => {
    if (event.target.id === "am-genre") {
      filterStyle = event.target.value;
      const list = form.querySelector("#am-track-list");
      if (list) list.innerHTML = trackListMarkup();
    }
  });
  form.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action^='am-']");
    if (!button || !form.contains(button)) return;
    const action = button.dataset.action;
    if (action === "am-select") {
      selectedId = button.dataset.track;
      setTrackStyle();
      form.render();
    } else if (action === "am-listen") {
      const track = trackById(button.dataset.track), audio = form.querySelector("#am-audio");
      if (!track || !audio) return;
      if (activeAudio === audio && !audio.paused && audio.dataset.trackId === track.id) {
        sampleMode = false;
        audio.pause(); audio.currentTime = 0; activeAudio = null; playingId = "";
        cancelAnimationFrame(sampleFrame);
        status("Lejátszás megállítva.");
        updatePlayButtons();
        return;
      }
      stopAudio();
      sampleMode = false;
      cancelAnimationFrame(sampleFrame);
      setAudioSource(audio, track);
      try { await audio.play(); activeAudio = audio; playingId = track.id; status(`Most szól: ${track.title}.`); updatePlayButtons(); }
      catch { status("A minta nem indult el. Ellenőrizze a fájl elérhetőségét."); }
    } else if (action === "am-sample-play") {
      await playSample();
    } else if (action === "am-record") {
      stopAudio();
      sampleMode = false;
      cancelAnimationFrame(sampleFrame);
      await recordSample();
    } else if (action === "am-cancel") {
      if (exportState) {
        exportState.cancelled = true;
        const recorder = exportState.recorder;
        stopExportPlayback();
        if (recorder.state !== "inactive") recorder.stop();
        const statusEl = form.querySelector("#am-export-status");
        if (statusEl) statusEl.textContent = "Rögzítés megszakítva. Nem készült videófájl.";
      }
    } else if (action === "am-share") {
      const resultVideo = form.querySelector("#am-result video");
      try {
        if (!navigator.share || !navigator.canShare || !resultBlob) throw new Error("share");
        const file = new File([resultBlob], resultFileName, { type: resultBlob.type || "video/webm" });
        if (!navigator.canShare({ files: [file] })) throw new Error("share");
        await navigator.share({ files: [file], title: "Szakmester.hu mintavideó" });
      } catch {
        if (resultVideo) status("A megosztás nem érhető el; használja a letöltési hivatkozást.", "#am-export-status");
      }
    }
  });

  if (location.hash === "#hirdetes" || location.hash === "#zene" || location.hash === "#videominta") {
    form.state.step = 3;
    form.state.error = "";
  }
  setTrackStyle();
  form.render();
  window.addEventListener("hashchange", () => {
    const hash = location.hash;
    if (["#hirdetes", "#zene", "#videominta"].includes(hash)) {
      if (form.state.step !== 3) { form.state.step = 3; form.render(); }
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start", behavior: "instant" }));
    } else if (hash === "#letoltes" || hash === "#nyomtatas") {
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start", behavior: "instant" }));
    }
  });
  window.addEventListener("beforeunload", () => {
    stopAudio();
    if (exportState) stopExportPlayback();
    cancelAnimationFrame(sampleFrame);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultBlob = null;
  }, { once: true });
})();
