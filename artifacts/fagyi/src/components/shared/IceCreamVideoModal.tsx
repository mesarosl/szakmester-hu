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

  // Pre-load image
  useEffect(() => {
    if (!imageUrl) return;
    const img = new Image();
    img.src = imageUrl;
    imgRef.current = img;
  }, [imageUrl]);

  useEffect(() => {
    if (!open) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctxRaw = canvas.getContext("2d");
    if (!ctxRaw) return;
    const ctx: CanvasRenderingContext2D = ctxRaw;

    const W = (canvas.width = 480);
    const H = (canvas.height = 480);

    const sc1 = flavor.scoopColor.length === 7 ? flavor.scoopColor : "#f9a8d4";
    const sc2 = (flavor.scoopColor2 && flavor.scoopColor2.length === 7) ? flavor.scoopColor2 : sc1;

    function hexToRgb(hex: string) {
      return {
        r: parseInt(hex.slice(1, 3), 16) || 200,
        g: parseInt(hex.slice(3, 5), 16) || 150,
        b: parseInt(hex.slice(5, 7), 16) || 200,
      };
    }
    const rgb1 = hexToRgb(sc1);
    const rgb2 = hexToRgb(sc2);

    // Sparkle particles
    const particles: Array<{
      x: number; y: number; vx: number; vy: number;
      size: number; life: number; maxLife: number; color: string;
    }> = [];

    function spawnParticle() {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.4 + Math.random() * 1.0;
      const colors = [sc1, sc2, "#ffffff", "#fde68a", "#fecdd3"];
      particles.push({
        x: W / 2 + (Math.random() - 0.5) * 140,
        y: H / 2 + (Math.random() - 0.5) * 100,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        size: 3 + Math.random() * 4,
        life: 0,
        maxLife: 90 + Math.random() * 90,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    function render(ts: number) {
      if (!startRef.current) startRef.current = ts;
      const elapsed = (ts - startRef.current) / 1000;
      // Full Y-axis rotation every 5 seconds
      const angle = (elapsed % 5) / 5 * Math.PI * 2;
      const progress = (elapsed % 5) / 5;

      ctx.clearRect(0, 0, W, H);

      // Background gradient
      const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.75);
      bgGrad.addColorStop(0, `rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.4)`);
      bgGrad.addColorStop(0.5, `rgba(${rgb1.r},${rgb1.g},${rgb1.b},0.2)`);
      bgGrad.addColorStop(1, "rgba(8,8,8,0.97)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Orbiting ellipses
      for (let i = 0; i < 3; i++) {
        const a = elapsed * 0.35 + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.ellipse(W / 2, H / 2 + 5, 190 + i * 8, 50 + i * 5, a, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb1.r},${rgb1.g},${rgb1.b},${0.08 + i * 0.04})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Particles
      if (Math.random() < 0.10) spawnParticle();
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.life++;
        const alpha = 1 - p.life / p.maxLife;
        if (alpha <= 0) { particles.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(alpha * 200).toString(16).padStart(2, "0");
        ctx.fill();
      }

      const img = imgRef.current;
      const imgSize = 280;
      const halfSize = imgSize / 2;

      // Y-axis rotation: cosine of angle gives the apparent width
      const cosA = Math.cos(angle);
      const isFront = cosA >= 0;
      const apparentWidth = Math.abs(cosA) * imgSize;

      // Bob up/down slightly
      const bobY = Math.sin(elapsed * 1.2) * 10;
      const cx = W / 2;
      const cy = H / 2 + bobY;

      // Glow ring behind
      const glowGrad = ctx.createRadialGradient(cx, cy, halfSize * 0.3, cx, cy, halfSize * 1.4);
      glowGrad.addColorStop(0, `rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.25)`);
      glowGrad.addColorStop(1, "transparent");
      ctx.beginPath();
      ctx.ellipse(cx, cy, halfSize * 1.4, halfSize * 1.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = glowGrad;
      ctx.fill();

      // Draw the coin-flip: squish along X axis
      ctx.save();
      ctx.translate(cx, cy);

      if (img && img.complete && img.naturalWidth > 0) {
        if (isFront) {
          // Front face: draw image squished
          ctx.save();
          ctx.scale(Math.abs(cosA), 1);
          ctx.beginPath();
          ctx.arc(0, 0, halfSize, 0, Math.PI * 2);
          ctx.clip();
          ctx.shadowColor = `rgba(${rgb1.r},${rgb1.g},${rgb1.b},0.5)`;
          ctx.shadowBlur = 20;
          ctx.drawImage(img, -halfSize, -halfSize, imgSize, imgSize);
          ctx.restore();
        } else {
          // Back face: mirror-squished colored disc
          ctx.save();
          ctx.scale(Math.abs(cosA), 1);
          const backGrad = ctx.createRadialGradient(-halfSize * 0.2, -halfSize * 0.2, 0, 0, 0, halfSize);
          backGrad.addColorStop(0, sc2);
          backGrad.addColorStop(1, sc1);
          ctx.beginPath();
          ctx.arc(0, 0, halfSize, 0, Math.PI * 2);
          ctx.fillStyle = backGrad;
          ctx.fill();
          // Ingredient emoji on back face
          ctx.font = `${60 * Math.abs(cosA)}px serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(flavor.ingredientEmoji, 0, 0);
          ctx.restore();
        }
      } else {
        // Fallback: spinning emoji disc
        ctx.save();
        ctx.scale(Math.abs(cosA), 1);
        const fbGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, halfSize);
        fbGrad.addColorStop(0, sc2);
        fbGrad.addColorStop(1, sc1);
        ctx.beginPath();
        ctx.arc(0, 0, halfSize, 0, Math.PI * 2);
        ctx.fillStyle = fbGrad;
        ctx.fill();
        ctx.font = `${80 * Math.abs(cosA)}px serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(flavor.ingredientEmoji, 0, 0);
        ctx.restore();
      }

      // Rim highlight on visible edge (perspective line)
      if (apparentWidth > 4) {
        const edgeX = (isFront ? 1 : -1) * halfSize * Math.abs(cosA);
        const rimGrad = ctx.createLinearGradient(edgeX - 6, -halfSize, edgeX + 6, halfSize);
        rimGrad.addColorStop(0, `rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.0)`);
        rimGrad.addColorStop(0.5, `rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.8)`);
        rimGrad.addColorStop(1, `rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.0)`);
        ctx.fillStyle = rimGrad;
        ctx.fillRect(edgeX - 5, -halfSize, 10, imgSize);
      }

      ctx.restore();

      // Border ring around the disc
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(Math.abs(cosA), 1);
      ctx.beginPath();
      ctx.arc(0, 0, halfSize + 3, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgb2.r},${rgb2.g},${rgb2.b},0.7)`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      // Sparkles orbiting
      for (let s = 0; s < 8; s++) {
        const sa = elapsed * 1.1 + (s * Math.PI * 2) / 8;
        const sr = 158 + Math.sin(elapsed * 1.8 + s) * 14;
        const sx = W / 2 + Math.cos(sa) * sr;
        const sy = H / 2 + Math.sin(sa) * sr * 0.42 + bobY * 0.3;
        ctx.globalAlpha = 0.3 + Math.sin(elapsed * 2.5 + s * 1.3) * 0.22;
        ctx.font = "12px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(["✨", "⭐", "💫", "🌟", "✦", "❄️", "·", "°"][s], sx, sy);
        ctx.globalAlpha = 1;
      }

      // Progress bar
      const barW = W - 60;
      const barY = H - 20;
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.beginPath();
      ctx.roundRect(30, barY, barW, 4, 2);
      ctx.fill();
      const pGrad = ctx.createLinearGradient(30, 0, 30 + barW, 0);
      pGrad.addColorStop(0, sc2);
      pGrad.addColorStop(1, sc1);
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(30, barY, barW * progress, 4, 2);
      ctx.fill();

      rafRef.current = requestAnimationFrame(render);
    }

    startRef.current = 0;
    rafRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafRef.current);
  }, [open, flavor, imageUrl]);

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
        <canvas ref={canvasRef} className="w-full block" style={{ aspectRatio: "1/1" }} />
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
