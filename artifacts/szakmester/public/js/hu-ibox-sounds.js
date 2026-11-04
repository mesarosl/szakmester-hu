import { currentGreeting, greetingFiles } from "./hu-ibox-greeting.js?v=hu-helper-gentle-greeting-20261104";
/* Sound starts only from a visitor click, including opening the chat. No microphone or audio upload. */
export const intervals = [60000, 120000, 300000];
export const soundSets = {
  modern: [
    ["mai-furo", "Fúró"], ["mai-utvefuro", "Ütvefúró"], ["mai-betonkevero", "Betonkeverő"],
    ["mai-porszivozas", "Porszívózás"], ["mai-kerekcsere", "Kerékcsere"],
    ["mai-mosogep-csikorgas", "Mosógép csikorgása"], ["mai-ajtonyitas", "Ajtónyitás"],
    ["mai-rollo-lehuzas", "Rolló lehúzása"], ["mai-rollo-felhuzas", "Rolló felhúzása"],
    ["mai-suttogas", "Suttogás"], ["mai-nevetes", "Nevetés"], ["mai-kacaj", "Kacaj"],
    ["mai-futty", "Fütty"], ["mai-autofekezes", "Autófékezés"], ["mai-lift", "Lift"],
    ["mai-hallo", "Halló!"], ["mai-hello", "Helló!"], ["mai-szervusz", "Szervusz!"],
    ["mai-dallam", "Rövid dallam"]
  ],
  folk: [
    ["regi-soprogetes", "Söprögetés"], ["regi-ajtocsikorgas", "Régi ajtó csikorgása"],
    ["regi-kutyaugatas", "Kutyaugatás"], ["regi-macskanyavogas", "Macskanyávogás"],
    ["regi-szekreccsenes", "Szék reccsenése"], ["regi-uvegkopogas", "Halk üvegkopogás"],
    ["regi-madarfutty", "Kerti madárfütty"]
  ]
};
export function createAmbientSounds({ button, previewButton, base, style: initialStyle = "modern", onSound = () => {}, env = window, doc = document }) {
  let context, gain, enabled = false, open = false, loading = false, errorMessage = "";
  let manuallyMuted = false;
  let style = initialStyle === "folk" ? "folk" : "modern", loadId = 0;
  const decoded = new Map(), pending = new Map(), greetings = new Map();
  let timer = null, due = 0, remaining = 60000, bag = [], last = -1;
  let openedAt = 0, firstPending = true;
  const playing = new Set();
  function label() {
    button.textContent = loading ? "Hangok betöltése…" : enabled ? "Hang kikapcsolása" : errorMessage ? "Hang újrapróbálása" : "Hang bekapcsolása";
    button.setAttribute("aria-pressed", String(enabled));
    button.title = errorMessage || "Megnyitáskor egy legfeljebb 3 másodperces hang, utána 1 perc múlva, majd 1, 2 vagy 5 percenként. A kézi kikapcsolást újranyitáskor is megőrizzük.";
    button.disabled = loading;
    if (previewButton) {
      previewButton.disabled = loading;
      previewButton.title = errorMessage || (style === "folk" ? "Illés és Anna korabeli hangjaiból egy rövid minta" : "Max és Lea mai hangjaiból egy rövid minta");
    }
  }
  function pause() {
    if (timer !== null) {
      remaining = Math.max(0, due - Date.now());
      env.clearTimeout(timer);
      timer = null;
    }
    for (const source of playing) { try { source.stop(); } catch { /* Already ended. */ } }
    playing.clear();
  }
  function schedule() {
    if (!enabled || loading || !open || doc.hidden || !decoded.has(style) || context.state !== "running" || timer !== null) return;
    due = Date.now() + remaining;
    timer = env.setTimeout(tick, remaining);
  }
  function playOne(welcome = false) {
    if (!enabled || !open || doc.hidden || context.state !== "running") return false;
    const buffers = decoded.get(style);
    if (!welcome && !buffers) return false;
    const greeting = welcome ? currentGreeting() : null;
    if (welcome && !greetings.has(greeting.key)) return false;
    if (!welcome && !bag.length) {
      bag = Array.from({ length: buffers.length }, (_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag.length > 1 && bag.at(-1) === last) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    if (!welcome) last = bag.pop();
    firstPending = false;
    const source = context.createBufferSource();
    source.buffer = welcome ? greetings.get(greeting.key) : buffers[last];
    gain.gain.value = welcome ? .45 : .24;
    source.connect(gain);
    playing.add(source);
    source.onended = () => playing.delete(source);
    source.start(0, 0, 3);
    try { onSound({ style, label: welcome ? greeting.text : soundSets[style][last][1], durationMs: 3000, isGreeting: welcome }); } catch { /* Decorative UI must not stop sound scheduling. */ }
    return true;
  }
  function tick() {
    timer = null;
    if (!playOne()) return;
    remaining = intervals[Math.floor(Math.random() * intervals.length)];
    schedule();
  }
  function ensureBuffers(which) {
    if (decoded.has(which)) return Promise.resolve(decoded.get(which));
    if (pending.has(which)) return pending.get(which);
    const promise = Promise.all(soundSets[which].map(async ([slug]) => {
      const response = await env.fetch(new URL("media/ibox/szakmester-magyarorszag-" + slug + ".mp3?v=hu-helper-sound-scenes-20261103", base));
      if (!response.ok) throw new Error("sound");
      return context.decodeAudioData(await response.arrayBuffer());
    })).then(buffers => { decoded.set(which, buffers); return buffers; })
      .finally(() => pending.delete(which));
    pending.set(which, promise);
    return promise;
  }
  async function ensureGreetings() {
    await Promise.all(greetingFiles.map(async key => {
      if (greetings.has(key)) return;
      const response = await env.fetch(new URL("media/ibox/szakmester-magyarorszag-koszones-" + key + ".mp3?v=hu-helper-gentle-greeting-20261104", base));
      if (!response.ok) throw new Error("greeting");
      greetings.set(key, await context.decodeAudioData(await response.arrayBuffer()));
    }));
  }
  async function activate(unlockedContext) {
    const AudioContext = env.AudioContext || env.webkitAudioContext;
    if (!AudioContext) throw new Error("unsupported");
    if (context && unlockedContext && unlockedContext !== context) unlockedContext.close();
    if (!context) {
      context = unlockedContext || new AudioContext();
      gain = context.createGain();
      gain.gain.value = .24;
      gain.connect(context.destination);
      context.addEventListener("statechange", () => {
        if (enabled && context.state !== "running") { enabled = false; pause(); label(); }
      });
    }
    // Called directly by the click handler, before fetching/decoding any files.
    await context.resume();
    if (context.state !== "running") throw new Error("gesture");
    await ensureGreetings();
    enabled = true;
    remaining = firstPending ? Math.max(0, 60000 - (Date.now() - openedAt)) : 60000;
    schedule();
  }
  button.type = "button";
  async function enableOrPreview(preview, unlockedContext, welcome = false) {
    if (loading) { unlockedContext?.close(); return; }
    if (enabled && !preview) { manuallyMuted = true; enabled = false; pause(); label(); return; }
    manuallyMuted = false;
    errorMessage = ""; loading = true; label();
    try {
      if (!enabled) await activate(unlockedContext);
      if (!welcome) await ensureBuffers(style);
      pause();
      if (!playOne(welcome)) throw new Error("sound unavailable");
      remaining = 60000;
    }
    catch {
      enabled = false; pause();
      errorMessage = "A hang most nem indítható. Újabb kattintással próbálhatja meg; hang nélkül is működik a segítő.";
    } finally { loading = false; label(); schedule(); }
    if (enabled && welcome) {
      // Load the later ambience after the gentle greeting, never instead of it.
      const requested = style;
      ensureBuffers(requested).then(() => schedule()).catch(() => {
        errorMessage = "A további háttérhangok most nem érhetők el; a segítő továbbra is használható.";
        label();
      });
    }
  }
  button.addEventListener("click", () => enableOrPreview(false, undefined, true));
  if (previewButton) {
    previewButton.type = "button";
    previewButton.addEventListener("click", () => enableOrPreview(true));
  }
  doc.addEventListener("visibilitychange", () => doc.hidden ? pause() : schedule());
  env.addEventListener("pagehide", pause);
  env.addEventListener("pageshow", () => { remaining = 60000; schedule(); });
  label();
  return {
    openWithSound(unlockedContext) {
      if (!open || manuallyMuted || loading) {
        unlockedContext?.close();
        return Promise.resolve();
      }
      return enableOrPreview(true, unlockedContext, true);
    },
    setOpen(value) {
      if (open === value) return;
      pause(); open = value; remaining = 60000; openedAt = Date.now(); firstPending = true; schedule();
    },
    setStyle(value) {
      const next = value === "folk" ? "folk" : "modern";
      if (next === style) return;
      pause(); style = next; bag = []; last = -1;
      remaining = 60000; openedAt = Date.now(); firstPending = true;
      if (!enabled) { label(); return; }
      const id = ++loadId;
      loading = true; label();
      ensureBuffers(style).then(() => {
        if (id === loadId) { loading = false; label(); schedule(); }
      }).catch(() => {
        if (id === loadId) {
          loading = false; enabled = false;
          errorMessage = "A választott páros hangjai most nem tölthetők be. Próbálja újra.";
          label();
        }
      });
    },
    // Exposed only to the host for clean removal, never a timer acceleration flag.
    destroy() { enabled = false; pause(); context?.close(); }
  };
}
