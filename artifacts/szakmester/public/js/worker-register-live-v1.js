(() => {
  "use strict";
  const form = document.getElementById("worker-registration");
  const message = document.getElementById("worker-form-message");
  const submit = document.getElementById("worker-submit");
  const category = form.elements.category;
  const subcategory = form.elements.subcategory;
  const counties = ["Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén", "Budapest", "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves", "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy", "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala"];
  const groups = [["haz", "Ház & Lakás"], ["auto", "Autó & Jármű"], ["egyeb", "Egyéb szolgáltatások"]];
  const countryList = document.getElementById("worker-countries");
  const countyList = document.getElementById("worker-counties");
  const countySection = document.getElementById("worker-counties-field");
  let loaded = false;
  let subcategoryController;

  function error(text) {
    message.textContent = text;
    message.hidden = !text;
    if (text) message.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  function addCheck(container, name, value, label) {
    const wrapper = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox"; input.name = name; input.value = value;
    wrapper.append(input, document.createTextNode(" " + label));
    container.append(wrapper);
    return input;
  }
  const countySelect = form.elements.county;
  for (const county of counties) {
    countySelect.add(new Option(county, county));
    addCheck(countyList, "workCounties", county, county);
  }
  function countriesChanged() {
    const hungary = countryList.querySelector('input[value="HU"]');
    countySection.hidden = !hungary?.checked;
    if (!hungary?.checked) countyList.querySelectorAll("input").forEach((item) => { item.checked = false; });
  }
  countryList.addEventListener("change", countriesChanged);

  async function loadSubcategories() {
    subcategoryController?.abort();
    subcategory.replaceChildren(new Option(category.value ? "Alkategóriák betöltése…" : "Előbb válasszon kategóriát", ""));
    subcategory.disabled = true;
    if (!category.value) return;
    subcategoryController = new AbortController();
    const signal = subcategoryController.signal;
    try {
      const response = await fetch(`/php/worker-profession-specialties.php?parent=${encodeURIComponent(category.value)}`, { cache: "no-store", signal });
      if (!response.ok) throw new Error("Az alkategóriák nem tölthetők be. Válasszon újra szakmát.");
      const rows = await response.json();
      if (!Array.isArray(rows) || !rows.every((item) => item && item.parentSlug === category.value && typeof item.slug === "string" && typeof item.name === "string")) throw new Error("Hibás alkategóriaadat.");
      if (signal.aborted) return;
      subcategory.replaceChildren(new Option(rows.length ? "Bármely alkategória" : "Nincs alkategória", ""));
      for (const row of rows) subcategory.add(new Option(row.name, row.slug));
      subcategory.disabled = rows.length === 0;
    } catch (e) {
      if (signal.aborted) return;
      subcategory.replaceChildren(new Option("Nem tölthető be", ""));
      error(e.message || "Az alkategóriák nem tölthetők be.");
    }
  }
  category.addEventListener("change", () => { error(""); void loadSubcategories(); });

  async function loadLists() {
    try {
      const [categoryResponse, countryResponse] = await Promise.all([
        fetch("/php/worker-professions.php", { cache: "no-store" }),
        fetch("/data/work-countries.json", { cache: "no-store" }),
      ]);
      if (!categoryResponse.ok || !countryResponse.ok) throw new Error("A szakmák vagy országok listája nem tölthető be. Frissítse az oldalt.");
      const [categories, countries] = await Promise.all([categoryResponse.json(), countryResponse.json()]);
      if (!Array.isArray(categories) || !categories.length || !Array.isArray(countries) || !countries.length) throw new Error("A választható szakmák vagy országok listája nem elérhető.");
      if (!categories.every((row) => row && typeof row.slug === "string" && typeof row.name === "string" && typeof row.isActive === "boolean") ||
          !countries.every((row) => row && /^[A-Z]{2}$/.test(row.code) && typeof row.name === "string")) throw new Error("Hibás választólista-adatok.");
      category.replaceChildren(new Option("Válasszon kategóriát", ""));
      categories.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name, "hu"));
      for (const [group, label] of groups) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = label;
        for (const row of categories.filter((item) => item.isActive && item.group === group)) {
          optgroup.append(new Option(row.name, row.slug));
        }
        if (optgroup.children.length) category.append(optgroup);
          if (form.elements.experienceCategory) form.elements.experienceCategory.append(optgroup.cloneNode(true));
      }
      category.disabled = false;
      countryList.replaceChildren();
      for (const row of countries) addCheck(countryList, "workCountries", row.code, row.name);
      loaded = true;
      submit.disabled = false;
      countriesChanged();
    } catch (e) { error(e.message || "A választólisták nem tölthetők be."); }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!loaded) return;
    error("");
    if (!form.reportValidity()) return;
    const checked = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((input) => input.value);
    const workTypes = checked("workTypes");
    const workCountries = checked("workCountries");
    if (!workTypes.length) { error("Válasszon legalább egy munkavégzési formát."); return; }
    if (!workCountries.length) { error("Válasszon legalább egy országot."); return; }
    if (form.elements.website.value) return;
    submit.disabled = true;
    submit.textContent = "Beküldés folyamatban…";
    const payload = {
      firstName: form.elements.firstName.value.trim(),
      lastName: form.elements.lastName.value.trim(),
      displayName: form.elements.displayName.value.trim(),
      email: form.elements.email.value.trim().toLowerCase(),
      phone: form.elements.phone.value.trim(),
      county: form.elements.county.value,
      city: form.elements.city.value.trim(),
      categorySlugs: [category.value],
      experienceCategorySlugs: form.elements.experienceCategory?.value ? [form.elements.experienceCategory.value] : [],
      subcategories: subcategory.value ? [{ parentSlug: category.value, slug: subcategory.value }] : [],
      workTypes,
      workerStatus: form.elements.workerStatus.value,
      workCountries,
      workCounties: workCountries.includes("HU") ? checked("workCounties") : [],
      bio: form.elements.bio.value.trim(),
      experienceDescription: form.elements.experienceDescription.value.trim(),
      publicSearchConsent: form.elements.publicSearchConsent.checked,
      website: "",
    };
    try {
      const response = await fetch("/php/submit.php?type=register-worker", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "A jelentkezést nem sikerült elküldeni. Próbálja újra később.");
      form.hidden = true;
      document.getElementById("worker-success").hidden = false;
      document.getElementById("worker-success").scrollIntoView({ behavior: "smooth" });
    } catch (e) {
      error(e.message || "Hiba történt a jelentkezés közben.");
      submit.disabled = false;
      submit.textContent = "Jelentkezés elküldése admin-jóváhagyásra";
    }
  });
  void loadLists();
})();