import { useState, useEffect } from "react";
import { Heart } from "lucide-react";

interface LikeButtonProps {
  targetType: "master" | "job" | "seeker";
  targetId: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

async function fetchLikeStatus(targetType: string, targetId: number) {
  const res = await fetch(`${BASE_URL}/api/szakmester/likes/${targetType}/${targetId}`);
  if (!res.ok) return { count: 0, liked: false };
  return res.json() as Promise<{ count: number; liked: boolean }>;
}

async function toggleLike(targetType: string, targetId: number) {
  const res = await fetch(`${BASE_URL}/api/szakmester/likes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ targetType, targetId }),
  });
  if (!res.ok) return null;
  return res.json() as Promise<{ liked: boolean }>;
}

export function LikeButton({ targetType, targetId, className = "", size = "md" }: LikeButtonProps) {
  const [count, setCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLikeStatus(targetType, targetId)
      .then(({ count, liked }) => {
        setCount(count);
        setLiked(liked);
      })
      .catch(() => null);
  }, [targetType, targetId]);

  async function handleClick() {
    if (loading) return;
    setLoading(true);
    const prev = { count, liked };
    setLiked(!liked);
    setCount((c) => c + (liked ? -1 : 1));
    try {
      const result = await toggleLike(targetType, targetId);
      if (result) {
        const fresh = await fetchLikeStatus(targetType, targetId);
        setCount(fresh.count);
        setLiked(fresh.liked);
      } else {
        setLiked(prev.liked);
        setCount(prev.count);
      }
    } catch {
      setLiked(prev.liked);
      setCount(prev.count);
    } finally {
      setLoading(false);
    }
  }

  const sizeClasses = {
    sm: "text-xs gap-1 px-2 py-1",
    md: "text-sm gap-1.5 px-3 py-1.5",
    lg: "text-base gap-2 px-4 py-2",
  };
  const iconSizes = { sm: "w-3.5 h-3.5", md: "w-4 h-4", lg: "w-5 h-5" };

  return (
    <button
      onClick={() => void handleClick()}
      disabled={loading}
      title={liked ? "Gefällt mir nicht mehr" : "Gefällt mir"}
      aria-label={liked ? "Gefällt mir nicht mehr" : "Gefällt mir"}
      className={`inline-flex items-center rounded-full border font-semibold transition-all select-none
        ${sizeClasses[size]}
        ${liked
          ? "bg-red-50 border-red-200 text-red-600 hover:bg-red-100"
          : "bg-white border-gray-200 text-gray-500 hover:bg-red-50 hover:border-red-200 hover:text-red-500"
        }
        ${loading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
        ${className}
      `}
    >
      <Heart
        className={`${iconSizes[size]} transition-transform ${liked ? "fill-current scale-110" : ""}`}
        aria-hidden
      />
      <span>{count}</span>
    </button>
  );
}
