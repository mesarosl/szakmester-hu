import publicSource from "./public.js?raw";
import detailSource from "./ad-detail.js?raw";

export const sample = {
  id: "canvas-demo-not-a-member",
  kind: "master",
  name: "Minta Víz- és Fűtésszerelés",
  imageType: "logo",
  category: "Víz-, gáz- és fűtésszerelő",
  categories: ["Víz-, gáz- és fűtésszerelő", "Épületgépészet"],
  subcategories: ["Csaptelep javítása", "Fűtési rendszer karbantartása"],
  city: "Budapest",
  county: "Budapest",
  zip: "1111",
  publicationCountry: "Magyarország",
  domain: "szakmester.hu",
  registrationNumber: "MINTA – nem valódi hirdetésazonosító",
  foundedYear: "2012",
  description: "Vízvezetékek, csaptelepek és fűtési rendszerek javítása, karbantartása. Lakások és családi házak kisebb szerelési munkáinak vállalása, előzetes egyeztetés alapján.\n\nEz kitalált vállalkozás, kizárólag a megjelenés átbeszéléséhez.",
  email: "mester@example.invalid",
  website: "https://example.invalid",
  phone: "+36 00 000 0000",
  openingHours: Array.from({ length: 7 }, (_, day) => ({ day, closed: day > 4, from: day < 5 ? "08:00" : "", to: day < 5 ? "17:00" : "" })),
  gallery: [
    { url: "/__mockup/images/hu-master-preview-work.webp", alt: "Szemléltető szerelési jelenet", isDemo: true },
  ],
  platform: { name: "szakmester.hu", countryName: "Magyarország" },
  sos: { enabled: true, phone: "+36 00 000 0000", email: "sos@example.invalid" },
  socials: { facebook: "https://example.invalid/facebook", instagram: "https://example.invalid/instagram" },
  google: { consent: false },
  inquiryAvailable: true,
};

type Runtime = {
  HuAdDetail?: { mount: (dialog: HTMLDialogElement, record: typeof sample, options: Record<string, unknown>) => () => void };
};

export function mountDetail(dialog: HTMLDialogElement) {
  // Execute the copied real renderer, not a hand-built approximation.
  new Function(detailSource)();
  const cleanup = (window as unknown as Runtime).HuAdDetail?.mount(dialog, sample, {
    preview: true,
    close: () => {
      dialog.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    share: () => { window.alert("Mintaelőnézet: ez nem valódi megosztható hirdetés."); },
  });
  // Capture before the renderer's handlers: never send mail or open demo contacts.
  const stopSubmit = (event: Event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const status = dialog.querySelector(".hu-ad-detail__status");
    if (status) status.textContent = "Mintaelőnézet – az üzenetet nem küldtük el.";
  };
  const stopLink = (event: Event) => {
    if ((event.target as Element).closest("a")) event.preventDefault();
  };
  dialog.addEventListener("submit", stopSubmit, true);
  dialog.addEventListener("click", stopLink, true);
  return () => {
    cleanup?.();
    dialog.removeEventListener("submit", stopSubmit, true);
    dialog.removeEventListener("click", stopLink, true);
  };
}

export function mountCard(container: HTMLDivElement, open: () => void) {
  const start = publicSource.indexOf("  function makeCard(record)");
  const end = publicSource.indexOf("  function renderCards", start);
  if (start < 0 || end < 0) throw new Error("A forrás hirdetéskártyája nem található.");
  const text = (tag: string, value: unknown, className: string) => {
    const node = document.createElement(tag);
    if (value != null) node.textContent = String(value);
    if (className) node.className = className;
    return node;
  };
  const safeUrl = (value: string) => {
    if (!value) return "";
    try {
      const url = new URL(value, document.baseURI);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  };
  const card = new Function("text", "safeUrl", "window",
    publicSource.slice(start, end) + "\nreturn makeCard;")(
      text, safeUrl, { HuPublicRepair: { openMaster: open } },
    )(sample);
  container.replaceChildren(card);
}
