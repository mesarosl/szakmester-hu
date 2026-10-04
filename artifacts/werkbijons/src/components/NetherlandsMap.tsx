import { useState } from "react";
import provinceGeometry from "./netherlands-provinces.json";
import "./NetherlandsMap.css";

const PROVINCES = [
  "Drenthe",
  "Flevoland",
  "Fryslân",
  "Gelderland",
  "Groningen",
  "Limburg",
  "Noord-Brabant",
  "Noord-Holland",
  "Overijssel",
  "Utrecht",
  "Zeeland",
  "Zuid-Holland",
];

export function NetherlandsMap({ selectedRegion }: { selectedRegion?: string | null } = {}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const activeProvince = selectedRegion === undefined ? selected : selectedRegion;
  const displayProvince = activeProvince || hovered;

  function toggleProvince(province: string) {
    setSelected((current) => (current === province ? null : province));
  }

  return (
    <section className="netherlands-map" aria-labelledby="netherlands-map-title">
      <div className="netherlands-map__container">
        <header className="netherlands-map__intro">
          <span className="netherlands-map__eyebrow">Interactieve kaart</span>
          <h2 id="netherlands-map-title">Ontdek de provincies van Nederland</h2>
          <p>
            {displayProvince
              ? `${displayProvince} geselecteerd. Het aanbod is nog niet beschikbaar.`
              : "Kies een provincie op de kaart of in de lijst."}
          </p>
        </header>

        <div className="netherlands-map__layout">
          <div className="netherlands-map__map-column">
            <div className="netherlands-map__visual">
              <div className="netherlands-map__dot-grid" aria-hidden="true" />
              <svg
                className="netherlands-map__svg"
                viewBox="0 0 360 400"
                role="group"
                aria-label="Interactieve kaart van de twaalf Nederlandse provincies"
              >
                  <title>Provinciegrenzen van Nederland</title>
                  <desc>
                    Dataset 159152, grensdata van de Nederlandse provincies. CC0 1.0.
                  </desc>
                {provinceGeometry.paths.map(({ name, d }) => {
                  const isSelected = activeProvince === name;
                  const isHovered = hovered === name;
                  return (
                    <path
                      key={name}
                      className="netherlands-map__province-shape"
                      d={d}
                      fillRule="evenodd"
                      fill={isSelected ? "#f59e0b" : isHovered ? "#fde68a" : "#1e3a8a"}
                      strokeWidth={isSelected || isHovered ? 2.5 : 1.2}
                      role="button"
                      tabIndex={0}
                      aria-label={name}
                      aria-pressed={isSelected}
                      onMouseEnter={() => setHovered(name)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(name)}
                      onBlur={() => setHovered(null)}
                      onClick={() => toggleProvince(name)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          toggleProvince(name);
                        } else if (event.key === "Escape") {
                          setHovered(null);
                          setSelected(null);
                        }
                      }}
                    >
                      <title>{name}</title>
                    </path>
                  );
                })}
                {provinceGeometry.paths.map(({ name, labelX, labelY }) => (
                  <text
                    key={`label-${name}`}
                    x={labelX}
                    y={labelY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="netherlands-map__province-label"
                    aria-hidden="true"
                  >
                    {name}
                  </text>
                ))}
              </svg>
              <div className="netherlands-map__map-note">
                <span className="netherlands-map__swatch" aria-hidden="true" />
                Provincies — geen servicegebied
              </div>
            </div>

            <div className="netherlands-map__info" aria-live="polite" aria-atomic="true">
              {displayProvince ? (
                <div className="netherlands-map__info-content">
                  <div>
                    <strong>{displayProvince}</strong>
                    <span>provincie</span>
                  </div>
                  <p>Er zijn nog geen dienstverleners beschikbaar.</p>
                </div>
              ) : (
                <p>Klik op een provincie om deze te bekijken.</p>
              )}
            </div>
          </div>

          <details className="netherlands-map__province-panel">
            <summary>Toon alle 12 provincies</summary>
            <div className="netherlands-map__province-content">
              <h3>Provincies</h3>
              <p className="netherlands-map__list-note">
                Selecteer een provincie om deze op de kaart te markeren.
              </p>
              <ul className="netherlands-map__province-list">
                {PROVINCES.map((province) => (
                  <li key={province}>
                    <button
                      type="button"
                      className="netherlands-map__province-button"
                      aria-pressed={selectedRegion === province || selected === province}
                      onMouseEnter={() => setHovered(province)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(province)}
                      onBlur={() => setHovered(null)}
                      onClick={() => toggleProvince(province)}
                    >
                      <span>{province}</span>
                      <span className="netherlands-map__province-mark" aria-hidden="true">
                        {activeProvince === province ? "✓" : "+"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="netherlands-map__availability">
                De kaart toont provinciegrenzen. Beschikbaarheid van dienstverleners is nog niet bekend.
              </p>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}