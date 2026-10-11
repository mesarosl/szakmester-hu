(() => {
  "use strict";
  const root = document.getElementById("online-market-admin");
  if (!root) return;
  const input = root.querySelector("#market-reference-search");
  const count = root.querySelector("#market-reference-count");
  const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
  function filter() {
    const query = normalize(input.value.trim());
    let shown = 0;
    root.querySelectorAll("[data-market-reference-group]").forEach(group => {
      let groupCount = 0;
      group.querySelectorAll("[data-market-reference-item]").forEach(item => {
        item.hidden = !normalize(item.textContent).includes(query);
        if (!item.hidden) { shown++; groupCount++; }
      });
      group.hidden = groupCount === 0;
      group.open = Boolean(query) && groupCount > 0;
    });
    count.textContent = `${shown} / 635`;
  }
  input.addEventListener("input", filter);
  filter();
})();
