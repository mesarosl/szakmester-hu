(() => {
  "use strict";

  const profiles = [
    {
      name: "Kovács Bence", company: "Fényvonal Szerelés", category: "Villanyszerelő",
      categoryTitle: "Villanyszerelés", city: "Budapest", monogram: "KB",
      services: ["Hibakeresés és javítás", "Új szerelés, felújítás", "Világítás és kapcsolók cseréje"],
      phone: "+36 30 000 0001", email: "bence.minta@example.invalid",
      description: "Villanyszerelési munkák bemutató adatlapja. A leírás, a vállalkozás és az elérhetőségek kizárólag szemléltető MINTAADATOK; valós megrendelést vagy elvégzett munkát nem jelölnek.",
      colors: { primary: "#F1C40F", secondary: "#1A1A1A" }
    },
    {
      name: "Tóth Nóra", company: "Tiszta Vonal Műhely", category: "Festő-mázoló",
      categoryTitle: "Festés és mázolás", city: "Szeged", monogram: "TN",
      services: ["Falfelületek előkészítése", "Beltéri tisztasági festés", "Ajtók és ablakkeretek mázolása"],
      phone: "+36 30 000 0002", email: "nora.minta@example.invalid",
      description: "Festési és felület-előkészítési bemutató adatlap. A szöveg és a szolgáltatási felsorolás mintaanyag, nem valós vállalkozás vagy korábbi teljesítés leírása.",
      colors: { primary: "#3C8DAD", secondary: "#173149" }
    },
    {
      name: "Szabó Ferenc", company: "Dél-Dunántúli Szerelőműhely", category: "Víz-gáz-fűtésszerelő",
      categoryTitle: "Víz-, gáz- és fűtésszerelés", city: "Pécs", monogram: "SF",
      services: ["Csapok és szaniterek cseréje", "Fűtési rendszer karbantartása", "Vezetékek állapotfelmérése"],
      phone: "+36 30 000 0003", email: "ferenc.minta@example.invalid",
      description: "Víz-, gáz- és fűtésszerelési bemutató adatlap. Minden itt megjelenő cég-, kapcsolat- és szakmai információ kizárólag MINTAADAT.",
      colors: { primary: "#55A66E", secondary: "#173C2A" }
    }
  ];
  const layer = document.getElementById("modalLayer");
  const modal = document.getElementById("profileModal");
  const closeButton = document.getElementById("closeButton");
  const favoriteButton = document.getElementById("favoriteButton");
  const favoriteStatus = document.getElementById("favoriteStatus");
  const galleryPause = document.getElementById("galleryPause");
  const mainSlide = document.getElementById("mainSlide");
  const slideFallback = document.getElementById("slideFallback");
  const thumbnails = document.getElementById("thumbnails");
  const previewUrl = document.getElementById("previewUrl");
  const shareStatus = document.getElementById("shareStatus");
  const recommendationTrack = document.getElementById("recommendationTrack");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let activeIndex = 0;
  let activeColors = { ...profiles[0].colors };
  let slideIndex = 0;
  let slideTimer = null;
  let galleryPaused = reduceMotion.matches;
  let lastFocused = null;
  const galleryPaths = ["./images/work-1.webp", "./images/work-2.webp", "./images/work-3.webp"];

  function previewAddress() {
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("master", String(activeIndex + 1));
    url.hash = "";
    return url.href;
  }

  function updateShareLinks() {
    const url = previewAddress();
    previewUrl.value = url;
    const text = `${profiles[activeIndex].name} — szakember adatlap előnézet: ${url}`;
    document.getElementById("smsShare").href = `sms:?body=${encodeURIComponent(text)}`;
    document.getElementById("emailShare").href = `mailto:?subject=${encodeURIComponent("Szakmester.hu adatlap előnézet")}&body=${encodeURIComponent(text)}`;
  }

  function renderContacts(profile) {
    const grid = document.getElementById("contactGrid");
    grid.replaceChildren();
    const contactRows = [
      { label: profile.phone, hint: "MINTAADAT telefonszám", icon: '<path d="M6 3h4l2 5-3 2a15 15 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z"/>' },
      { label: profile.email, hint: "MINTAADAT e-mail-cím", icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>' },
      { label: profile.city, hint: "MINTAADAT működési terület", icon: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.4"/>' },
      { label: "www.mesterminta.example.invalid", hint: "MINTAADAT webcím — nem valódi weboldal", icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a19 19 0 0 1 0 18 19 19 0 0 1 0-18Z"/>' }
    ];
    contactRows.forEach((row, index) => {
      const item = document.createElement("div");
      item.className = "info-item";
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("fill", "none");
      icon.setAttribute("stroke", "currentColor");
      icon.setAttribute("stroke-width", "1.7");
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = row.icon;
      const copy = document.createElement("div");
      copy.className = "contact-copy";
      const text = document.createElement("span");
      text.textContent = row.label;
      const hint = document.createElement("small");
      hint.textContent = row.hint;
      if (index < 2) {
        const link = document.createElement("a");
        link.href = index === 0 ? `tel:${row.label.replaceAll(" ", "")}` : `mailto:${row.label}`;
        link.textContent = row.label;
        link.setAttribute("aria-label", `${row.label}, mintaadat`);
        link.addEventListener("click", event => {
          event.preventDefault();
          favoriteStatus.textContent = "Mintaelérhetőség: nem indítunk telefonhívást és nem küldünk e-mailt kitalált címzettnek.";
        });
        copy.append(link);
      } else copy.append(text);
      copy.append(hint);
      item.append(icon, copy);
      grid.append(item);
    });
  }

  function renderGallery() {
    thumbnails.replaceChildren();
    galleryPaths.forEach((path, index) => {
      const image = document.createElement("img");
      image.className = `thumb-img${index === slideIndex ? " active" : ""}`;
      image.src = path;
      image.alt = `Minta munkakép ${index + 1}`;
      image.loading = "lazy";
      image.addEventListener("error", () => { image.style.visibility = "hidden"; });
      image.addEventListener("click", () => setSlide(index));
      image.setAttribute("role", "button");
      image.tabIndex = 0;
      image.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setSlide(index);
        }
      });
      thumbnails.append(image);
    });
    showSlideImage();
  }

  function showSlideImage() {
    const path = galleryPaths[slideIndex];
    mainSlide.hidden = false;
    slideFallback.hidden = true;
    mainSlide.alt = `Minta munkakép ${slideIndex + 1}`;
    mainSlide.src = path;
    [...thumbnails.children].forEach((thumb, index) => {
      thumb.classList.toggle("active", index === slideIndex);
      if (index === slideIndex) thumb.setAttribute("aria-current", "true");
      else thumb.removeAttribute("aria-current");
    });
  }

  function setSlide(index) {
    slideIndex = (index + galleryPaths.length) % galleryPaths.length;
    showSlideImage();
  }

  mainSlide.addEventListener("error", () => {
    mainSlide.hidden = true;
    slideFallback.hidden = false;
  });
  mainSlide.addEventListener("load", () => {
    mainSlide.hidden = false;
    slideFallback.hidden = true;
  });

  function updateGalleryTimer() {
    if (slideTimer) window.clearInterval(slideTimer);
    slideTimer = null;
    if (!galleryPaused && !layer.hidden && !document.hidden && !reduceMotion.matches) {
      slideTimer = window.setInterval(() => setSlide(slideIndex + 1), 5000);
    }
    galleryPause.setAttribute("aria-pressed", String(galleryPaused));
    galleryPause.querySelector("span").textContent = galleryPaused ? "Folytatás" : "Szüneteltetés";
    galleryPause.querySelector("svg").innerHTML = galleryPaused
      ? '<path d="m8 5 11 7-11 7z"/>'
      : '<path d="M7 5h3v14H7zm7 0h3v14h-3z"/>';
  }

  function renderProfile(index, resetColors = true) {
    const nextIndex = ((index % profiles.length) + profiles.length) % profiles.length;
    if (activeIndex !== nextIndex) {
      document.getElementById("messageForm").reset();
      document.getElementById("formStatus").textContent = "";
    }
    activeIndex = nextIndex;
    const profile = profiles[activeIndex];
    if (resetColors) activeColors = { ...profile.colors };
    modal.style.setProperty("--master-primary", activeColors.primary);
    modal.style.setProperty("--master-secondary", activeColors.secondary);
    document.getElementById("masterName").firstChild.textContent = `${profile.name} `;
    document.getElementById("masterCategory").textContent = profile.category;
    document.getElementById("companyName").textContent = `${profile.company} — MINTAADAT`;
    document.getElementById("categoryName").textContent = profile.categoryTitle;
    const services = document.getElementById("categoryElectrical");
    services.replaceChildren();
    profile.services.forEach((text, position) => {
      if (position) services.append(document.createElement("br"));
      services.append(document.createTextNode(text));
    });
    document.getElementById("descriptionText").textContent = profile.description;
    ["socialInitialA", "socialInitialB", "socialInitialC", "socialInitialD"].forEach(id => {
      document.getElementById(id).textContent = profile.monogram;
    });
    document.querySelectorAll(".sample-card").forEach((card, cardIndex) => {
      const inputPrimary = card.querySelector('[data-color="primary"]');
      const inputSecondary = card.querySelector('[data-color="secondary"]');
      if (cardIndex === activeIndex) {
        inputPrimary.value = activeColors.primary;
        inputSecondary.value = activeColors.secondary;
        card.style.setProperty("--sample-primary", activeColors.primary);
        card.style.setProperty("--sample-secondary", activeColors.secondary);
      } else {
        inputPrimary.value = profiles[cardIndex].colors.primary;
        inputSecondary.value = profiles[cardIndex].colors.secondary;
        card.style.setProperty("--sample-primary", profiles[cardIndex].colors.primary);
        card.style.setProperty("--sample-secondary", profiles[cardIndex].colors.secondary);
      }
    });
    renderContacts(profile);
    updateShareLinks();
    const fav = sessionStorage.getItem(`szakmester-preview-favorite-${activeIndex}`) === "true";
    favoriteButton.classList.toggle("active", fav);
    favoriteButton.setAttribute("aria-pressed", String(fav));
    favoriteButton.setAttribute("aria-label", fav ? "Eltávolítás a kedvencekből" : "Hozzáadás a kedvencekhez");
    favoriteStatus.textContent = fav ? "Kedvenc állapot: bekapcsolva ezen a munkameneten (helyi bemutató)." : "A kedvenc állapot csak ezen a munkameneten érvényes.";
    slideIndex = 0;
    renderGallery();
  }

  function open(index = activeIndex) {
    lastFocused = document.activeElement;
    renderProfile(index, true);
    layer.hidden = false;
    document.body.style.overflow = "hidden";
    updateGalleryTimer();
    closeButton.focus({ preventScroll: true });
  }

  function close() {
    if (layer.hidden) return;
    layer.hidden = true;
    document.body.style.overflow = "";
    if (slideTimer) window.clearInterval(slideTimer);
    slideTimer = null;
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus({ preventScroll: true });
  }

  closeButton.addEventListener("click", close);
  // Live hosting can enhance/recreate tel/mail links. Capture at document level
  // so invented contacts can never start calls even after such an enhancement.
  document.addEventListener("click", event => {
    const anchor = event.target.closest?.("#contactGrid a");
    if (anchor && /^(tel:|mailto:)/i.test(anchor.getAttribute("href") || "")) {
      event.preventDefault();
      event.stopImmediatePropagation();
      favoriteStatus.textContent = "Mintaelérhetőség: nem indítunk telefonhívást és nem küldünk e-mailt kitalált címzettnek.";
    }
  }, true);
  layer.addEventListener("click", event => { if (event.target === layer) close(); });
  document.addEventListener("keydown", event => {
    if (layer.hidden) return;
    if (event.key === "Escape") { event.preventDefault(); close(); return; }
    if (event.key !== "Tab") return;
    const focusable = [...modal.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex="0"]')]
      .filter(element => !element.hidden && element.getAttribute("aria-hidden") !== "true");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  document.querySelectorAll(".sample-card").forEach(card => {
    const index = Number(card.dataset.card);
    card.querySelector(".open-profile").addEventListener("click", () => open(index));
    card.querySelectorAll("input[type=color]").forEach(input => {
      input.addEventListener("input", () => {
        const type = input.dataset.color;
        card.style.setProperty(type === "primary" ? "--sample-primary" : "--sample-secondary", input.value);
        if (index === activeIndex) {
          activeColors[type] = input.value;
          modal.style.setProperty(type === "primary" ? "--master-primary" : "--master-secondary", input.value);
        }
      });
      input.addEventListener("change", () => {
        if (!layer.hidden && index === activeIndex) renderProfile(index, false);
      });
    });
  });

  favoriteButton.addEventListener("click", () => {
    const key = `szakmester-preview-favorite-${activeIndex}`;
    const next = sessionStorage.getItem(key) !== "true";
    sessionStorage.setItem(key, String(next));
    favoriteButton.classList.toggle("active", next);
    favoriteButton.setAttribute("aria-pressed", String(next));
    favoriteButton.setAttribute("aria-label", next ? "Eltávolítás a kedvencekből" : "Hozzáadás a kedvencekhez");
    favoriteStatus.textContent = next
      ? "Kedvenc állapot bekapcsolva — csak ebben a böngésző-munkamenetben, szerverre nem mentjük."
      : "Kedvenc állapot kikapcsolva — csak ebben a böngésző-munkamenetben.";
  });

  galleryPause.addEventListener("click", () => {
    galleryPaused = !galleryPaused;
    updateGalleryTimer();
  });
  document.addEventListener("visibilitychange", updateGalleryTimer);
  reduceMotion.addEventListener?.("change", event => {
    if (event.matches) galleryPaused = true;
    updateGalleryTimer();
  });

  document.querySelectorAll(".accordion-header").forEach(button => {
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      document.getElementById(button.getAttribute("aria-controls")).hidden = expanded;
    });
  });

  document.getElementById("copyShare").addEventListener("click", async () => {
    const url = previewAddress();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        shareStatus.textContent = "Az előnézeti link a vágólapra került.";
      } else {
        previewUrl.focus();
        previewUrl.select();
        const copied = document.execCommand("copy");
        shareStatus.textContent = copied
          ? "Az előnézeti link a vágólapra került."
          : "A link másolása nem sikerült — az URL a mezőben kijelölhető.";
      }
    } catch {
      previewUrl.focus();
      previewUrl.select();
      shareStatus.textContent = "A vágólap nem érhető el — az URL a mezőben kijelölhető.";
    }
  });
  document.getElementById("smsShare").addEventListener("click", () => { shareStatus.textContent = "Az SMS alkalmazás csak az előnézeti URL-lel nyílik meg; címzett nincs előre kitöltve."; });
  document.getElementById("emailShare").addEventListener("click", () => { shareStatus.textContent = "Az e-mail alkalmazás csak az előnézeti URL-lel nyílik meg; címzett nincs előre kitöltve."; });
  document.getElementById("printShare").addEventListener("click", () => {
    document.body.classList.add("printing");
    window.print();
  });
  window.addEventListener("afterprint", () => document.body.classList.remove("printing"));

  document.getElementById("messageForm").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    document.getElementById("formStatus").textContent = "A bemutató űrlap ellenőrzése sikeres. Üzenet nem lett elküldve és semmilyen adat nem lett továbbítva.";
  });

  document.getElementById("carouselPrev").addEventListener("click", () => recommendationTrack.scrollBy({ left: -220, behavior: reduceMotion.matches ? "instant" : "smooth" }));
  document.getElementById("carouselNext").addEventListener("click", () => recommendationTrack.scrollBy({ left: 220, behavior: reduceMotion.matches ? "instant" : "smooth" }));

  const params = new URLSearchParams(window.location.search);
  const requestedMaster = Math.min(3, Math.max(1, Number.parseInt(params.get("master") || "1", 10) || 1)) - 1;
  renderProfile(requestedMaster, true);
  if (params.get("closed") === "1") layer.hidden = true;
  else {
    layer.hidden = false;
    document.body.style.overflow = "hidden";
    updateGalleryTimer();
  }

  window.SzakmesterPopupPreview = {
    open(index) { open(Number.isFinite(Number(index)) ? Number(index) : 0); },
    close,
    applyColors(colors) {
      if (!colors || typeof colors !== "object") return;
      for (const key of ["primaryColor", "secondaryColor"]) {
        const value = colors[key];
        if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) {
          const colorType = key === "primaryColor" ? "primary" : "secondary";
          activeColors[colorType] = value;
          modal.style.setProperty(colorType === "primary" ? "--master-primary" : "--master-secondary", value);
          const activeCard = document.querySelector(`.sample-card[data-card="${activeIndex}"]`);
          activeCard.querySelector(`[data-color="${colorType}"]`).value = value;
          activeCard.style.setProperty(colorType === "primary" ? "--sample-primary" : "--sample-secondary", value);
        }
      }
    }
  };
})();
