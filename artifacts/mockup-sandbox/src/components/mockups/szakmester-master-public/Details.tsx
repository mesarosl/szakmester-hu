import { useEffect } from "react";
import { Card } from "./Card";
import "./details.css";

const SAMPLE_PHONE = "+36 00 000 0000";
const SVG_NS = "http://www.w3.org/2000/svg";

function addDetail(parent: HTMLElement, className: string, text: string) {
  const node = document.createElement("span");
  node.className = className;
  node.textContent = text;
  parent.append(node);
  return node;
}

function addSampleLogo(monogram: HTMLElement) {
  monogram.classList.add("master-card-details__logo");
  monogram.replaceChildren();
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 66 66");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "MINTA – fiktív céges logó");
  svg.setAttribute("focusable", "false");
  const rect = document.createElementNS(SVG_NS, "rect");
  rect.setAttribute("width", "66");
  rect.setAttribute("height", "66");
  rect.setAttribute("fill", "#17314a");
  const roof = document.createElementNS(SVG_NS, "path");
  roof.setAttribute("d", "M13 29 33 13l20 16");
  roof.setAttribute("fill", "none");
  roof.setAttribute("stroke", "#efa05c");
  roof.setAttribute("stroke-width", "3");
  roof.setAttribute("stroke-linecap", "round");
  roof.setAttribute("stroke-linejoin", "round");
  const body = document.createElementNS(SVG_NS, "path");
  body.setAttribute("d", "M18 29h30v15H18z");
  body.setAttribute("fill", "#f5ead8");
  const door = document.createElementNS(SVG_NS, "path");
  door.setAttribute("d", "M28 35h10v9H28z");
  door.setAttribute("fill", "#c55d2d");
  const label = document.createElementNS(SVG_NS, "text");
  label.setAttribute("x", "33");
  label.setAttribute("y", "57");
  label.setAttribute("fill", "#fff");
  label.setAttribute("font-family", "system-ui, sans-serif");
  label.setAttribute("font-size", "8");
  label.setAttribute("font-weight", "800");
  label.setAttribute("letter-spacing", "1.4");
  label.setAttribute("text-anchor", "middle");
  label.textContent = "MINTA";
  svg.append(rect, roof, body, door, label);
  monogram.append(svg);
}

export function Details() {
  useEffect(() => {
    const article = document.querySelector<HTMLElement>(".master-details-preview .hu-master-card");
    const body = article?.querySelector<HTMLElement>(".hu-master-card__copy");
    if (!article || !body || body.dataset.detailsAdded) return;
    body.dataset.detailsAdded = "true";
    article.classList.add("hu-master-card--details");
    const monogram = article.querySelector<HTMLElement>(".hu-master-card__monogram");
    if (monogram) addSampleLogo(monogram);

    const badge = body.querySelector(".hu-master-card__badge");
    const name = body.querySelector(".hu-master-card__name");
    const meta = body.querySelector<HTMLElement>(".hu-master-card__meta");
    if (meta) meta.textContent = "Budapest";

    const categories = document.createElement("div");
    categories.className = "master-card-details__categories";
    addDetail(categories, "master-card-details__label", "KATEGÓRIA");
    const mainCategory = document.createElement("div");
    mainCategory.className = "master-card-details__main-category";
    mainCategory.textContent = "Víz-, gáz- és fűtésszerelő";
    categories.append(mainCategory);
    addDetail(categories, "master-card-details__label master-card-details__label--sub", "ALKATEGÓRIÁK");
    const subcategories = document.createElement("div");
    subcategories.className = "master-card-details__subcategories";
    ["Csaptelep javítása", "Fűtési rendszer karbantartása"].forEach((label) => {
      addDetail(subcategories, "master-card-details__chip", label);
    });
    categories.append(subcategories);

    const phone = document.createElement("a");
    phone.className = "master-card-details__phone";
    phone.href = "tel:+36000000000";
    phone.setAttribute("aria-label", `Minta telefonszám: ${SAMPLE_PHONE}`);
    phone.textContent = SAMPLE_PHONE;
    phone.addEventListener("click", (event) => event.preventDefault());

    const place = document.createElement("div");
    place.className = "master-card-details__place";
    addDetail(place, "master-card-details__address", "1111 · Minta utca 12.");

    const link = body.querySelector(".hu-master-card__link");
    const summary = body.querySelector(".hu-master-card__summary");
    if (link) {
      body.insertBefore(categories, link);
      body.insertBefore(phone, link);
      body.insertBefore(place, link);
    }
    if (summary && badge) body.insertBefore(categories, summary);
  }, []);

  return (
    <div className="master-details-preview">
      <Card />
    </div>
  );
}
