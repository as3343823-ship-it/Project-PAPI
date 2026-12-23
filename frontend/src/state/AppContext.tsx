import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAppAuth } from '../providers/AppAuthProvider';
import { addFavorite, fetchFavorites, removeFavorite } from '../services/userData';

type AppState = {
  favorites: string[];
  toggleFavorite: (id: string) => void;
};

const AppContext = createContext<AppState | null>(null);

/**
 * Estado global do caderno pessoal (favoritos). Vive fora de `screens.tsx`
 * para que os ecrãs possam consumi-lo sem criar ciclos de `require`.
 */
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [favoritesState, setFavoritesState] = useState<{ status: string; ids: string[] }>({
    status: 'loading',
    ids: [],
  });
  const { status } = useAppAuth();

  useEffect(() => {
    if (status !== 'signed_in') return;
    let cancelled = false;
    fetchFavorites()
      .then((items) => {
        if (!cancelled) {
          setFavoritesState({ status: 'signed_in', ids: items.map((item) => item.bird_id) });
        }
      })
      .catch(() => {
        // Falha de rede — mantém a lista local vazia.
      });
    return () => {
      cancelled = true;
    };
  }, [status]);

  const favorites = useMemo(
    () =>
      status === 'signed_in' && favoritesState.status === 'signed_in'
        ? favoritesState.ids
        : [],
    [favoritesState.ids, favoritesState.status, status],
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      const wasFavorite = favorites.includes(id);
      const next = wasFavorite ? favorites.filter((item) => item !== id) : [...favorites, id];
      setFavoritesState({ status: 'signed_in', ids: next });
      if (status === 'signed_in') {
        void (wasFavorite ? removeFavorite(id) : addFavorite(id));
      }
    },
    [favorites, status],
  );

  const value = useMemo(() => ({ favorites, toggleFavorite }), [favorites, toggleFavorite]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const state = useContext(AppContext);
  if (!state) throw new Error('AppProvider is missing from the root layout.');
  return state;
}
