import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { useAppAuth } from './providers/AppAuthProvider';
import { Bird, DEFAULT_BIRDS, loadBirds } from './services/birdCatalog';
import { addFavorite, fetchFavorites, removeFavorite } from './services/userData';
import { AtlasScreen } from './components/atlas';

export { useAppAuth } from './providers/AppAuthProvider';
export {
  UserProfile,
  LearningProgressRecord,
  fetchProfile,
  fetchProgress,
  fetchPreferences,
  savePreferences,
  UserPreferences,
} from './services/userData';
export { checkAdminAccess } from './services/admin';
export type { Bird } from './services/birdCatalog';
export { loadBirdById, DEFAULT_BIRDS } from './services/birdCatalog';
export { GAME_QUESTIONS } from './screens/GameQuestions';

export { LoginScreen } from './screens/LoginScreen';
export { HomeScreen } from './screens/HomeScreen';
export { ExploreScreen } from './screens/ExploreScreen';
export { IdentifyScreen } from './screens/IdentifyScreen';
export { ProfileScreen } from './screens/ProfileScreen';
export { SettingsScreen } from './screens/SettingsScreen';
export { LearnScreen } from './screens/LearnScreen';
export { RegisterScreen } from './screens/RegisterScreen';
export { RecoverScreen } from './screens/RecoverScreen';
export { AuthCallbackScreen } from './screens/AuthCallbackScreen';
export { ResetPasswordScreen } from './screens/ResetPasswordScreen';
export { BirdScreen } from './screens/BirdScreen';
export { FavoritesScreen } from './screens/FavoritesScreen';
export { MiniGamesScreen } from './screens/MiniGamesScreen';

type AppState = {
  favorites: string[];
  toggleFavorite: (id: string) => void;
};

const AppContext = createContext<AppState | null>(null);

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

  const favorites = status === 'signed_in' && favoritesState.status === 'signed_in' ? favoritesState.ids : [];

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

  const value = useMemo(
    () => ({ favorites, toggleFavorite }),
    [favorites, toggleFavorite],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const state = useContext(AppContext);
  if (!state) throw new Error('AppProvider is missing from the root layout.');
  return state;
}

const CATALOG_TIMEOUT_MS = 2500;

export function useCatalogBirds(): {
  birds: Bird[];
  loading: boolean;
  total: number | null;
  source: 'api' | 'local';
  apiStatus: 'fetching' | 'ok' | 'failed';
  offlineMessage: string | null;
  loadMore: () => void;
  loadingMore: boolean;
  refresh: () => void;
} {
  const [page, setPage] = useState(1);
  const [birds, setBirds] = useState<Bird[]>(DEFAULT_BIRDS);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [total, setTotal] = useState<number | null>(null);
  const [source, setSource] = useState<'api' | 'local'>('local');
  const [apiStatus, setApiStatus] = useState<'fetching' | 'ok' | 'failed'>('fetching');
  const [offlineMessage, setOfflineMessage] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const abortLoad = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  }, []);

  const runLoad = useCallback(
    (targetPage: number, append: boolean): Promise<void> => {
      abortLoad();
      const controller = new AbortController();
      controllerRef.current = controller;
      const timeout = setTimeout(() => controller.abort(), CATALOG_TIMEOUT_MS);

      return loadBirds({ page: targetPage, pageSize: 20, signal: controller.signal })
        .then((result) => {
          if (controller.signal.aborted) return;
          clearTimeout(timeout);
          setBirds((current) => (append ? [...current, ...result.items] : result.items));
          setTotal(result.total);
          setSource('api');
          setApiStatus('ok');
          if (!append) setPage(2);
        })
        .catch((error) => {
          if (controller.signal.aborted || error.name === 'AbortError') {
            if (!append) {
              setApiStatus('failed');
              setOfflineMessage(
                'O catálogo online não respondeu a tempo. Está a ver o catálogo de demonstração local.',
              );
            }
            return;
          }
          if (!append) {
            setApiStatus('failed');
            setOfflineMessage('Não foi possível atualizar o catálogo online.');
          }
        })
        .finally(() => {
          if (controller.signal.aborted) return;
          if (!append) setLoading(false);
          controllerRef.current = null;
          clearTimeout(timeout);
        });
    },
    [abortLoad],
  );

  const load = useCallback(
    (targetPage: number, append: boolean): Promise<void> => {
      if (!append) {
        setApiStatus('fetching');
        setOfflineMessage(null);
      }
      return runLoad(targetPage, append);
    },
    [runLoad],
  );

  useEffect(() => {
    void runLoad(1, false);
    return () => {
      abortLoad();
    };
  }, [runLoad, abortLoad]);

  const loadMore = () => {
    if (loadingMore) return;
    setLoadingMore(true);
    load(page, true).finally(() => setLoadingMore(false));
    setPage((current) => current + 1);
  };

  const refresh = () => {
    if (apiStatus === 'fetching') return;
    void load(1, false);
  };

  return { birds, loading, total, source, apiStatus, offlineMessage, loadMore, loadingMore, refresh };
}

export function AppFrame({
  children,
  showNav = true,
  scene = 'page',
}: {
  children: React.ReactNode;
  showNav?: boolean;
  scene?: string;
}) {
  return <AtlasScreen style={{ flex: 1 }}>{children}</AtlasScreen>;
}

export function MainScroll({
  children,
  contentContainerStyle,
}: {
  children: React.ReactNode;
  contentContainerStyle?: object;
}) {
  return (
    <ScrollView
      contentContainerStyle={contentContainerStyle}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}
