(function (global) {
  "use strict";
  function normalize(value) {
    return String(value == null ? "" : value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase();
  }
  function values(row, keys) {
    return keys.flatMap(function (key) { return Array.isArray(row[key]) ? row[key] : [row[key]]; })
      .filter(function (value) { return typeof value === "string" || typeof value === "number"; }).map(normalize);
  }
  function validateFeed(data, country) {
    if (!data || typeof data.country !== "string" || normalize(data.country) !== country || data.type !== "masters" || data.submissionsPaused !== true ||
        !Array.isArray(data.items) || !Number.isInteger(data.total) || data.total !== data.items.length)
      throw Error("Invalid or cross-country master feed");
    if (data.items.some(function (row) {
      return !row || typeof row !== "object" || Array.isArray(row) || typeof row.title !== "string" || !row.title.trim() ||
        (typeof row.country === "string" && normalize(row.country) !== country);
    })) throw Error("Invalid master record");
    return data.items;
  }
  function matches(row, keys, option) {
    var aliases = [option.id, option.name].concat(option.aliases || []).map(normalize);
    return values(row, keys).some(function (value) { return aliases.indexOf(value) >= 0; });
  }
  function filterMasters(rows, region, category) {
    if (!region || !category) return [];
    return rows.filter(function (row) {
      return matches(row, ["county", "region", "countyId", "regionId"], region) &&
        matches(row, ["category", "categoryId", "category_id", "specialty", "categories", "categoryIds"], category);
    }).map(function (row) {
      // Public projection only: never forward contact fields, hidden approval data or raw HTML to the renderer.
      return { id: String(row.id), title: row.title, category: category.name, county: region.name,
        city: typeof row.city === "string" ? row.city : "",
        summary: typeof row.shortDescription === "string" ? row.shortDescription : typeof row.summary === "string" ? row.summary : "" };
    });
  }
  global.NetworkMapFinderCore = { normalize: normalize, validateFeed: validateFeed, filterMasters: filterMasters };
})(typeof window === "object" ? window : globalThis);