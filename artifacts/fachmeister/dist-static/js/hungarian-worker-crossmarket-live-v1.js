/* Read-only Hungarian worker cards for the legacy Fachmeister seeker route. */
(() => {
  "use strict";

  const endpoint = "https://szakmester.hu/php/public-workers.php";
  const rootSelector = "#root";
  const hostAttribute = "data-hu-worker-crossmarket-live";
  const styleId = "hu-worker-crossmarket-live-style";
  const allowedFields = new Set([
    "id", "displayName", "age", "originCountry", "county", "categorySlugs",
    "experienceCategorySlugs", "subcategories", "workTypes", "workerStatus",
    "workCountries", "workCounties", "bio", "careerChange", "iconId", "avatarUrl",
  ]);
  const allowedWorkTypes = new Set(["full", "part", "occasional", "side"]);
  const allowedStatuses = new Set(["other", "student", "retired"]);
  const workerPhotoPattern = /^https:\/\/www\.szakmester\.hu\/php\/worker-photo\.php\?id=([A-Za-z0-9_-]{32})$/;
  const marketLabels = {
    AT: { flag: "🇦🇹", name: "Österreich" },
    DE: { flag: "🇩🇪", name: "Deutschland" },
  };
  const workTypeLabels = {
    full: "Vollzeit",
    part: "Teilzeit",
    occasional: "Gelegenheitsarbeit",
    side: "Nebenjob",
  };
  const statusLabels = {
    other: "Arbeitssuchend",
    student: "Student/in",
    retired: "Im Ruhestand",
  };

  let host = null;
  let request = null;
  let pendingFrame = 0;
  let lastSelectionKey = "";

  function routePath() {
    const hashPath = location.hash.startsWith("#/")
      ? location.hash.slice(1).split("?")[0]
      : "";
    return (hashPath || location.pathname).replace(/\/+$/, "") || "/";
  }

  function isSeekerRoute() {
    return routePath().endsWith("/arbeitssuchende");
  }

  function nativeComponentExists() {
    return Boolean(document.querySelector(".hu-crossmarket, [data-hu-worker-crossmarket]"));
  }

  function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function isSafeText(value) {
    return !/[<>]/.test(value) &&
      !/(?:[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|https?:\/\/|www\.)/iu.test(value) &&
      !/(?<!\d)(?:\+?\d[\s()./-]*){8,15}(?!\d)/u.test(value) &&
      !/\b(?:straße|strasse|str\.|gasse|weg|platz|utca|út|tér|köz)\s+\d/iu.test(value);
  }

  function isSlug(value) {
    return typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,99}$/.test(value);
  }

  function projectWorker(value, market) {
    if (!isPlainObject(value) || Object.keys(value).some((key) => !allowedFields.has(key))) return null;
    if (
      !(typeof value.id === "string" || (typeof value.id === "number" && Number.isSafeInteger(value.id) && value.id > 0)) ||
      typeof value.displayName !== "string" || !value.displayName.trim() ||
      value.displayName.length > 100 || !isSafeText(value.displayName) ||
      !Number.isInteger(value.age) || value.age < 16 || value.age > 99 ||
      value.originCountry !== "HU" || value.county !== "" ||
      !Array.isArray(value.categorySlugs) || value.categorySlugs.length < 1 ||
      value.categorySlugs.length > 20 || !value.categorySlugs.every(isSlug) ||
      !Array.isArray(value.experienceCategorySlugs) || value.experienceCategorySlugs.length > 20 ||
      !value.experienceCategorySlugs.every(isSlug) ||
      !Array.isArray(value.workTypes) || value.workTypes.length < 1 ||
      value.workTypes.length > 4 ||
      !value.workTypes.every((type) => typeof type === "string" && allowedWorkTypes.has(type)) ||
      !allowedStatuses.has(value.workerStatus) ||
      !Array.isArray(value.workCountries) ||
      !value.workCountries.every((country) => ["HU", "AT", "DE"].includes(country)) ||
      !value.workCountries.includes(market) ||
      !Array.isArray(value.workCounties) || value.workCounties.length !== 0 ||
      !Array.isArray(value.subcategories) || value.subcategories.length > 60 ||
      !value.subcategories.every((subcategory) =>
        isPlainObject(subcategory) &&
        Object.keys(subcategory).every((key) => ["parentSlug", "slug", "name"].includes(key)) &&
        isSlug(subcategory.parentSlug) && isSlug(subcategory.slug) &&
        typeof subcategory.name === "string" && subcategory.name.length <= 120 &&
        isSafeText(subcategory.name)
      ) ||
      typeof value.bio !== "string" || Array.from(value.bio).length < 200 ||
      Array.from(value.bio).length > 800 || !isSafeText(value.bio) ||
      typeof value.careerChange !== "boolean" ||
      (value.iconId !== undefined && (typeof value.iconId !== "string" || !/^worker-(?:0[1-9]|1[0-9]|20)$/.test(value.iconId))) ||
      (value.avatarUrl !== undefined && (typeof value.avatarUrl !== "string" || !workerPhotoPattern.test(value.avatarUrl))) ||
      (typeof value.iconId === "string") === (typeof value.avatarUrl === "string")
    ) return null;

    // Imported data is reduced to this exact shape before it reaches the page.
    return {
      id: value.id,
      displayName: value.displayName.trim(),
      age: value.age,
      originCountry: "HU",
      categorySlugs: value.categorySlugs.slice(),
      experienceCategorySlugs: value.experienceCategorySlugs.slice(),
      workTypes: value.workTypes.slice(),
      workerStatus: value.workerStatus,
      bio: value.bio,
      careerChange: value.careerChange,
      ...(typeof value.iconId === "string" ? { iconId: value.iconId } : {}),
      ...(typeof value.avatarUrl === "string" ? { avatarUrl: value.avatarUrl } : {}),
    };
  }

  function formatCategory(slug) {
    return slug.split("-")
      .map((part) => part ? `${part[0].toLocaleUpperCase("de")}${part.slice(1)}` : "")
      .join(" ");
  }

  function addStyles() {
    if (document.getElementById(styleId)) return;
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      [${hostAttribute}] { margin: 2.5rem auto 0; max-width: 1280px; padding: 0 1rem; }
      [${hostAttribute}] *, [${hostAttribute}] *::before, [${hostAttribute}] *::after { box-sizing: border-box; }
      [${hostAttribute}] .hu-xmk__heading { display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;margin-bottom:1rem; }
      [${hostAttribute}] .hu-xmk__eyebrow { margin:0 0 .35rem;color:#9a3412;font-size:.7rem;font-weight:800;letter-spacing:.12em; }
      [${hostAttribute}] h2 { margin:0;color:#0f1f4a;font-size:clamp(1.25rem,2vw,1.75rem);font-weight:900; }
      [${hostAttribute}] .hu-xmk__intro { margin:.35rem 0 0;color:#64748b;font-size:.875rem; }
      [${hostAttribute}] .hu-xmk__privacy { display:inline-flex;flex:0 0 auto;align-items:center;gap:.35rem;border:1px solid #fed7aa;border-radius:999px;background:#fff7ed;padding:.4rem .7rem;color:#9a3412;font-size:.75rem;font-weight:700; }
      [${hostAttribute}] .hu-xmk__grid { display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:1rem; }
      [${hostAttribute}] .hu-xmk__card { display:flex;min-width:0;flex-direction:column;gap:.85rem;overflow:hidden;border:1px solid #fed7aa;border-radius:1rem;background:linear-gradient(160deg,#fff7ed 0%,#fff 70%);padding:1rem;box-shadow:0 2px 8px rgb(124 45 18 / .06); }
      [${hostAttribute}] .hu-xmk__top { display:flex;align-items:center;gap:.75rem; }
      [${hostAttribute}] .hu-xmk__avatar { display:grid;width:2.75rem;height:2.75rem;flex:0 0 auto;place-items:center;overflow:hidden;border:1px solid #fed7aa;border-radius:.75rem;background:#ffedd5;font-size:1.35rem; }
      [${hostAttribute}] .hu-xmk__avatar img { width:100%;height:100%;object-fit:cover; }
      [${hostAttribute}] .hu-xmk__identity { min-width:0; }
      [${hostAttribute}] .hu-xmk__identity h3 { margin:0;color:#0f1f4a;font-size:1rem;font-weight:900;overflow-wrap:anywhere; }
      [${hostAttribute}] .hu-xmk__age { color:#64748b;font-size:.8rem;font-weight:600; }
      [${hostAttribute}] .hu-xmk__origin { display:flex;align-items:center;gap:.25rem;margin:.2rem 0 0;color:#7c2d12;font-size:.75rem;font-weight:700; }
      [${hostAttribute}] .hu-xmk__badges, [${hostAttribute}] .hu-xmk__skills, [${hostAttribute}] .hu-xmk__footer { display:flex;flex-wrap:wrap;gap:.4rem; }
      [${hostAttribute}] .hu-xmk__badge,.hu-xmk__footer span { display:inline-flex;align-items:center;gap:.3rem;border:1px solid #e2e8f0;border-radius:999px;background:#fff;padding:.25rem .55rem;color:#475569;font-size:.7rem;font-weight:700; }
      [${hostAttribute}] .hu-xmk__skills { color:#475569;font-size:.75rem; }
      [${hostAttribute}] .hu-xmk__skills p { margin:0; }
      [${hostAttribute}] .hu-xmk__skills strong { color:#0f1f4a; }
      [${hostAttribute}] .hu-xmk__bio { margin:0;color:#334155;font-size:.875rem;line-height:1.65;overflow-wrap:anywhere;white-space:pre-wrap; }
      [${hostAttribute}] .hu-xmk__footer { margin-top:auto; }
      [${hostAttribute}] .hu-xmk__approved { border-color:#bbf7d0!important;background:#f0fdf4!important;color:#166534!important; }
      [${hostAttribute}] .hu-xmk__quiet { margin:.6rem 0 0;color:#64748b;text-align:center;font-size:.8rem; }
      @media (max-width:640px) { [${hostAttribute}] .hu-xmk__heading { align-items:flex-start;flex-direction:column; } }
    `;
    document.head.appendChild(style);
  }

  function createHost(main) {
    const section = document.createElement("section");
    section.setAttribute(hostAttribute, "");
    section.setAttribute("aria-label", "Arbeitssuchende aus Ungarn");
    section.innerHTML = `
      <div class="hu-xmk__heading">
        <div>
          <p class="hu-xmk__eyebrow">🇭🇺 GRENZÜBERSCHREITENDE STELLENGESUCHE</p>
          <h2>Arbeitssuchende aus Ungarn</h2>
          <p class="hu-xmk__intro">Freigegebene Profile mit einem Text in der Sprache des Ziellands.</p>
        </div>
        <span class="hu-xmk__privacy">🔒 Keine Kontaktdaten</span>
      </div>
      <div class="hu-xmk__grid" data-hu-crossmarket-items></div>
      <p class="hu-xmk__quiet" role="status" data-hu-crossmarket-status hidden></p>`;
    main.appendChild(section);
    addStyles();
    return section;
  }

  function countrySelectFor(main) {
    const selects = Array.from(main.querySelectorAll("select"));
    return selects.find((select) => {
      const values = Array.from(select.options, (option) => option.value.toUpperCase());
      return values.includes("AT") && values.includes("DE");
    }) || null;
  }

  function regionSelectFor(main) {
    return Array.from(main.querySelectorAll("select")).find((select) =>
      Array.from(select.options).some((option) =>
        /alle bundesländer|bundesland|wien|bayern/i.test(option.textContent || "")
      )
    ) || null;
  }

  function selectedMarkets(main) {
    const select = countrySelectFor(main);
    const selected = select ? select.value.toUpperCase() : "";
    if (selected === "AT" || selected === "DE") return [selected];

    const hashQuery = location.hash.includes("?")
      ? location.hash.slice(location.hash.indexOf("?") + 1)
      : "";
    const query = new URLSearchParams(hashQuery || location.search);
    const queryMarket = (query.get("country") || "").toUpperCase();
    if (queryMarket === "AT" || queryMarket === "DE") return [queryMarket];
    return ["AT", "DE"];
  }

  function hasSelectedRegion(main) {
    const regionalSelect = regionSelectFor(main);
    return Boolean(regionalSelect && regionalSelect.value);
  }

  function selectionKey(main) {
    return `${selectedMarkets(main).join(",")}|${hasSelectedRegion(main) ? "region" : "all"}`;
  }

  function renderCards(section, entries, errors, regionSelected) {
    const grid = section.querySelector("[data-hu-crossmarket-items]");
    const status = section.querySelector("[data-hu-crossmarket-status]");
    grid.replaceChildren();

    if (regionSelected) {
      status.textContent = "Ungarische Profile werden nicht nach deutschem oder österreichischem Bundesland gefiltert.";
      status.hidden = false;
      return;
    }

    for (const entry of entries) {
      const target = marketLabels[entry.market];
      const card = document.createElement("article");
      card.className = "hu-xmk__card";

      const top = document.createElement("div");
      top.className = "hu-xmk__top";
      const avatar = document.createElement("span");
      avatar.className = "hu-xmk__avatar";
      avatar.setAttribute("aria-hidden", "true");
      if (entry.worker.avatarUrl) {
        const image = document.createElement("img");
        image.src = entry.worker.avatarUrl;
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.referrerPolicy = "no-referrer";
        image.addEventListener("error", () => {
          avatar.replaceChildren();
          avatar.textContent = "👷";
        }, { once: true });
        avatar.appendChild(image);
      } else {
        avatar.textContent = "👷";
      }
      const identity = document.createElement("div");
      identity.className = "hu-xmk__identity";
      const title = document.createElement("h3");
      title.textContent = entry.worker.displayName;
      const age = document.createElement("span");
      age.className = "hu-xmk__age";
      age.textContent = ` ${entry.worker.age}`;
      title.appendChild(age);
      const origin = document.createElement("p");
      origin.className = "hu-xmk__origin";
      origin.textContent = "🇭🇺 Herkunft: Ungarn";
      identity.append(title, origin);
      top.append(avatar, identity);
      card.appendChild(top);

      const badges = document.createElement("div");
      badges.className = "hu-xmk__badges";
      const targetBadge = document.createElement("span");
      targetBadge.className = "hu-xmk__badge";
      targetBadge.textContent = `${target.flag} Arbeit gesucht in ${target.name}`;
      const statusBadge = document.createElement("span");
      statusBadge.className = "hu-xmk__badge";
      statusBadge.textContent = statusLabels[entry.worker.workerStatus];
      badges.append(targetBadge, statusBadge);
      card.appendChild(badges);

      const categories = entry.worker.categorySlugs.map(formatCategory);
      const experience = entry.worker.experienceCategorySlugs.map(formatCategory);
      if (categories.length || experience.length) {
        const skills = document.createElement("div");
        skills.className = "hu-xmk__skills";
        if (categories.length) {
          const line = document.createElement("p");
          const label = document.createElement("strong");
          label.textContent = "Gesucht: ";
          line.append(label, document.createTextNode(categories.join(" · ")));
          skills.appendChild(line);
        }
        if (experience.length) {
          const line = document.createElement("p");
          const label = document.createElement("strong");
          label.textContent = "Erfahrung: ";
          line.append(label, document.createTextNode(experience.join(" · ")));
          skills.appendChild(line);
        }
        card.appendChild(skills);
      }

      const bio = document.createElement("p");
      bio.className = "hu-xmk__bio";
      bio.textContent = entry.worker.bio;
      card.appendChild(bio);

      const footer = document.createElement("div");
      footer.className = "hu-xmk__footer";
      const work = document.createElement("span");
      work.textContent = entry.worker.workTypes.map((type) => workTypeLabels[type]).join(" · ");
      const profileStatus = document.createElement("span");
      profileStatus.className = "hu-xmk__approved";
      profileStatus.textContent = "Profil freigegeben";
      footer.append(work, profileStatus);
      if (entry.worker.careerChange) {
        const career = document.createElement("span");
        career.textContent = "Berufliche Neuorientierung";
        footer.appendChild(career);
      }
      card.appendChild(footer);
      grid.appendChild(card);
    }

    if (entries.length) {
      status.hidden = true;
      status.textContent = "";
    } else {
      status.textContent = errors
        ? "Ungarische Profile sind derzeit nicht verfügbar."
        : "Derzeit sind keine freigegebenen Profile verfügbar.";
      status.hidden = false;
    }
  }

  async function loadForCurrentSelection() {
    if (!host || !host.isConnected) return;
    request?.abort();
    request = new AbortController();
    const { signal } = request;
    const main = host.closest("main");
    if (!main) return;
    const markets = selectedMarkets(main);
    const regionSelected = hasSelectedRegion(main);
    lastSelectionKey = selectionKey(main);
    const status = host.querySelector("[data-hu-crossmarket-status]");
    const grid = host.querySelector("[data-hu-crossmarket-items]");
    grid.replaceChildren();
    status.textContent = "Freigegebene ungarische Profile werden geladen …";
    status.hidden = false;

    const results = await Promise.all(markets.map(async (market) => {
      try {
        const response = await fetch(`${endpoint}?market=${market}`, {
          method: "GET",
          mode: "cors",
          credentials: "omit",
          cache: "no-store",
          signal,
        });
        if (!response.ok) throw new Error("Public profile feed unavailable.");
        const payload = await response.json();
        if (!isPlainObject(payload) || !Array.isArray(payload.items) ||
          !Number.isInteger(payload.total) || payload.total < 0) {
          throw new Error("Invalid public profile feed.");
        }
        return {
          market,
          entries: payload.items
            .map((item) => projectWorker(item, market))
            .filter(Boolean)
            .map((worker) => ({ market, worker })),
          error: false,
        };
      } catch {
        return { market, entries: [], error: !signal.aborted };
      }
    }));

    if (signal.aborted || !host || !host.isConnected) return;
    renderCards(host, results.flatMap((result) => result.entries), results.some((result) => result.error), regionSelected);
  }

  function removeHost() {
    request?.abort();
    request = null;
    host?.remove();
    host = null;
    lastSelectionKey = "";
  }

  function scan() {
    pendingFrame = 0;
    if (!isSeekerRoute()) {
      if (host) removeHost();
      return;
    }
    if (nativeComponentExists()) {
      if (host) removeHost();
      return;
    }

    const root = document.querySelector(rootSelector);
    const main = root?.querySelector("main") || document.querySelector("main");
    if (!main) return;
    if (host && !main.contains(host)) {
      removeHost();
    }
    if (!host) {
      host = createHost(main);
      void loadForCurrentSelection();
    } else if (selectionKey(main) !== lastSelectionKey) {
      void loadForCurrentSelection();
    }
  }

  function scheduleScan() {
    if (pendingFrame) return;
    pendingFrame = requestAnimationFrame(scan);
  }

  document.addEventListener("change", (event) => {
    const target = event.target;
    if (!target || target.tagName !== "SELECT") return;
    const main = host?.closest("main");
    if (main && main.contains(target) && (target === countrySelectFor(main) || target === regionSelectFor(main))) {
      void loadForCurrentSelection();
    }
  }, true);

  const observer = new MutationObserver((records) => {
    if (records.some((record) => !host || !host.contains(record.target))) scheduleScan();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("hashchange", scheduleScan);
  addEventListener("popstate", scheduleScan);
  scheduleScan();
})();