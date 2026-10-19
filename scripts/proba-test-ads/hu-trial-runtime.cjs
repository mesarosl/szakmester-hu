"use strict";
// Add only the four owned trial-listing branches. Preserve every other runtime module,
// including modules appended AFTER the search component.
function patchTrialRuntime(runtime, source) {
  const once = (from, to) => {
    if (runtime.split(from).length !== 2) throw Error("Ambiguous runtime patch anchor: " + from);
    runtime = runtime.replace(from, to);
  };
  const preserveSearchOrder = () => {
    const previous = "const filtered = sortedRows(filterRecords(records, filters));";
    if (runtime.includes(previous)) once(previous, "const filtered = filterRecords(records, filters);");
    if (!runtime.includes("const filtered = filterRecords(records, filters);")) throw Error("Missing search-order contract");
    return runtime;
  };
  if (runtime.includes('record.isTest === true ? "Próba — nem valódi szakember"'))
    return preserveSearchOrder();
  once('const badge = text("span", record.kind === "platform"',
    'const badge = text("span", record.isTest === true ? "Próba — nem valódi szakember" : record.kind === "platform"');
  const bodyAnchor = "    body.append(badge, meta);";
  const bodyEnd = "    if (summary.textContent)";
  const bodyStart = source.indexOf(bodyAnchor), bodyStop = source.indexOf(bodyEnd, bodyStart);
  if (bodyStart < 0 || bodyStop < 0) throw Error("Missing trial-card source");
  once(bodyAnchor, source.slice(bodyStart, bodyStop).trimEnd());
  const dialogAnchor = '    d.setAttribute("aria-labelledby", "hu-master-dialog-title");';
  const dialogStart = source.indexOf(dialogAnchor), dialogStop = source.indexOf("    if (window.HuAdDetail?.mount)", dialogStart);
  if (dialogStart < 0 || dialogStop < 0) throw Error("Missing trial-dialog source");
  once(dialogAnchor, source.slice(dialogStart, dialogStop).trimEnd());
  once("record.zip === filters.postcode", "record.zip === filters.postcode || (record.zipCodes || []).includes(filters.postcode)");
  return preserveSearchOrder();
}
module.exports = { patchTrialRuntime };
