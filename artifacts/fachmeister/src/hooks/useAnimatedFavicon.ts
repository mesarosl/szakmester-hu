import { useEffect } from "react";

const LETTERS = Array.from("FACHMEISTER");
const SIZE = 64;

function renderLetter(letter: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.font = "900 54px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#0f1f4a";
  ctx.strokeText(letter, SIZE / 2, SIZE / 2 + 3);
  ctx.fillStyle = "#f97316";
  ctx.fillText(letter, SIZE / 2, SIZE / 2 + 3);
  return canvas.toDataURL("image/png");
}

export function useAnimatedFavicon() {
  useEffect(() => {
    const existing = document.querySelectorAll<HTMLLinkElement>(
      "link[rel='icon'], link[rel='shortcut icon']",
    );
    existing.forEach((el) => el.remove());
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    document.head.appendChild(link);

    let index = 0;
    const showLetter = () => {
      const image = renderLetter(LETTERS[index]);
      if (image) link.href = image;
    };
    showLetter();
    const timer = window.setInterval(() => {
      index = (index + 1) % LETTERS.length;
      showLetter();
    }, 1200);
    return () => {
      window.clearInterval(timer);
      link.remove();
    };
  }, []);
}