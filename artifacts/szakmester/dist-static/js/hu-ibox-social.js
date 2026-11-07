import { createAmbientSounds } from "./hu-ibox-sounds.js?v=hu-helper-native-hu-quiet-20261104";
import { currentGreeting } from "./hu-ibox-greeting.js?v=hu-helper-native-hu-quiet-20261104";
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const jokes = [
  "– Mit mond az egyik fal a másiknak?\n– Találkozunk a sarkon!",
  "– Miért vitt a festő létrát a boltba?\n– Mert magasak voltak az árak!",
  "– Tegnap vettem egy könyvet a ragasztóról.\n– És milyen?\n– Nem tudtam letenni!",
  "– Miért ment a számítógép orvoshoz?\n– Mert vírust kapott!",
  "– Mit mondott a villanyszerelő a munka végén?\n– Na, ez már világos!",
  "– Miért vitt a kőműves vonalzót az ágyba?\n– Meg akarta mérni, mennyit aludt!",
  "– Miért ment a létra iskolába?\n– Hogy magasabb szintre lépjen!",
  "– Miért nem siet az óra?\n– Mert van ideje!",
  "– Melyik állat ért a legjobban az építkezéshez?\n– A vakond: mindig földmunkát végez!",
  "– Miért nem unatkozik a naptár?\n– Mert mindig van valami a napjain!"
];
const sources = [
  ["Adatbázis: Meteorológiai Adattár, HungaroMet Nonprofit Zrt.", "https://odp.met.hu/"],
  ["Településadat: GeoNames · CC BY 4.0", "https://www.geonames.org/"],
  ["Magyar névnaptár: Névnapok.eu", "https://nevnapok.eu/"]
];
export function extractTown(text) {
  let value = text.trim().replace(/[.!]+$/, "");
  value = value.replace(/^(?:az időjárás|időjárás|én|en|város|varos)\s*[:\-]?\s+/iu, "");
  value = value.replace(/\s+(?:városából|városból|varosbol|jöttem|jottem|érkeztem|erkeztem|lakom|vagyok)$/iu, "");
  value = value.replace(/(?:ból|ből|ról|ről|bol|rol)$/iu, "");
  // Only a place-like string is sent to our own, local city catalogue.
  if (!/^[\p{L}][\p{L}\s.'’\-]{1,79}$/u.test(value) || value.split(/\s+/).length > 4) return null;
  const n = norm(value);
  if (/\b(?:hogyan|milyen|mennyi|miert|kerdes|szia|hello|koszonom|segitseg|tudsz|tudnak|kerem|nem|igen|jelszo|nevem|utca|email)\b/.test(n) ||
      /regisztr|bejelentkez|fiokom|munkaborze|gepberles|szakember|webshop|vicc|idojaras|nevnap|munkat keres|allast keres/.test(n)) return null;
  return value;
}
function nameDayText(day) {
  if (!day || day.available === false || (!day.leapDay && !day.names?.length)) return "A magyar névnaptár most nem érhető el; nem találgatunk.";
  if (day.leapDay) return "Ma szökőnap van: a névnapok is ugranak egyet!";
  return "Ma " + day.names.join(", ") + " névnap van.";
}
export function weatherSentence(data) {
  const nameday = nameDayText(data.nameday);
  if (data.status !== "ok") return data.city + ": friss, közeli mérési adat most nem érhető el. " + nameday;
  if (data.weather.kind === "observation") {
    const w = data.weather;
    const time = new Date(w.time).toLocaleString("hu-HU", { timeZone: "Europe/Budapest", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
    const temperature = Number(w.temperature).toLocaleString("hu-HU", { maximumFractionDigits: 1 });
    return data.city + ": a közeli " + w.station + " mérőállomáson " + temperature + " °C-ot mértek (" + time +
      ", a település megadott középpontjától kb. " + w.distanceKm.toLocaleString("hu-HU") +
      " km). Ez állomási mérés, nem utcára pontos előrejelzés. " + nameday;
  }
  const w = data.weather, code = w.code, t = Math.round(w.temperature);
  let condition = "az ég állapotáról nincs biztos adat", advice = "A hőfokot tudjuk, az eget most nem találgatjuk.";
  if (/thunder/.test(code)) { condition = "zivataros"; advice = "A kerti munkával most inkább várjunk."; }
  else if (/sleet/.test(code)) { condition = "havas eső"; advice = "Az esernyőnek ma is akad munkája."; }
  else if (/snow/.test(code)) { condition = "havazás"; advice = "A sapka ma nem csak dísz!"; }
  else if (/rain/.test(code)) { condition = /showers/.test(code) ? "záporos" : "esős"; advice = "Az esernyőt ne csak a fogason csodálja!"; }
  else if (/fog/.test(code)) { condition = "ködös"; advice = "A kilátás ma szabadságot vett ki."; }
  else if (/clearsky|fair/.test(code)) {
    condition = /_night$/.test(code) ? "derült" : "napos";
    advice = t >= 24 ? "A kabátnak most inkább a fogason van dolga!" : t <= 12 ? "A kabát azért még ne menjen szabadságra!" : "A jókedvet se hagyja otthon!";
  } else if (/partlycloudy/.test(code)) { condition = "változóan felhős"; advice = "Az ég is készíti a maga munkatervét."; }
  else if (/cloudy/.test(code)) { condition = "borult"; advice = "A nap ma a felhők mögül dolgozik."; }
  if (w.wind >= 12) advice = "Erős a szél: most a kinti munkával is érdemes óvatosnak lenni.";
  return data.city + ": most kb. " + t + " °C, " + condition + ". " + nameday + " " + advice;
}
export function createSocialHelper({ base, soundButton, soundPreviewButton, isOpen, getCharacterStyle = () => "modern", onSound }) {
  const ambient = createAmbientSounds({ button: soundButton, previewButton: soundPreviewButton, base, style: getCharacterStyle(), onSound });
  ambient.setOpen(isOpen());
  let town = null, selection = null, awaitingTown = true, jokeBag = [], lastJoke = -1, lastWasJoke = false;
  function country(code) {
    try { return new Intl.DisplayNames(["hu"], { type: "region" }).of(code); } catch { return code; }
  }
  async function request(params) {
    const url = new URL("php/ibox-weather.php", base);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(18000) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Az időjárás most nem érhető el.");
    return data;
  }
  async function weather(city, choice, passNotFound = false) {
    try {
      const data = await request({ city, ...(choice === undefined ? {} : { choice }) });
      if (data.status === "choose") {
        selection = { city, count: data.choices.length };
        return { text: "Több ilyen nevű települést találtunk. Melyikre gondolt? Írja a számát:\n" +
          data.choices.map((c, i) => (i + 1) + ". " + c.name + " (" + country(c.country) + ")").join("\n"), sources: [sources[1]] };
      }
      if (data.status === "not_found") return passNotFound ? null : { text: "Ezt a települést nem találom biztosan. Írja le újra a teljes városnevet, toldalék nélkül. " + nameDayText(data.nameday), uncertain: true };
      town = { city, choice };
      selection = null; awaitingTown = false;
      const weatherSource = data.country === "HU" ? sources[0] :
        ["Külföldi település előrejelzése: MET Norway · CC BY 4.0", "https://api.met.no/doc/License"];
      return { text: weatherSentence(data), sources: [weatherSource, sources[1], sources[2]], uncertain: data.status !== "ok" };
    } catch (error) {
      return { text: "Most nem tudom biztosan lekérni az időt vagy a névnapot. Próbálja újra kicsit később.", uncertain: true };
    }
  }
  return {
    setOpen: value => ambient.setOpen(value),
    openWithSound: context => ambient.openWithSound(context),
    currentGreeting,
    setStyle: value => ambient.setStyle(value),
    async respond(text, { known = false } = {}) {
      const n = norm(text);
      if (/\bvicc(?:et|ek|eket|el|es(?:et)?)?\b/.test(n) || (lastWasJoke && /meg egyet|meg egy|masikat|johet meg/.test(n))) {
        if (!jokeBag.length) {
          jokeBag = jokes.map((_, i) => i).sort(() => Math.random() - .5);
          if (jokeBag.at(-1) === lastJoke) [jokeBag[0], jokeBag[jokeBag.length - 1]] = [jokeBag.at(-1), jokeBag[0]];
        }
        lastJoke = jokeBag.pop();
        lastWasJoke = true;
        return { text: "No, egy szalonképeset!\n" + jokes[lastJoke] };
      }
      lastWasJoke = false;
      if (/\b(?:szia|hello|szervusz|udvoz|koszont|jo napot|jo reggelt|jo estet)\b/.test(n))
        return { text: currentGreeting().text + " Ön melyik városból érkezett? Ha szeretné, megírhatja a település nevét: megnézzük a friss időjárási adatot és a magyar névnapot is." };
      if (/\b(?:nevnap|nevnapja|nevnapot)\b/.test(n) && !/idojaras|fok/.test(n)) {
        try { const data = await request({ action: "nameday" }); return { text: nameDayText(data.nameday), sources: [sources[2]] }; }
        catch { return { text: "A névnaptár most nem érhető el; találgatni nem szeretnénk.", uncertain: true }; }
      }
      if (selection && /^[1-3]$/.test(text.trim()) && Number(text.trim()) <= selection.count)
        return weather(selection.city, String(Number(text.trim()) - 1));
      if (/idojaras|hany fok|milyen ido|esik az eso|sut a nap/.test(n)) {
        const specific = extractTown(text.replace(/(?:milyen\s+)?(?:az\s+)?időjárás(?:a|t)?/giu, "").trim());
        if (specific) return weather(specific);
        if (town) return weather(town.city, town.choice);
        awaitingTown = true;
        return { text: "Melyik település időjárását nézzük? Csak a város nevét írja meg, például: Budapest. A város megadása önkéntes." };
      }
      const candidate = extractTown(text);
      if (candidate && (awaitingTown || text.trim().split(/\s+/).length <= 2 || /(?:ból|ből|ról|ről)\b/iu.test(text))) return weather(candidate, undefined, known || !awaitingTown);
      return null;
    }
  };
}
