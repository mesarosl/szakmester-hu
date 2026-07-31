import { useEffect } from "react";

const LETTERS = ["S", "Z", "A", "K", "M", "E", "S", "T", "E", "R"];
const BG_COLOR = "#f97316";
const TEXT_COLOR = "#ffffff";
const SIZE = 64;

function renderFaviconLetter(letter: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Rounded rect background
  const r = 10;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(SIZE - r, 0);
  ctx.quadraticCurveTo(SIZE, 0, SIZE, r);
  ctx.lineTo(SIZE, SIZE - r);
  ctx.quadraticCurveTo(SIZE, SIZE, SIZE - r, SIZE);
  ctx.lineTo(r, SIZE);
  ctx.quadraticCurveTo(0, SIZE, 0, SIZE - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = BG_COLOR;
  ctx.fill();

  // Letter — use simple sans-serif so it always renders
  ctx.font = `bold 44px sans-serif`;
  ctx.fillStyle = TEXT_COLOR;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter, SIZE / 2, SIZE / 2 + 1);

  return canvas.toDataURL("image/png");
}

function applyFavicon(dataUrl: string) {
  // Remove ALL existing icon links
  const existing = document.querySelectorAll<HTMLLinkElement>(
    "link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon']"
  );
  existing.forEach((el) => el.parentNode?.removeChild(el));

  // Create fresh link element
  const link = document.createElement("link");
  link.setAttribute("rel", "icon");
  link.setAttribute("type", "image/png");
  link.setAttribute("href", dataUrl);
  document.head.appendChild(link);
}

export function useAnimatedFavicon() {
  useEffect(() => {
    let index = 0;

    // Draw first letter right away
    applyFavicon(renderFaviconLetter(LETTERS[0]));

    // Simple 1-second interval — no RAF, browsers update favicon reliably at this rate
    const timer = setInterval(() => {
      index = (index + 1) % LETTERS.length;
      applyFavicon(renderFaviconLetter(LETTERS[index]));
    }, 1000);

    return () => clearInterval(timer);
  }, []);
}
