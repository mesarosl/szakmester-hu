import { useMemo, useState } from 'react';
import categoryCatalog from '../data/category-catalog.pl.json';
import type { CatalogChild, CatalogGroup, CatalogParent } from '../data/catalog-types';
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
      .toLocaleLowerCase('pl-PL')
      .normalize('NFD')
      .replace(/ł/g, 'l')
      .replace(/[\u0300-\u036f]/g, '');
  return fold(text).includes(fold(query));
}

function polishCount(count: number, one: string, few: string, many: string) {
  const lastTwo = count % 100;
  if (count === 1) return `${count} ${one}`;
  if (lastTwo >= 12 && lastTwo <= 14) return `${count} ${many}`;
  const last = count % 10;
  return `${count} ${last >= 2 && last <= 4 ? few : many}`;
}

function visibleCount(count: number) {
  const lastTwo = count % 100;
  if (count === 1) return `${count} ${copy.catalogVisibleOne}`;
  if (lastTwo >= 12 && lastTwo <= 14) return `${count} ${copy.catalogVisibleMany}`;
  const last = count % 10;
  return `${count} ${last >= 2 && last <= 4 ? copy.catalogVisibleFew : copy.catalogVisibleMany}`;
}

export function Catalogue() {
  const [query, setQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const trimmedQuery = query.trim();

  const groups = useMemo(
    () =>
      catalog.groups
        .filter((group) => selectedGroup === null || selectedGroup === group.id)
        .map((group) => {
          const parents = catalog.parents
            .filter((parent) => parent.groupId === group.id)
            .map((parent) => {
              const children = catalog.children.filter((child) => child.parentId === parent.id);
              const parentMatches =
                !trimmedQuery ||
                matches([parent.name, parent.shortDescription, parent.description].join(' '), trimmedQuery);
              const matchingChildren = trimmedQuery
                ? children.filter((child) =>
                    matches([child.name, child.shortDescription, child.description].join(' '), trimmedQuery),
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
        .filter((entry) => entry.parents.length > 0),
    [selectedGroup, trimmedQuery],
  );

  const parentCount = catalog.parents.length;
  const childCount = catalog.children.length;
  const visibleParentCount = groups.reduce((sum, group) => sum + group.parents.length, 0);

  return (
    <section className="catalogue" id="katalog">
      <div className="catalogue-wrap">
        <div className="catalogue-heading">
          <div>
            <p className="section-kicker">{copy.catalogueEyebrow}</p>
            <h2>{copy.catalogueHeading}</h2>
            <p className="catalogue-subtitle">{copy.catalogueIntro}</p>
          </div>
          <div className="catalogue-total" aria-label="Liczba kategorii i podkategorii">
            <strong>{parentCount}</strong>
            {polishCount(parentCount, copy.catalogCategoryCountOne, copy.catalogCategoryCountFew, copy.catalogCategoryCountMany).replace(/^\d+ /, '')}
            <br />
            {polishCount(childCount, copy.catalogChildCountOne, copy.catalogChildCountFew, copy.catalogChildCountMany)}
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
          <nav className="group-nav" aria-label="Filtruj według dziedziny">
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
                onClick={() => setSelectedGroup((current) => (current === group.id ? null : group.id))}
                aria-pressed={selectedGroup === group.id}
                data-testid={`button-group-${group.id}`}
              >
                {group.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="results-line" aria-live="polite">
          <span>{trimmedQuery ? `Wyniki dla „${trimmedQuery}”` : copy.catalogAllSummary}</span>
          <strong>
            {visibleCount(visibleParentCount)}
          </strong>
        </div>

        {groups.length === 0 ? (
          <div className="catalogue-empty" role="status">
            <strong>{copy.catalogEmptyTitle}</strong>
            {copy.catalogEmptyNote}
          </div>
        ) : (
          groups.map(({ group, parents }, groupIndex) => (
            <section className="group-section" id={`group-${group.id}`} key={group.id}>
              <div className="group-title">
                <span className="group-index">{String(groupIndex + 1).padStart(2, '0')}</span>
                <h3>{group.name}</h3>
                <span className="group-count">
                  {polishCount(parents.length, copy.catalogCategoryCountOne, copy.catalogCategoryCountFew, copy.catalogCategoryCountMany)}
                </span>
              </div>
              <div className="parent-list">
                {parents.map(({ parent, children }) => (
                  <article className="parent-item" key={parent.id}>
                    <div className="parent-top"><h4>{parent.name}</h4></div>
                    {parent.shortDescription && <p className="short-description">{parent.shortDescription}</p>}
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
                              {child.shortDescription && <p className="child-description">{child.shortDescription}</p>}
                              {child.description && <p className="child-description">{child.description}</p>}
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
  );
}