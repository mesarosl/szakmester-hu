(() => {
  "use strict";
  const page = document.getElementById("market-product-detail");
  const json = document.getElementById("market-product-json");
  if (!page || !json) return;

  let product;
  try {
    product = JSON.parse(json.textContent || "{}");
  } catch (_) {
    return;
  }

  const main = page.querySelector("[data-gallery-main]");
  const thumbnails = page.querySelector("[data-gallery-thumbnails]");
  const viewLabel = page.querySelector("[data-gallery-view-label]");
  const select = page.querySelector("[data-detail-variant]");
  const colorChoices = page.querySelector("[data-color-choices]");
  const sizeChoices = page.querySelector("[data-size-choices]");
  const selectedColorText = page.querySelector("[data-selected-color]");
  const selectedSizeText = page.querySelector("[data-selected-size]");
  const status = page.querySelector("[data-variant-status]");
  const dialog = document.querySelector("[data-gallery-dialog]");
  const zoomImage = dialog?.querySelector("[data-gallery-zoom]");
  const closeZoom = dialog?.querySelector("[data-gallery-close]");
  const imageList = Array.isArray(product.images) ? product.images.filter((image) => image && image.url) : [];
  const views = [
    ["front", "Elölnézet"],
    ["side", "Oldalnézet"],
    ["back", "Hátulnézet"],
    ["detail", "Részlet"]
  ];
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const safeImageUrl = (value) => {
    try {
      const url = new URL(String(value), window.location.href);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  };
  const variants = select ? [...select.options].map((option) => ({
    id: option.value,
    color: option.dataset.color || "",
    size: option.dataset.size || "",
    disabled: option.disabled,
    option
  })) : [];
  const imageColors = [...new Set(imageList.map((image) => image.color).filter(Boolean))];
  const variantColors = [...new Set(variants.map((variant) => variant.color).filter(Boolean))];
  const colors = imageColors.length ? imageColors : variantColors;
  const hasColorMetadata = imageList.some((image) => image.color);
  let currentColor = "";
  let currentSize = "";
  let activeImage = null;
  let syncingSelect = false;
  let imageRequest = 0;

  function imagesForColor(color) {
    if (!hasColorMetadata || !color) return imageList;
    const matching = imageList.filter((image) => image.color === color);
    return views.map(([view]) => matching.find((image) => image.view === view)).filter(Boolean);
  }

  function renderGallery(images, selected) {
    imageRequest++;
    const normalized = images.map((image) => ({ ...image, safeUrl: safeImageUrl(image.url) })).filter((image) => image.safeUrl);
    if (!normalized.length) {
      main.innerHTML = "";
      thumbnails.innerHTML = "";
      viewLabel.textContent = "";
      return;
    }
    const image = selected && normalized.includes(selected) ? selected : normalized[0];
    activeImage = image;
    const alt = image.alt || image.name || product.title || "Termékkép";
    main.innerHTML = `<img src="${esc(image.safeUrl)}" alt="${esc(alt)}" data-gallery-zoom-trigger tabindex="0" role="button" aria-label="Kép nagyítása: ${esc(alt)}">`;
    thumbnails.innerHTML = normalized.map((item, index) => {
      const label = item.alt || item.name || `${product.title || "Termékkép"} – ${index + 1}.`;
      const view = views.find(([key]) => key === item.view);
      return `<button class="market-gallery-thumb" type="button" data-gallery-index="${index}" aria-label="${esc(view ? view[1] : `Kép ${index + 1}`)}" aria-pressed="${item === image}"><img src="${esc(item.safeUrl)}" alt="" loading="lazy"></button>`;
    }).join("");
    const activeView = views.find(([key]) => key === image.view);
    viewLabel.textContent = activeView ? activeView[1] : (image.name || "");
    thumbnails.dataset.images = JSON.stringify(normalized.map((item) => ({
      url: item.safeUrl, alt: item.alt || item.name || product.title || "Termékkép", name: item.name || "", view: item.view || ""
    })));
  }

  function variantsForColor(color) {
    return variants.filter((variant) => (!color || !variant.color || variant.color === color));
  }

  function findVariant(color, size) {
    return variants.find((variant) => (!color || !variant.color || variant.color === color)
      && (!size || !variant.size || variant.size === size)
      && !variant.disabled) || variants.find((variant) => (!color || !variant.color || variant.color === color)
      && (!size || !variant.size || variant.size === size)) || null;
  }

  function updateSelectorOptions() {
    if (!select || !colorChoices || !sizeChoices) return;
    const availableForColor = variantsForColor(currentColor);
    const sizes = [...new Set(availableForColor.map((variant) => variant.size).filter(Boolean))];
    sizeChoices.innerHTML = sizes.map((size) => {
      const option = availableForColor.find((variant) => variant.size === size);
      const unavailable = !!option?.disabled;
      return `<button class="market-size-choice" type="button" data-size="${esc(size)}" aria-pressed="${currentSize === size}" ${unavailable ? "disabled" : ""}>${esc(size)}</button>`;
    }).join("");
    if (selectedColorText) selectedColorText.textContent = currentColor ? `· ${currentColor}` : "";
    if (selectedSizeText) selectedSizeText.textContent = currentSize ? `· ${currentSize}` : "";
    if (status) status.textContent = product.madeToOrder === true
      ? "Rendelési igény. A pontos méretet és átvételt visszaigazoláskor egyeztetjük."
      : "";
    const selected = findVariant(currentColor, currentSize);
    if (selected) {
      select.value = selected.id;
      syncingSelect = true;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      syncingSelect = false;
    }
  }

  if (variants.length && colorChoices && sizeChoices && select) {
    if(!colors.length)page.querySelector("[data-color-picker]").hidden = true;
    colorChoices.innerHTML = colors.map((color) =>
      `<button class="market-color-choice" type="button" data-color="${esc(color)}" aria-pressed="false"><span class="market-color-swatch" data-color="${esc(color)}" aria-hidden="true"></span>${esc(color)}</button>`
    ).join("");
    const initial = variants.find((variant) => variant.option.selected && !variant.disabled) || variants.find((variant) => !variant.disabled) || variants[0];
    currentColor = initial?.color || colors[0];
    currentSize = initial?.size || "";
    function updateColorButtons() {
      colorChoices.querySelectorAll("[data-color]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.color === currentColor));
      });
    }
    colorChoices.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-color]");
      if (!button) return;
      currentColor = button.dataset.color;
      const matching = variantsForColor(currentColor);
      const existingSize = matching.find((variant) => variant.size === currentSize && !variant.disabled);
      currentSize = existingSize?.size || matching.find((variant) => !variant.disabled)?.size || matching[0]?.size || "";
      updateColorButtons();
      updateSelectorOptions();
      const colorImages = imagesForColor(currentColor);
      renderGallery(colorImages, colorImages.find((image) => image.view === "front") || colorImages[0]);
    });
    sizeChoices.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-size]");
      if (!button || button.disabled) return;
      currentSize = button.dataset.size;
      updateSelectorOptions();
    });
    select.addEventListener("change", () => {
      if (syncingSelect) return;
      const selected = variants.find((variant) => variant.id === select.value);
      if (!selected) return;
      if (selected.color && selected.color !== currentColor) {
        currentColor = selected.color;
        updateColorButtons();
        const colorImages = imagesForColor(currentColor);
        renderGallery(colorImages, colorImages.find((image) => image.view === "front") || colorImages[0]);
      }
      if (selected.size) currentSize = selected.size;
      updateSelectorOptions();
    });
    updateColorButtons();
    updateSelectorOptions();
    const startingImages = imagesForColor(currentColor);
    renderGallery(startingImages, startingImages.find((image) => image.view === "front") || startingImages[0]);
  } else {
    renderGallery(imageList, imageList[0]);
    if (select) {
      select.addEventListener("change", () => {
        const selected = variants.find((variant) => variant.id === select.value);
        if (selected?.color && hasColorMetadata) renderGallery(imagesForColor(selected.color));
      });
    }
  }

  thumbnails.addEventListener("click", (event) => {
    const button = event.target.closest("[data-gallery-index]");
    if (!button) return;
    const images = JSON.parse(thumbnails.dataset.images || "[]");
    const index = Number(button.dataset.galleryIndex);
    const image = images[index];
    if (!image) return;
    activeImage = image;
    const mainImage = main.querySelector("img");
    const request = ++imageRequest;
    if (mainImage) {
      mainImage.style.opacity = "0.35";
      const next = new Image();
      next.onload = () => {
        if(request !== imageRequest || main.querySelector("img") !== mainImage)return;
        mainImage.src = image.url;
        mainImage.alt = image.alt;
        mainImage.setAttribute("aria-label", `Kép nagyítása: ${image.alt}`);
        mainImage.style.opacity = "1";
      };
      next.onerror = () => { if(request === imageRequest)mainImage.style.opacity = "1"; };
      next.src = image.url;
    }
    thumbnails.querySelectorAll(".market-gallery-thumb").forEach((thumb) => {
      thumb.setAttribute("aria-pressed", String(thumb === button));
    });
    const view = views.find(([key]) => key === image.view);
    viewLabel.textContent = view ? view[1] : image.name;
  });

  function openZoom() {
    const image = main.querySelector("img");
    if (!image || !dialog || !zoomImage) return;
    zoomImage.src = image.src;
    zoomImage.alt = image.alt;
    if (typeof dialog.showModal === "function") dialog.showModal();
  }
  main.addEventListener("click", (event) => {
    if (event.target.closest("[data-gallery-zoom-trigger]")) openZoom();
  });
  main.addEventListener("keydown", (event) => {
    if (event.target.closest("[data-gallery-zoom-trigger]") && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openZoom();
    }
  });
  closeZoom?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
