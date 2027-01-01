import { Stack, usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../state/AppContext';
import { AppAuthProvider, useAppAuth } from '../providers/AppAuthProvider';
import { ThemeProvider } from '../hooks/useTheme';
import { TextScaleProvider } from '../hooks/useTextScale';
import { ReducedMotionProvider, useReducedMotion } from '../design-system/useReducedMotion';

/** Rotas públicas que não requerem autenticação. */
const PUBLIC_ROUTES = new Set([
  '/login',
  '/registo',
  '/recuperar',
  '/redefinir-palavra-passe',
  '/auth/callback',
]);

/**
 * Guarda de navegação: a aplicação começa sempre pelo Login. Rotas privadas
 * são protegidas e redirecionam para /login quando não há sessão ativa.
 */
function AuthGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useAppAuth();

  useEffect(() => {
    // Enquanto a sessão ainda está a ser resolvida, não redirecionamos (evita
    // piscar do ecrã de login antes de saber se existe sessão válida).
    if (status === 'loading') return;

    const currentPath = pathname ?? '';
    const isPublicRoute = PUBLIC_ROUTES.has(currentPath);

    if (status === 'signed_out' && !isPublicRoute) {
      router.replace('/login');
      return;
    }

    // Se houver sessão válida e o utilizador aterrou numa rota pública de
    // auth (login/registo), leva-o para o início da aplicação.
    if (status === 'signed_in' && isPublicRoute && currentPath !== '/auth/callback') {
      router.replace('/');
    }
  }, [pathname, status, router]);

  return null;
}

function RootNavigator() {
  const reducedMotion = useReducedMotion();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: reducedMotion ? 'none' : 'slide_from_right',
        gestureEnabled: !reducedMotion,
        contentStyle: { backgroundColor: 'transparent' },
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ReducedMotionProvider>
        <AppAuthProvider>
          <AuthGuard />
          <ThemeProvider>
            <TextScaleProvider>
              <AppProvider>
                <RootNavigator />
              </AppProvider>
            </TextScaleProvider>
          </ThemeProvider>
        </AppAuthProvider>
      </ReducedMotionProvider>
    </SafeAreaProvider>
  );
}
