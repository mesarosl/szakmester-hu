/* A shared link opens the same approved detail renderer as a search card. */
(() => {
  "use strict";
  const host = document.querySelector("[data-hu-shared-master]");
  const data = document.getElementById("hu-shared-master-record");
  if (!host || !data) return;
  const button = host.querySelector(".hu-shared-master-open");
  const status = host.querySelector("[data-hu-shared-master-status]");
  let record;
  try { record = JSON.parse(data.textContent); } catch (_) { status.textContent = "A teljes nézet nem tölthető be. Az elérhetőségek ezen az oldalon is megtalálhatók."; return; }
  const open = () => {
    if (!window.HuAdDetail?.mount || !window.HuPublicRepair?.openMaster) {
      status.textContent = "A teljes nézet nem tölthető be. Az elérhetőségek ezen az oldalon is megtalálhatók.";
      return;
    }
    status.textContent = "";
    window.HuPublicRepair.openMaster(record);
  };
  button.addEventListener("click", open);
  open();
})();
