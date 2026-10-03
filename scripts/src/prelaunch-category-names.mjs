/** Render only existing translated names, retaining original hierarchy/order. */
export function renderCategoryNames(catalog, { id, title }) {
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  return `<section class="category-names" id="${escape(id)}" aria-labelledby="category-names-title">
    <h2 id="category-names-title">${escape(title)}</h2>
    ${catalog.groups.map(group => `<section class="name-group"><h3>${escape(group.name)}</h3>
      <ul class="name-parents">${catalog.parents.filter(parent => parent.groupId === group.id).map(parent => `<li class="name-parent"><strong>${escape(parent.name)}</strong>
        <ul class="name-children">${catalog.children.filter(child => child.parentId === parent.id).map(child => `<li class="name-child">${escape(child.name)}</li>`).join('')}</ul>
      </li>`).join('')}</ul></section>`).join('')}
  </section>`;
}