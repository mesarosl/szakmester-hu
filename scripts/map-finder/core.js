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
  function matchesSubcategory(row, subcategory) {
    if (!subcategory) return true;
    var tokens=values(row, ["subcategory", "subcategoryId", "subcategory_id", "subCategory", "subcategories", "subcategoryIds"]);
    (Array.isArray(row.subcategories)?row.subcategories:[]).forEach(function(item){
      if(item && typeof item==="object")tokens.push.apply(tokens,values(item,["id","slug","name"]));
    });
    return [subcategory.id,subcategory.name].concat(subcategory.aliases||[]).map(normalize).some(function(value){return tokens.includes(value);});
  }
  function filterMasters(rows, region, category, subcategory) {
    if (!category && !subcategory) return [];
    return rows.filter(function (row) {
      return (!region || matches(row, ["county", "region", "countyId", "regionId"], region)) &&
        (!category || matches(row, ["category", "categoryId", "category_id", "specialty", "categories", "categoryIds"], category)) &&
        matchesSubcategory(row, subcategory);
    }).map(function (row) {
      // Public projection only: never forward contact fields, hidden approval data or raw HTML to the renderer.
      return { id: String(row.id), title: row.title, category: category?.name || String(row.category || ""), subcategory: subcategory?.name||"", county: region?.name || String(row.county || row.region || ""),
        city: typeof row.city === "string" ? row.city : "",
        summary: typeof row.shortDescription === "string" ? row.shortDescription : typeof row.summary === "string" ? row.summary : "" };
    });
  }
  global.NetworkMapFinderCore = { normalize: normalize, validateFeed: validateFeed, filterMasters: filterMasters, matchesSubcategory: matchesSubcategory };
})(typeof window === "object" ? window : globalThis);