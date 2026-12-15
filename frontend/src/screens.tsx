import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Link, router } from 'expo-router';
import * as Linking from 'expo-linking';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { AuthServiceError, isAuthCallbackUrl } from './services/auth';
import { checkAdminAccess } from './services/admin';
import {
  MIN_PASSWORD_LENGTH,
  isValidEmail,
  validateRegistrationInput,
} from './services/authFlow.mjs';
import { useAppAuth } from './providers/AppAuthProvider';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bird, DEFAULT_BIRDS, findBirdByName, loadBirdById, loadBirds } from './services/birdCatalog';
import {
  normalizePredictions,
  uploadImageForClassification,
  type IdentificationResult,
} from './services/aiIdentify';
import {
  LearningProgressRecord,
  UserPreferences,
  UserProfile,
  addFavorite,
  fetchFavorites,
  fetchPreferences,
  fetchProfile,
  fetchProgress,
  removeFavorite,
  savePreferences,
  saveProgress,
} from './services/userData';
import {
  Button,
  InfoCard,
  ModalPanel,
  SearchField,
  StatusTag,
  TextField,
  colors,
  dimensions,
  motion,
  radii,
  shadows,
  spacing,
  typography,
} from './design-system';
import { VerticalGradient } from './components/gradients';
import { HeroScene, NatureScene, type NatureVariant } from './components/nature';
import {
  Reveal,
  SkeletonBlock,
  SkeletonCard,
  SuccessBadge,
  Toast,
  useReducedMotion,
} from './components/motion';
import { SpeciesArt, birdPhotoCredit, conservationVariant, resolveBirdPhoto } from './components/species';
import { FieldGuideText } from './components/FieldGuideText';
import { parseFieldGuide, capitalizeFirstLetter } from './screens/fieldGuideHelpers';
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

type RouteHref =
  | '/'
  | '/explorar'
  | '/identificar'
  | '/aprender'
  | '/perfil'
  | '/favoritos'
  | '/ficha-ave'
  | `/ficha-ave/${string}`
  | '/configuracoes'
  | '/login'
  | '/registo'
  | '/recuperar'
  | '/redefinir-palavra-passe'
  | '/auth/callback'
  | '/admin'
  | '/jogos';

/**
 * Link navegável com estados de pressão.
 */
function PressLink({
  href,
  style,
  accessibilityRole = 'link',
  accessibilityLabel,
  accessibilityState,
  children,
}: {
  href: RouteHref;
  style?: React.ComponentProps<typeof Pressable>['style'];
  accessibilityRole?: 'link' | 'button' | 'tab';
  accessibilityLabel?: string;
  accessibilityState?: React.ComponentProps<typeof Pressable>['accessibilityState'];
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={() => router.push(href)}
      style={style}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
    >
      {children}
    </Pressable>
  );
}

const GAME_QUESTIONS_LOCAL = [
  {
    question: 'Qual destas aves é endémica de Angola?',
    options: ['Papagaio-cinzento', 'Turaco de Angola', 'Águia-pesqueira-africana'],
    answer: 1,
    fact: 'O Turaco de Angola é uma espécie endémica do país.',
  },
  {
    question: 'Que habitat está associado ao Turaco de Angola?',
    options: ['Floresta de galeria', 'Deserto aberto', 'Praia arenosa'],
    answer: 0,
    fact: 'As florestas de galeria acompanham cursos de água e vales.',
  },
  {
    question: 'Qual é uma boa prática ao observar aves?',
    options: ['Aproximar-se do ninho', 'Alimentar a ave', 'Manter distância e não perturbar'],
    answer: 2,
    fact: 'Observar à distância ajuda a proteger as aves e o seu habitat.',
  },
];

const QUIZ_LESSON_ID = 'mini-quiz-campo';

const TURACO_ID =
  DEFAULT_BIRDS.find((bird) => bird.scientific.toLowerCase().includes('tauraco erythrolophus'))?.id ??
  DEFAULT_BIRDS[0]?.id ??
  '';
const EAGLE_ID =
  DEFAULT_BIRDS.find((bird) => bird.scientific.toLowerCase().includes('haliaeetus vocifer'))?.id ??
  DEFAULT_BIRDS[1]?.id ??
  TURACO_ID;

type AppState = {
  favorites: string[];
  toggleFavorite: (id: string) => void;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const { status } = useAppAuth();

  useEffect(() => {
    if (status === 'signed_in') {
      fetchFavorites()
        .then((items) => setFavorites(items.map((item) => item.bird_id)))
        .catch(() => {
          // Falha de rede — mantém a lista local vazia.
        });
    } else if (status === 'signed_out') {
      setFavorites([]);
    }
  }, [status]);

  const toggleFavorite = useCallback(
    (id: string) => {
      setFavorites((current) => {
        const wasFavorite = current.includes(id);
        const next = wasFavorite ? current.filter((item) => item !== id) : [...current, id];
        if (status === 'signed_in') {
          void (wasFavorite ? removeFavorite(id) : addFavorite(id));
        }
        return next;
      });
    },
    [status],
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

  const load = useCallback((targetPage: number, append: boolean): Promise<void> => {
    if (!append) {
      setApiStatus('fetching');
      setOfflineMessage(null);
    }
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
  }, [setBirds, setTotal, setSource, setApiStatus, setOfflineMessage, setPage, setLoading, abortLoad]);

  useEffect(() => {
    void load(1, false);
    return () => {
      abortLoad();
    };
  }, [load, abortLoad]);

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

function normalizeSearchText(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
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

const styles = StyleSheet.create({});
