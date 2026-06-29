import { useEffect } from "react";

const LETTERS = ["S", "Z", "A", "K", "M", "E", "S", "T", "E", "R"];
const BG_COLOR = "#f97316";
const TEXT_COLOR = "#ffffff";
const SIZE = 64;
const FLIP_DURATION = 150;
const HOLD_DURATION = 850;

function drawLetter(ctx: CanvasRenderingContext2D, letter: string, scaleY = 1) {
  ctx.clearRect(0, 0, SIZE, SIZE);

  ctx.save();
  ctx.translate(SIZE / 2, SIZE / 2);
  ctx.scale(1, scaleY);
  ctx.translate(-SIZE / 2, -SIZE / 2);

  const radius = 12;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(SIZE - radius, 0);
  ctx.quadraticCurveTo(SIZE, 0, SIZE, radius);
  ctx.lineTo(SIZE, SIZE - radius);
  ctx.quadraticCurveTo(SIZE, SIZE, SIZE - radius, SIZE);
  ctx.lineTo(radius, SIZE);
  ctx.quadraticCurveTo(0, SIZE, 0, SIZE - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.fillStyle = BG_COLOR;
  ctx.fill();

  ctx.font = `bold 38px 'Arial Black', Arial, sans-serif`;
  ctx.fillStyle = TEXT_COLOR;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter, SIZE / 2, SIZE / 2 + 2);

  ctx.restore();
}

function setFavicon(dataUrl: string) {
  document.querySelectorAll<HTMLLinkElement>("link[rel~='icon'], link[rel='shortcut icon']").forEach(el => el.remove());
  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/png";
  link.href = dataUrl;
  document.head.appendChild(link);
}

export function useAnimatedFavicon() {
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let index = 0;
    let animFrame: number | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;

    function flip(fromLetter: string, toLetter: string, onDone: () => void) {
      const start = performance.now();

      function step(now: number) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / FLIP_DURATION, 1);

        if (progress < 0.5) {
          const scaleY = 1 - progress * 2;
          drawLetter(ctx!, fromLetter, Math.max(scaleY, 0));
        } else {
          const scaleY = (progress - 0.5) * 2;
          drawLetter(ctx!, toLetter, scaleY);
        }

        setFavicon(canvas.toDataURL("image/png"));

        if (progress < 1) {
          animFrame = requestAnimationFrame(step);
        } else {
          drawLetter(ctx!, toLetter, 1);
          setFavicon(canvas.toDataURL("image/png"));
          onDone();
        }
      }

      animFrame = requestAnimationFrame(step);
    }

    function showNext() {
      const fromLetter = LETTERS[index % LETTERS.length];
      index = (index + 1) % LETTERS.length;
      const toLetter = LETTERS[index];

      flip(fromLetter, toLetter, () => {
        timer = setTimeout(showNext, HOLD_DURATION);
      });
    }

    drawLetter(ctx, LETTERS[0], 1);
    setFavicon(canvas.toDataURL("image/png"));

    timer = setTimeout(showNext, HOLD_DURATION);

    return () => {
      if (timer) clearTimeout(timer);
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, []);
}
