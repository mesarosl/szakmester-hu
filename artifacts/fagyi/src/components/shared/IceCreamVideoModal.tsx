import { useEffect, useRef } from "react";
import { X } from "lucide-react";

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
};

export function IceCreamVideoModal({ open, onClose, title, flavor }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (!open) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctxRaw = canvas.getContext("2d");
    if (!ctxRaw) return;
    const ctx: CanvasRenderingContext2D = ctxRaw;

    const W = canvas.width = 480;
    const H = canvas.height = 480;

    const scoopHex = flavor.scoopColor;
    const scoop2Hex = flavor.scoopColor2 || scoopColor;
    const emoji = flavor.ingredientEmoji;

    function hexToRgb(hex: string) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return { r, g, b };
    }

    const sc1 = hexToRgb(scoopHex.length === 7 ? scoopHex : "#f9a8d4");
    const sc2 = hexToRgb(scoop2Hex.length === 7 ? scoop2Hex : "#fecdd3");

    const particles: Array<{ x: number; y: number; vx: number; vy: number; size: number; life: number; maxLife: number; color: string }> = [];
    const sparkleColors = [scoopHex, scoop2Hex, "#ffffff", "#fde68a", "#fecdd3"];

    function spawnParticle() {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.5 + Math.random() * 1.5;
      particles.push({
        x: W / 2 + (Math.random() - 0.5) * 60,
        y: H / 2 + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        size: 2 + Math.random() * 4,
        life: 0,
        maxLife: 60 + Math.random() * 60,
        color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)],
      });
    }

    function drawCone(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number) {
      const coneTop = cy + 10 * scale;
      const coneBot = cy + 90 * scale;
      const coneW = 60 * scale;

      const coneGrad = ctx.createLinearGradient(cx - coneW / 2, coneTop, cx + coneW / 2, coneBot);
      coneGrad.addColorStop(0, "#f59e0b");
      coneGrad.addColorStop(0.5, "#d97706");
      coneGrad.addColorStop(1, "#92400e");

      ctx.beginPath();
      ctx.moveTo(cx, coneBot);
      ctx.lineTo(cx - coneW / 2, coneTop);
      ctx.lineTo(cx + coneW / 2, coneTop);
      ctx.closePath();
      ctx.fillStyle = coneGrad;
      ctx.fill();

      ctx.strokeStyle = "rgba(120,53,15,0.3)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const t = (i + 1) / 6;
        const lineY = coneTop + (coneBot - coneTop) * t;
        const lineW = coneW * (1 - t * 0.8);
        ctx.beginPath();
        ctx.moveTo(cx - lineW / 2, lineY);
        ctx.lineTo(cx + lineW / 2, lineY);
        ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const t = (i + 1) / 5;
        const lineX = cx - coneW / 2 + coneW * t;
        const fracFromEdge = Math.abs(t - 0.5) * 2;
        const lineY1 = coneTop;
        const lineY2 = coneBot - (coneBot - coneTop) * (1 - fracFromEdge) * 0.95;
        ctx.beginPath();
        ctx.moveTo(lineX, lineY1);
        ctx.lineTo(cx - (cx - lineX) * 0.05, lineY2);
        ctx.stroke();
      }

      const rimGrad = ctx.createLinearGradient(cx - coneW / 2, coneTop, cx + coneW / 2, coneTop);
      rimGrad.addColorStop(0, "rgba(251,191,36,0.5)");
      rimGrad.addColorStop(0.5, "rgba(251,191,36,0.9)");
      rimGrad.addColorStop(1, "rgba(251,191,36,0.5)");
      ctx.beginPath();
      ctx.ellipse(cx, coneTop, coneW / 2 + 2, 8 * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = rimGrad;
      ctx.fill();
    }

    function drawScoop(
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      c1: { r: number; g: number; b: number },
      c2: { r: number; g: number; b: number },
      wobble: number
    ) {
      const grad = ctx.createRadialGradient(cx - rx * 0.2, cy - ry * 0.3, rx * 0.1, cx, cy, rx);
      grad.addColorStop(0, `rgba(${c2.r},${c2.g},${c2.b},0.95)`);
      grad.addColorStop(1, `rgba(${c1.r},${c1.g},${c1.b},1)`);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.9 + Math.sin(wobble * 2) * 0.05);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.shadowColor = "rgba(0,0,0,0.15)";
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.ellipse(-rx * 0.15, -ry * 0.25, rx * 0.35, ry * 0.25, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${c2.r},${c2.g},${c2.b},0.5)`;
      ctx.fill();
      ctx.restore();
    }

    function render(ts: number) {
      if (!startRef.current) startRef.current = ts;
      const elapsed = (ts - startRef.current) / 1000;
      const t = elapsed % 5;
      const angle = (t / 5) * Math.PI * 2;

      ctx.clearRect(0, 0, W, H);

      const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.7);
      bgGrad.addColorStop(0, `rgba(${sc2.r},${sc2.g},${sc2.b},0.3)`);
      bgGrad.addColorStop(1, `rgba(${sc1.r},${sc1.g},${sc1.b},0.08)`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < 3; i++) {
        const ringAngle = angle + (i * Math.PI * 2) / 3;
        const rx = 180;
        const ry = 60;
        ctx.beginPath();
        ctx.ellipse(W / 2, H / 2 + 20, rx, ry, ringAngle, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${sc1.r},${sc1.g},${sc1.b},0.12)`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (Math.random() < 0.15) spawnParticle();

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
        const alpha = 1 - p.life / p.maxLife;
        if (alpha <= 0) { particles.splice(i, 1); continue; }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2, "0");
        ctx.fill();
      }

      const bobY = Math.sin(angle * 2) * 8;
      const swingX = Math.sin(angle) * 12;
      const tiltAngle = Math.sin(angle) * 0.12;
      const scale = 1 + Math.sin(angle * 3) * 0.03;

      const cx = W / 2 + swingX;
      const cy = H / 2 + bobY;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tiltAngle);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);

      drawCone(ctx, cx, cy + 30, 1.4);
      drawScoop(ctx, cx + 15, cy - 22, 32, 30, sc1, sc2, angle);
      drawScoop(ctx, cx - 12, cy - 10, 36, 34, sc2, sc1, angle + 1);

      ctx.restore();

      ctx.font = `${52 + Math.sin(angle * 1.5) * 6}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(emoji, W / 2 + swingX * 0.6, H / 2 - 120 + Math.sin(angle * 2 + 1) * 10);

      for (let s = 0; s < 6; s++) {
        const sa = angle * 1.5 + (s * Math.PI * 2) / 6;
        const sr = 140 + Math.sin(angle * 2 + s) * 20;
        const sx = W / 2 + Math.cos(sa) * sr;
        const sy = H / 2 + Math.sin(sa) * sr * 0.4;
        const alpha = 0.4 + Math.sin(angle * 3 + s) * 0.3;
        ctx.font = "14px serif";
        ctx.globalAlpha = alpha;
        ctx.fillText(["✨", "⭐", "💫", "🌟", "✦", "❄️"][s], sx, sy);
        ctx.globalAlpha = 1;
      }

      const barH = 4;
      const barW = W - 60;
      const progress = t / 5;
      ctx.fillStyle = "rgba(0,0,0,0.1)";
      ctx.beginPath();
      ctx.roundRect(30, H - 24, barW, barH, 2);
      ctx.fill();
      const barGrad = ctx.createLinearGradient(30, 0, 30 + barW, 0);
      barGrad.addColorStop(0, `rgb(${sc2.r},${sc2.g},${sc2.b})`);
      barGrad.addColorStop(1, `rgb(${sc1.r},${sc1.g},${sc1.b})`);
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(30, H - 24, barW * progress, barH, 2);
      ctx.fill();

      rafRef.current = requestAnimationFrame(render);
    }

    startRef.current = 0;
    rafRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [open, flavor]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const scoopColor = flavor.scoopColor;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm"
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
          style={{ aspectRatio: "1/1", maxHeight: "70vh", objectFit: "contain" }}
        />

        <div className="p-4 text-center" style={{ background: "rgba(0,0,0,0.8)" }}>
          <p className="text-white font-bold text-base font-serif line-clamp-1">{title}</p>
          <p className="text-white/50 text-xs mt-0.5">Fagylalt elkészítési videó · 5 mp</p>
        </div>
      </div>
    </div>
  );
}
