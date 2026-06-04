import { useEffect, useRef } from "react";
import { X, Play } from "lucide-react";

type FlavorInfo = {
  ingredientEmoji: string;
  gradient: string;
  scoopColor: string;
  scoopColor2?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  flavor: FlavorInfo;
  imageUrl: string;
};

export function IceCreamVideoModal({ open, onClose, title, flavor, imageUrl }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctxRaw = canvas.getContext("2d");
    if (!ctxRaw) return;
    const ctx: CanvasRenderingContext2D = ctxRaw;

    const W = (canvas.width = 480);
    const H = (canvas.height = 480);

    const sc1 = flavor.scoopColor;
    const sc2 = flavor.scoopColor2 || flavor.scoopColor;

    function hexToRgb(hex: string) {
      const r = parseInt(hex.slice(1, 3), 16) || 200;
      const g = parseInt(hex.slice(3, 5), 16) || 150;
      const b = parseInt(hex.slice(5, 7), 16) || 200;
      return { r, g, b };
    }
    const rgb1 = hexToRgb(sc1.length === 7 ? sc1 : "#f9a8d4");
    const rgb2 = hexToRgb(sc2.length === 7 ? sc2 : "#fecdd3");

    const particles: Array<{
      x: number; y: number; vx: number; vy: number;
      size: number; life: number; maxLife: number; color: string;
    }> = [];

    function spawnParticle() {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.3 + Math.random() * 1.2;
      const colors = [sc1, sc2, "#ffffff", "#fde68a"];
      particles.push({
        x: W / 2 + (Math.random() - 0.5) * 120,
        y: H / 2 + (Math.random() - 0.5) * 120,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        size: 3 + Math.random() * 5,
        life: 0,
        maxLife: 80 + Math.random() * 80,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    function render(ts: number) {
      if (!startRef.current) startRef.current = ts;
      const elapsed = (ts - startRef.current) / 1000;
      const t = elapsed % 5;
      const progress = t / 5;

      ctx.clearRect(0, 0, W, H);

      const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.75);
      bgGrad.addColorStop(0, `rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.35)`);
      bgGrad.addColorStop(0.6, `rgba(${rgb1.r},${rgb1.g},${rgb1.b},0.15)`);
      bgGrad.addColorStop(1, "rgba(10,10,10,0.95)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < 3; i++) {
        const a = elapsed * 0.4 + (i * Math.PI * 2) / 3;
        const rx = 190 + Math.sin(elapsed * 0.7 + i) * 15;
        const ry = 55 + Math.sin(elapsed * 0.5 + i) * 10;
        ctx.beginPath();
        ctx.ellipse(W / 2, H / 2 + 10, rx, ry, a, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb1.r},${rgb1.g},${rgb1.b},0.12)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      if (Math.random() < 0.12) spawnParticle();
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.life++;
        const alpha = 1 - p.life / p.maxLife;
        if (alpha <= 0) { particles.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        const hex = Math.floor(alpha * 255).toString(16).padStart(2, "0");
        ctx.fillStyle = (p.color.length === 7 ? p.color : "#ffffff") + hex;
        ctx.fill();
      }

      const img = imgRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        const spinAngle = progress * Math.PI * 2;
        const bobY = Math.sin(elapsed * 1.4) * 12;
        const bobX = Math.sin(elapsed * 0.8) * 6;
        const scale = 0.7 + Math.sin(elapsed * 1.1) * 0.04;
        const imgSize = 280;

        ctx.save();
        ctx.translate(W / 2 + bobX, H / 2 + bobY);
        ctx.rotate(spinAngle);
        ctx.scale(scale, scale);

        ctx.shadowColor = `rgba(${rgb1.r},${rgb1.g},${rgb1.b},0.6)`;
        ctx.shadowBlur = 30;

        const half = imgSize / 2;
        ctx.beginPath();
        ctx.arc(0, 0, half, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, -half, -half, imgSize, imgSize);

        ctx.restore();

        ctx.save();
        ctx.translate(W / 2 + bobX, H / 2 + bobY);
        ctx.beginPath();
        ctx.arc(0, 0, imgSize / 2 + 3, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.7)`;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();

        const glowGrad = ctx.createRadialGradient(
          W / 2 + bobX, H / 2 + bobY, imgSize / 2 - 20,
          W / 2 + bobX, H / 2 + bobY, imgSize / 2 + 40
        );
        glowGrad.addColorStop(0, "transparent");
        glowGrad.addColorStop(0.5, `rgba(${rgb1.r},${rgb1.g},${rgb1.b},0.15)`);
        glowGrad.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(W / 2 + bobX, H / 2 + bobY, imgSize / 2 + 40, 0, Math.PI * 2);
        ctx.fillStyle = glowGrad;
        ctx.fill();
      } else {
        ctx.font = "80px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const bobY2 = Math.sin(elapsed * 1.4) * 12;
        ctx.save();
        ctx.translate(W / 2, H / 2 + bobY2);
        ctx.rotate(progress * Math.PI * 2);
        ctx.fillText(flavor.ingredientEmoji, 0, 0);
        ctx.restore();
      }

      for (let s = 0; s < 8; s++) {
        const sa = elapsed * 1.2 + (s * Math.PI * 2) / 8;
        const sr = 155 + Math.sin(elapsed * 2 + s) * 18;
        const sx = W / 2 + Math.cos(sa) * sr;
        const sy = H / 2 + Math.sin(sa) * sr * 0.45;
        const sparkAlpha = 0.35 + Math.sin(elapsed * 3 + s * 1.5) * 0.25;
        ctx.globalAlpha = sparkAlpha;
        ctx.font = "11px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(["✨", "⭐", "💫", "🌟", "✦", "❄️", "·", "°"][s], sx, sy);
        ctx.globalAlpha = 1;
      }

      const barH = 4;
      const barY = H - 20;
      const barX = 30;
      const barW = W - 60;
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 2);
      ctx.fill();

      const pGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      pGrad.addColorStop(0, sc2.length === 7 ? sc2 : "#fecdd3");
      pGrad.addColorStop(1, sc1.length === 7 ? sc1 : "#f9a8d4");
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW * progress, barH, 2);
      ctx.fill();

      rafRef.current = requestAnimationFrame(render);
    }

    startRef.current = 0;
    rafRef.current = requestAnimationFrame(render);

    return () => { cancelAnimationFrame(rafRef.current); };
  }, [open, flavor, imageUrl]);

  useEffect(() => {
    if (!imageUrl) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
    imgRef.current = img;
  }, [imageUrl]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} – videó`}
    >
      <div
        className="relative rounded-3xl overflow-hidden shadow-2xl max-w-sm w-full mx-4"
        style={{ background: "#0a0a0a" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors"
          aria-label="Bezárás"
        >
          <X className="w-4 h-4" />
        </button>

        <canvas
          ref={canvasRef}
          className="w-full block"
          style={{ aspectRatio: "1/1" }}
        />

        <div className="p-4 text-center" style={{ background: "rgba(0,0,0,0.85)" }}>
          <div className="flex items-center justify-center gap-2 mb-1">
            <Play className="w-3.5 h-3.5 fill-white text-white" />
            <p className="text-white font-bold text-base font-serif line-clamp-1">{title}</p>
          </div>
          <p className="text-white/50 text-xs">Fagylalt elkészítési videó · 5 mp · ∞ ismétlés</p>
        </div>
      </div>
    </div>
  );
}
