import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../screens';
import { AppAuthProvider, useAppAuth } from '../providers/AppAuthProvider';
import { ThemeProvider } from '../hooks/useTheme';
import { useReducedMotion } from '../components/motion';
import { useEffect } from 'react';
import { useRouter } from 'expo-router';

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
 *
 * Este componente vive dentro do AppAuthProvider, pelo pode consumir
 * useAppAuth em segurança.
 */
function AuthGuard() {
  const router = useRouter();
  const { status } = useAppAuth();

  useEffect(() => {
    // Enquanto a sessão ainda está a ser resolvida, não redirecionamos (evita
    // piscar do ecrã de login antes de saber se existe sessão válida).
    if (status === 'loading') return;

    const currentPath = (router as any).pathname;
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
  }, [status, router]);

  return null;
}

export default function RootLayout() {
  const reducedMotion = useReducedMotion();

  return (
    <SafeAreaProvider>
      <AppAuthProvider>
        <AuthGuard />
        <ThemeProvider>
          <AppProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: reducedMotion ? 'none' : 'slide_from_right',
                gestureEnabled: !reducedMotion,
              }}
            />
          </AppProvider>
        </ThemeProvider>
      </AppAuthProvider>
    </SafeAreaProvider>
  );
}
