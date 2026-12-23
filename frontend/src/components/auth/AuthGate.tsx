/**
 * Guarda de autenticação para a rota raiz da aplicação.
 *
 * - Enquanto a sessão está a ser resolvida: mostra um ecrã de carregamento
 *   (evita exibir telas internas antes de validar a sessão).
 * - Sem sessão: redireciona para /login (a aplicação começa sempre pelo Login).
 * - Com sessão: renderiza os filhos (ecrã inicial da aplicação).
 */
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAppAuth } from '../../providers/AppAuthProvider';
import { useThemePalette } from '../../design-system/useThemedStyles';

type Props = {
  children: import('react').ReactNode;
};

export function AuthGate({ children }: Props) {
  const { status } = useAppAuth();
  const c = useThemePalette();

  useEffect(() => {
    if (status === 'loading') return;
    if (status === 'signed_out') {
      // A aplicação deve começar sempre pela tela de Login.
      router.replace('/login');
    }
  }, [status]);

  if (status === 'loading') {
    return (
      <View style={[styles.container, { backgroundColor: c.background }]}>
        <ActivityIndicator size="large" color={c.accentText} />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
