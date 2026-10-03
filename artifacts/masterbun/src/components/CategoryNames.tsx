import catalog from '../data/category-catalog.ro.json';

/** Complete, unfiltered name index; detailed catalogue above stays unchanged. */
export function CategoryNames() {
  return (
    <section className="category-names" id="categorii-si-subcategorii" aria-labelledby="category-names-title">
      <h2 id="category-names-title">Toate categoriile și subcategoriile</h2>
      {catalog.groups.map(group => (
        <section className="name-group" key={group.id}>
          <h3>{group.name}</h3>
          <ul className="name-parents">
            {catalog.parents.filter(parent => parent.groupId === group.id).map(parent => (
              <li className="name-parent" key={parent.id}>
                <strong>{parent.name}</strong>
                <ul className="name-children">
                  {catalog.children.filter(child => child.parentId === parent.id).map(child => (
                    <li className="name-child" key={child.id}>{child.name}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}