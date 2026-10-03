import { useMemo, useState } from 'react';
import categoryCatalog from '../data/category-catalog.ro.json';
import type {
  CatalogChild,
  CatalogGroup,
  CatalogParent,
} from '../data/catalog-types';
import copy from '../data/coming-soon-copy.json';

const catalog = categoryCatalog as {
  groups: CatalogGroup[];
  parents: CatalogParent[];
  children: CatalogChild[];
};

function SearchGlyph() {
  return (
    <svg className="search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="8.8" cy="8.8" r="5.6" stroke="currentColor" strokeWidth="1.5" />
      <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function matches(text: string, query: string) {
  const fold = (value: string) =>
    value
      .toLocaleLowerCase('ro')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  return fold(text).includes(fold(query));
}

export function Catalogue() {
  const [query, setQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const trimmedQuery = query.trim();

  const groups = useMemo(() => {
    return catalog.groups
      .filter((group) => selectedGroup === null || selectedGroup === group.id)
      .map((group) => {
        const parents = catalog.parents
          .filter((parent) => parent.groupId === group.id)
          .map((parent) => {
            const children = catalog.children.filter(
              (child) => child.parentId === parent.id,
            );
            const parentMatches =
              !trimmedQuery ||
              matches(
                [
                  parent.name,
                  parent.shortDescription,
                  parent.description,
                ].join(' '),
                trimmedQuery,
              );
            const matchingChildren = trimmedQuery
              ? children.filter((child) =>
                  matches(
                    [
                      child.name,
                      child.shortDescription,
                      child.description,
                    ].join(' '),
                    trimmedQuery,
                  ),
                )
              : children;
            return {
              parent,
              children: parentMatches ? children : matchingChildren,
              isMatch: parentMatches || matchingChildren.length > 0,
            };
          })
          .filter((entry) => entry.isMatch);
        return { group, parents };
      })
      .filter((entry) => entry.parents.length > 0);
  }, [selectedGroup, trimmedQuery]);

  const parentCount = catalog.parents.length;
  const childCount = catalog.children.length;
  const visibleParentCount = groups.reduce(
    (sum, group) => sum + group.parents.length,
    0,
  );

  return (
    <>
      <section className="catalogue" id="catalog">
        <div className="catalogue-wrap">
          <div className="catalogue-heading">
            <div>
              <p className="section-kicker">{copy.catalogueEyebrow}</p>
              <h2>{copy.catalogueHeading}</h2>
              <p className="catalogue-subtitle">{copy.catalogueIntro}</p>
            </div>
            <div className="catalogue-total" aria-label="Numărul de categorii">
              <strong>{parentCount}</strong>
              categorii
              <br />
              {childCount} subcategorii
            </div>
          </div>

          <div className="catalogue-tools">
            <label className="search-wrap">
              <span className="sr-only">{copy.catalogSearchLabel}</span>
              <SearchGlyph />
              <input
                className="catalogue-search"
                data-testid="input-catalog-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={copy.catalogSearchPlaceholder}
              />
            </label>
            <nav className="group-nav" aria-label="Navigare pe domenii">
              <button
                className={`group-chip${selectedGroup === null ? ' active' : ''}`}
                type="button"
                onClick={() => setSelectedGroup(null)}
                aria-pressed={selectedGroup === null}
                data-testid="button-group-all"
              >
                {copy.catalogAllGroups}
              </button>
              {catalog.groups.map((group) => (
                <button
                  className={`group-chip${selectedGroup === group.id ? ' active' : ''}`}
                  type="button"
                  key={group.id}
                  onClick={() =>
                    setSelectedGroup((current) =>
                      current === group.id ? null : group.id,
                    )
                  }
                  aria-pressed={selectedGroup === group.id}
                  data-testid={`button-group-${group.id}`}
                >
                  {group.name}
                </button>
              ))}
            </nav>
          </div>

          <div className="results-line" aria-live="polite">
            <span>
              {trimmedQuery
                ? `Rezultate pentru „${trimmedQuery}”`
                : copy.catalogAllSummary}
            </span>
            <strong>{visibleParentCount} categorii afișate</strong>
          </div>

          {groups.length === 0 ? (
            <div className="catalogue-empty" role="status">
              <strong>{copy.catalogEmptyTitle}</strong>
              {copy.catalogEmptyNote}
            </div>
          ) : (
            groups.map(({ group, parents }, groupIndex) => (
              <section
                className="group-section"
                id={`group-${group.id}`}
                key={group.id}
              >
                <div className="group-title">
                  <span className="group-index">
                    {String(groupIndex + 1).padStart(2, '0')}
                  </span>
                  <h3>{group.name}</h3>
                  <span className="group-count">
                    {parents.length} categorii
                  </span>
                </div>
                <div className="parent-list">
                  {parents.map(({ parent, children }) => (
                    <article className="parent-item" key={parent.id}>
                      <div className="parent-top">
                        <h4>{parent.name}</h4>
                      </div>
                      {parent.shortDescription && (
                        <p className="short-description">
                          {parent.shortDescription}
                        </p>
                      )}
                      {parent.description && (
                        <details className="parent-description">
                          <summary>{copy.catalogDescriptionLabel}</summary>
                          <p>{parent.description}</p>
                        </details>
                      )}
                      {children.length > 0 && (
                        <ul className="child-list">
                          {children.map((child) => (
                            <li className="child-item" key={child.id}>
                              <details>
                                <summary>
                                  <span className="child-name">{child.name}</span>
                                  <span className="child-toggle">{copy.catalogChildDetails}</span>
                                </summary>
                                {child.shortDescription && (
                                  <p className="child-description">
                                    {child.shortDescription}
                                  </p>
                                )}
                                {child.description && (
                                  <p className="child-description">
                                    {child.description}
                                  </p>
                                )}
                              </details>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </section>
    </>
  );
}