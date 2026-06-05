import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Recipe } from "@workspace/api-client-react";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "@fagyi_favorites";

interface FavoritesContextValue {
  favorites: Recipe[];
  isFavorite: (slug: string) => boolean;
  toggleFavorite: (recipe: Recipe) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<Recipe[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setFavorites(JSON.parse(raw));
        } catch {
          setFavorites([]);
        }
      }
    });
  }, []);

  const persist = useCallback((updated: Recipe[]) => {
    setFavorites(updated);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
  }, []);

  const isFavorite = useCallback(
    (slug: string) => favorites.some((r) => r.slug === slug),
    [favorites]
  );

  const toggleFavorite = useCallback(
    (recipe: Recipe) => {
      setFavorites((prev) => {
        const exists = prev.some((r) => r.slug === recipe.slug);
        const updated = exists
          ? prev.filter((r) => r.slug !== recipe.slug)
          : [recipe, ...prev];
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
        return updated;
      });
    },
    []
  );

  const value = React.useMemo(
    () => ({ favorites, isFavorite, toggleFavorite }),
    [favorites, isFavorite, toggleFavorite]
  );

  return React.createElement(FavoritesContext.Provider, { value }, children);
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error("useFavorites must be used inside FavoritesProvider");
  }
  return ctx;
}
