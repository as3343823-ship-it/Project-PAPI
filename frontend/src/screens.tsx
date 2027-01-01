/**
 * Ponto de entrada de ecrãs e reexportações legadas. Os ecrãs importam
 * directamente os módulos de estado/serviços para evitar ciclos de `require`.
 */
export { AppProvider, useAppState } from './state/AppContext';
export { useCatalogBirds } from './hooks/useCatalogBirds';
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
export { AppFrame, MainScroll } from './components/atlas';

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
