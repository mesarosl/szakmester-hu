/* Decorative sound only after explicit activation. No microphone or audio upload. */
export const intervals = [60000, 120000, 300000];
const files = ["halk-uvegkopogas.mp3", "tavoli-kutyaugatas.mp3", "halk-macskanyavogas.mp3", "kerti-madarfutty.mp3"];
export function createAmbientSounds({ button, base, env = window, doc = document }) {
  let context, gain, buffers, enabled = false, open = false, loading = false, errorMessage = "";
  let timer = null, due = 0, remaining = 60000, bag = [], last = -1;
  let openedAt = 0, firstPending = true;
  const playing = new Set();
  function label() {
    button.textContent = loading ? "Hangok betöltése…" : enabled ? "Hang kikapcsolása" : errorMessage ? "Hang újrapróbálása" : "Hang bekapcsolása";
    button.setAttribute("aria-pressed", String(enabled));
    button.title = errorMessage || "Halk háttérhang: 1 perc után, majd véletlenszerűen 1, 2 vagy 5 percenként. Csak nyitott, látható chatnél.";
    button.disabled = loading;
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
    if (!enabled || !open || doc.hidden || !buffers || context.state !== "running" || timer !== null) return;
    due = Date.now() + remaining;
    timer = env.setTimeout(tick, remaining);
  }
  function tick() {
    timer = null;
    if (!enabled || !open || doc.hidden || context.state !== "running") return;
    if (!bag.length) {
      bag = [0, 1, 2, 3].sort(() => Math.random() - .5);
      if (bag.at(-1) === last) [bag[0], bag[3]] = [bag[3], bag[0]];
    }
    last = bag.pop();
    firstPending = false;
    const source = context.createBufferSource();
    source.buffer = buffers[last];
    source.connect(gain);
    playing.add(source);
    source.onended = () => playing.delete(source);
    source.start();
    remaining = intervals[Math.floor(Math.random() * intervals.length)];
    schedule();
  }
  async function activate() {
    const AudioContext = env.AudioContext || env.webkitAudioContext;
    if (!AudioContext) throw new Error("unsupported");
    if (!context) {
      context = new AudioContext();
      gain = context.createGain();
      gain.gain.value = .16;
      gain.connect(context.destination);
      context.addEventListener("statechange", () => {
        if (enabled && context.state !== "running") { enabled = false; pause(); label(); }
      });
    }
    // Called directly by the click handler, before fetching/decoding any files.
    await context.resume();
    if (context.state !== "running") throw new Error("gesture");
    if (!buffers) buffers = await Promise.all(files.map(async file => {
      const response = await env.fetch(new URL("media/ibox/" + file + "?v=1", base));
      if (!response.ok) throw new Error("sound");
      return context.decodeAudioData(await response.arrayBuffer());
    }));
    enabled = true;
    remaining = firstPending ? Math.max(0, 60000 - (Date.now() - openedAt)) : 60000;
    schedule();
  }
  button.type = "button";
  button.addEventListener("click", async () => {
    if (loading) return;
    if (enabled) { enabled = false; pause(); label(); return; }
    errorMessage = ""; loading = true; label();
    try { await activate(); }
    catch {
      enabled = false; pause();
      errorMessage = "A hang most nem indítható. Újabb kattintással próbálhatja meg; hang nélkül is működik a segítő.";
    } finally { loading = false; label(); }
  });
  doc.addEventListener("visibilitychange", () => doc.hidden ? pause() : schedule());
  env.addEventListener("pagehide", pause);
  env.addEventListener("pageshow", () => { remaining = 60000; schedule(); });
  label();
  return {
    setOpen(value) {
      if (open === value) return;
      pause(); open = value; remaining = 60000; openedAt = Date.now(); firstPending = true; schedule();
    },
    // Exposed only to the host for clean removal, never a timer acceleration flag.
    destroy() { enabled = false; pause(); context?.close(); }
  };
}
