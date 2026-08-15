/**
 * Shared components for the Fachmeister admin — mirrors szakmester admin exactly
 */
import { useRef, useState } from "react";

export function UploadButton({
  label,
  onUpload,
  multiple = false,
  size = "md",
}: {
  label: string;
  onUpload: (files: File[]) => Promise<void>;
  multiple?: boolean;
  size?: "sm" | "md";
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function handle(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setBusy(true);
    try {
      await onUpload(files);
      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  const cls = size === "sm"
    ? "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition-all disabled:opacity-50"
    : "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all disabled:opacity-50";

  return (
    <>
      <input ref={ref} type="file" accept="image/*" multiple={multiple} className="hidden" onChange={handle} />
      <button
        onClick={() => ref.current?.click()}
        disabled={busy}
        className={`${cls} ${done ? "bg-green-50 text-green-700 border-green-200" : "bg-muted text-foreground border-border hover:bg-primary/10 hover:border-primary"}`}
      >
        {busy ? "⏳ Upload..." : done ? "✓ Hochgeladen!" : `📤 ${label}`}
      </button>
    </>
  );
}

export function Spinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

export function Lightbox({ images, index, onClose }: { images: string[]; index: number; onClose: () => void }) {
  const [cur, setCur] = useState(index);
  return (
    <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center" onClick={onClose}>
      <div className="relative max-w-4xl max-h-full p-4" onClick={e => e.stopPropagation()}>
        <img src={images[cur]} alt="" className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl" />
        <div className="flex items-center justify-center gap-3 mt-4">
          {images.length > 1 && images.map((_, i) => (
            <button key={i} onClick={() => setCur(i)}
              className={`w-3 h-3 rounded-full transition-all ${i === cur ? "bg-white scale-125" : "bg-white/40"}`} />
          ))}
        </div>
        <div className="absolute top-2 right-2 flex gap-2">
          <a href={images[cur]} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}
             className="px-3 py-1.5 bg-white/90 text-gray-800 text-xs font-bold rounded-lg hover:bg-white">🔗 Öffnen</a>
          <button onClick={onClose} className="px-3 py-1.5 bg-white/90 text-gray-800 text-xs font-bold rounded-lg hover:bg-white">✕</button>
        </div>
        {images.length > 1 && cur > 0 && (
          <button onClick={() => setCur(c => c - 1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl hover:bg-black/70">‹</button>
        )}
        {images.length > 1 && cur < images.length - 1 && (
          <button onClick={() => setCur(c => c + 1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl hover:bg-black/70">›</button>
        )}
      </div>
    </div>
  );
}

export function ImageStrip({ images, onLightbox }: { images: string[]; onLightbox: (i: number) => void }) {
  if (images.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-3 mb-1">
      {images.map((img, i) => (
        <button key={i} onClick={() => onLightbox(i)} className="relative group focus:outline-none">
          <img src={img} alt={`Bild ${i + 1}`}
            className="w-36 h-36 object-cover rounded-xl border-2 border-border group-hover:border-primary transition-all shadow cursor-zoom-in"
            onError={e => { (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='144' height='144'%3E%3Crect width='144' height='144' fill='%23f1f5f9'/%3E%3C/svg%3E"; }} />
          <span className="absolute inset-0 flex items-end justify-center pb-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">🔍 Vergrößern</span>
          </span>
        </button>
      ))}
    </div>
  );
}
