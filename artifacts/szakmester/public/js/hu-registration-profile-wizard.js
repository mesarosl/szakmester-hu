/* Szakmester.hu — Regisztrációs Profil Felugró Ablak, Csomagfüggő Kategóriakorlát és Muse Segítség */
(function () {
  "use strict";
  if (window.__huRegProfileWizardLoaded) return;
  window.__huRegProfileWizardLoaded = true;

  var PACKAGE_LIMITS = { minimalista: 3, profi: 6, maximalista: 12 };
  var PACKAGE_LABELS = {
    minimalista: "Minimalista (1 100 Ft/hó, max. 3 kategória)",
    profi: "Profi (1 700 Ft/hó, max. 6 kategória, 3 aktív mesterhirdetés)",
    maximalista: "Maximalista (3 200 Ft/hó, max. 12 kategória, 15 aktív mesterhirdetés, webshop)"
  };
  var NEXT_PACKAGE = { minimalista: "profi", profi: "maximalista", maximalista: null };
  var DRAFT_KEY = "szakmester_hu_reg_profile_draft_v1";

  var selectedCategories = [];
  var pendingOverLimitCategory = "";

  function $(id) {
    return document.getElementById(id);
  }

  function init() {
    var dialog = $("hu-reg-profile-dialog");
    var openButtons = document.querySelectorAll("[data-open-profile-modal]");
    var closeBtn = $("hu-reg-profile-close");
    var museToggleBtns = document.querySelectorAll("[data-muse-toggle]");
    var museInsertBioBtns = document.querySelectorAll("[data-muse-insert-bio]");
    var packageSelect = $("hu-reg-package");
    var catInput = $("hu-reg-cat-input");
    var catAddBtn = $("hu-reg-cat-add");
    var catUpgradeBtn = $("hu-reg-cat-upgrade");
    var catStayBtn = $("hu-reg-cat-stay");
    var bioShort = $("hu-reg-bio-short");
    var bioLong = $("hu-reg-bio-long");
    var phone1 = $("hu-reg-phone1");
    var phone1Name = $("hu-reg-phone1-name");
    var invoiceFile = $("hu-reg-invoice-pdf");
    var refPhotos = $("hu-reg-ref-photos");
    var profileForm = $("hu-reg-profile-form");

    openButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!dialog) return;
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
      });
    });

    if (closeBtn && dialog) {
      closeBtn.addEventListener("click", function () {
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
      });
    }

    museToggleBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var targetId = btn.getAttribute("data-muse-toggle");
        var panel = targetId ? $(targetId) : null;
        if (!panel) return;
        var isHidden = panel.hasAttribute("hidden");
        if (isHidden) {
          panel.removeAttribute("hidden");
          btn.setAttribute("aria-expanded", "true");
        } else {
          panel.setAttribute("hidden", "");
          btn.setAttribute("aria-expanded", "false");
        }
      });
    });

    museInsertBioBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sample =
          "Több mint 10 éves szakmai tapasztalattal vállalunk megbízható, határidőre elkészített munkákat magánszemélyek és cégek részére. Előzetes egyeztetéssel, garanciával és átlátható árajánlattal dolgozunk.";
        if (bioShort) {
          bioShort.value = sample;
          updateCounters();
          saveDraft();
        }
        if (dialog && !dialog.open && typeof dialog.showModal === "function") {
          dialog.showModal();
        }
        var status = $("hu-reg-muse-insert-status");
        if (status) {
          status.textContent =
            "A Muse bemutatkozás-minta beillesztve a Rövid bemutatkozás mezőbe. Szabadon átírhatod, semmi nem lett beküldve.";
          status.removeAttribute("hidden");
        }
      });
    });

    function updateCounters() {
      var shortCounter = $("hu-reg-bio-short-count");
      var longCounter = $("hu-reg-bio-long-count");
      if (bioShort && shortCounter) {
        shortCounter.textContent = bioShort.value.length + " / 500 karakter";
      }
      if (bioLong && longCounter) {
        longCounter.textContent = bioLong.value.length + " / 3000 karakter";
      }
    }

    if (bioShort) bioShort.addEventListener("input", updateCounters);
    if (bioLong) bioLong.addEventListener("input", updateCounters);
    updateCounters();

    function updatePhonePreview() {
      var preview = $("hu-reg-phone1-preview");
      if (!preview || !phone1) return;
      var num = phone1.value.trim() || "+36 30 000 0000";
      var who = phone1Name ? phone1Name.value.trim() : "";
      preview.textContent = "Asztali előnézet: " + num + (who ? " (húzd fölé az egeret)" : "");
      if (who) preview.setAttribute("data-contact-name", who);
      else preview.removeAttribute("data-contact-name");
    }

    if (phone1) phone1.addEventListener("input", updatePhonePreview);
    if (phone1Name) phone1Name.addEventListener("input", updatePhonePreview);
    updatePhonePreview();

    function currentPackage() {
      return packageSelect && PACKAGE_LIMITS[packageSelect.value] ? packageSelect.value : "minimalista";
    }

    function renderCategories() {
      var chips = $("hu-reg-cat-chips");
      var limitText = $("hu-reg-cat-limit");
      var webshopNote = $("hu-reg-webshop-note");
      var pkg = currentPackage();
      var maxCount = PACKAGE_LIMITS[pkg];

      if (limitText) {
        limitText.textContent =
          "Választott csomag: " +
          PACKAGE_LABELS[pkg] +
          " — jelenleg " +
          selectedCategories.length +
          " / " +
          maxCount +
          " kategória kiválasztva.";
      }
      if (webshopNote) {
        webshopNote.textContent =
          pkg === "maximalista"
            ? "Webshop jogosultság: elérhető a Maximalista csomaggal. Bérlés, munkaerő-keresés és céges hirdetés ellenőrzött fiókkal nyitott."
            : "Webshop csak Maximalista csomagból érhető el. Bérlés, munkaerő-keresés és céges hirdetés mindenkinek nyitott, de csak regisztrált és ellenőrzött fiókkal.";
      }
      if (!chips) return;
      chips.textContent = "";
      selectedCategories.forEach(function (cat, index) {
        var chip = document.createElement("span");
        chip.className = "hu-reg-cat-chip";
        chip.appendChild(document.createTextNode(cat));
        var rm = document.createElement("button");
        rm.type = "button";
        rm.setAttribute("aria-label", cat + " eltávolítása");
        rm.textContent = "×";
        rm.addEventListener("click", function () {
          selectedCategories.splice(index, 1);
          hideOverLimitAlert();
          renderCategories();
          saveDraft();
        });
        chip.appendChild(rm);
        chips.appendChild(chip);
      });
    }

    function showOverLimitAlert(catName) {
      var box = $("hu-reg-cat-alert");
      var msg = $("hu-reg-cat-alert-msg");
      var pkg = currentPackage();
      var nextPkg = NEXT_PACKAGE[pkg];
      pendingOverLimitCategory = catName;
      if (!box || !msg) return;
      if (nextPkg) {
        msg.textContent =
          "Ez másik csomagot igényel: a(z) " +
          PACKAGE_LABELS[pkg] +
          " csomagban legfeljebb " +
          PACKAGE_LIMITS[pkg] +
          " kategória választható. Válthatsz a(z) " +
          PACKAGE_LABELS[nextPkg] +
          " csomagra, vagy maradhatsz enélkül.";
        if (catUpgradeBtn) {
          catUpgradeBtn.textContent =
            "Csomagváltás: " + (nextPkg === "profi" ? "Profi (max. 6)" : "Maximalista (max. 12)");
          catUpgradeBtn.removeAttribute("hidden");
        }
      } else {
        msg.textContent =
          "Elérted a Maximalista csomag felső korlátját (max. 12 kategória). Törölj egy meglévőt, ha másikat szeretnél felvenni.";
        if (catUpgradeBtn) catUpgradeBtn.setAttribute("hidden", "");
      }
      box.removeAttribute("hidden");
    }

    function hideOverLimitAlert() {
      var box = $("hu-reg-cat-alert");
      pendingOverLimitCategory = "";
      if (box) box.setAttribute("hidden", "");
    }

    function addCategory() {
      if (!catInput) return;
      var val = catInput.value.trim();
      var err = $("hu-reg-cat-error");
      if (err) err.textContent = "";
      if (!val) {
        if (err) err.textContent = "Írj be vagy válassz ki egy szakmakategóriát.";
        return;
      }
      if (selectedCategories.indexOf(val) !== -1) {
        if (err) err.textContent = "Ez a kategória már szerepel a listádban.";
        return;
      }
      var maxCount = PACKAGE_LIMITS[currentPackage()];
      if (selectedCategories.length >= maxCount) {
        showOverLimitAlert(val);
        return;
      }
      selectedCategories.push(val);
      catInput.value = "";
      hideOverLimitAlert();
      renderCategories();
      saveDraft();
    }

    if (catAddBtn) catAddBtn.addEventListener("click", addCategory);
    if (catInput) {
      catInput.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          addCategory();
        }
      });
    }
    if (packageSelect) {
      packageSelect.addEventListener("change", function () {
        var maxCount = PACKAGE_LIMITS[currentPackage()];
        if (selectedCategories.length > maxCount) {
          showOverLimitAlert("");
        } else {
          hideOverLimitAlert();
        }
        renderCategories();
        saveDraft();
      });
    }
    if (catUpgradeBtn) {
      catUpgradeBtn.addEventListener("click", function () {
        var nextPkg = NEXT_PACKAGE[currentPackage()];
        if (nextPkg && packageSelect) {
          packageSelect.value = nextPkg;
          if (pendingOverLimitCategory && selectedCategories.indexOf(pendingOverLimitCategory) === -1) {
            selectedCategories.push(pendingOverLimitCategory);
            if (catInput) catInput.value = "";
          }
          hideOverLimitAlert();
          renderCategories();
          saveDraft();
        }
      });
    }
    if (catStayBtn) {
      catStayBtn.addEventListener("click", function () {
        var maxCount = PACKAGE_LIMITS[currentPackage()];
        if (selectedCategories.length > maxCount) {
          selectedCategories = selectedCategories.slice(0, maxCount);
        }
        hideOverLimitAlert();
        renderCategories();
        saveDraft();
      });
    }

    if (invoiceFile) {
      invoiceFile.addEventListener("change", function () {
        var err = $("hu-reg-invoice-error");
        if (err) err.textContent = "";
        var f = invoiceFile.files && invoiceFile.files[0];
        if (!f) return;
        if (f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) {
          if (err) err.textContent = "Csak PDF fájl tölthető fel számlaként.";
          invoiceFile.value = "";
          return;
        }
        if (f.size > 1024 * 1024) {
          if (err) err.textContent = "A számla PDF mérete legfeljebb 1 MB lehet.";
          invoiceFile.value = "";
        }
      });
    }

    if (refPhotos) {
      refPhotos.addEventListener("change", function () {
        var err = $("hu-reg-photos-error");
        if (err) err.textContent = "";
        if (refPhotos.files && refPhotos.files.length > 8) {
          if (err) err.textContent = "Legfeljebb 8 referenciafotó választható ki egyszerre.";
          refPhotos.value = "";
        }
      });
    }

    function saveDraft() {
      if (!profileForm) return;
      try {
        var data = { categories: selectedCategories };
        var fields = profileForm.querySelectorAll("input[name], select[name], textarea[name]");
        fields.forEach(function (el) {
          if (el.type === "file") return;
          if (el.type === "checkbox") data[el.name] = el.checked;
          else data[el.name] = el.value;
        });
        localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      } catch (_) {}
    }

    function loadDraft() {
      if (!profileForm) return;
      try {
        var raw = localStorage.getItem(DRAFT_KEY);
        if (!raw) return;
        var data = JSON.parse(raw);
        if (Array.isArray(data.categories)) {
          selectedCategories = data.categories.filter(function (x) {
            return typeof x === "string" && x.trim() !== "";
          });
        }
        var fields = profileForm.querySelectorAll("input[name], select[name], textarea[name]");
        fields.forEach(function (el) {
          if (el.type === "file" || !(el.name in data)) return;
          if (el.type === "checkbox") el.checked = Boolean(data[el.name]);
          else el.value = String(data[el.name] || "");
        });
      } catch (_) {}
    }

    if (profileForm) {
      loadDraft();
      updateCounters();
      updatePhonePreview();
      renderCategories();

      profileForm.addEventListener("input", saveDraft);
      profileForm.addEventListener("change", saveDraft);

      profileForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var errBox = $("hu-reg-profile-error");
        var okBox = $("hu-reg-profile-success");
        if (errBox) errBox.textContent = "";
        if (okBox) okBox.setAttribute("hidden", "");

        var company = profileForm.querySelector('[name="company_name"]');
        var contact = profileForm.querySelector('[name="contact_name"]');
        var title = profileForm.querySelector('[name="ad_title"]');
        var city = profileForm.querySelector('[name="city"]');
        var p1 = profileForm.querySelector('[name="phone1"]');
        var ownRights = profileForm.querySelector('[name="own_images_consent"]');

        if (!company || !company.value.trim()) {
          if (errBox) errBox.textContent = "Add meg a cég vagy műhely nevét (kötelező, privát adat).";
          if (company) company.focus();
          return;
        }
        if (!contact || !contact.value.trim()) {
          if (errBox) errBox.textContent = "Add meg a kapcsolattartó nevét (kötelező, privát adat).";
          if (contact) contact.focus();
          return;
        }
        if (!title || !title.value.trim()) {
          if (errBox) errBox.textContent = "Add meg a nyilvános hirdetés címét.";
          if (title) title.focus();
          return;
        }
        if (!city || !city.value.trim()) {
          if (errBox) errBox.textContent = "Add meg a várost / települést.";
          if (city) city.focus();
          return;
        }
        if (selectedCategories.length === 0) {
          if (errBox) errBox.textContent = "Válassz legalább 1 szakmakategóriát a hirdetéshez.";
          if (catInput) catInput.focus();
          return;
        }
        if (selectedCategories.length > PACKAGE_LIMITS[currentPackage()]) {
          showOverLimitAlert("");
          if (errBox) errBox.textContent = "A választott kategóriák száma meghaladja a csomag keretét.";
          return;
        }
        if (!p1 || !p1.value.trim()) {
          if (errBox) errBox.textContent = "Add meg a fő telefonszámot.";
          if (p1) p1.focus();
          return;
        }
        if (ownRights && !ownRights.checked) {
          if (errBox) errBox.textContent = "Nyilatkozz arról, hogy csak saját képeket töltesz fel.";
          ownRights.focus();
          return;
        }

        saveDraft();
        if (okBox) {
          okBox.textContent =
            "Profilpiszkozat elmentve! Az e-mailes megerősítés után, a saját fiókodban véglegesítheted és beküldheted ellenőrzésre (aktiválás előtt kontakt nélkül, „aktiválásra vár” állapotban jelenik meg, László jóváhagyása után kapja meg az „ELLENŐRZÖTT HIRDETÉS – Szakmester.hu · jóváhagyva” pecsétet).";
          okBox.removeAttribute("hidden");
        }
      });
    } else {
      renderCategories();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
