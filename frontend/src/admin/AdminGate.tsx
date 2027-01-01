import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Button, StatePanel, dimensions, spacing } from '../design-system';
import type { AdminAccessState } from './useAdminAccess';

export function AdminGate({
  state,
  error,
  retry,
  children,
}: {
  state: AdminAccessState;
  error: string | null;
  retry: () => void;
  children: React.ReactNode;
}) {
  if (state === 'loading') {
    return (
      <View style={styles.wrap}>
        <StatePanel
          variant="loading"
          title="A confirmar permissões…"
          body="A validar a tua conta administrativa."
        />
      </View>
    );
  }

  if (state === 'denied') {
    return (
      <View style={styles.wrap}>
        <StatePanel
          variant="error"
          title="Acesso restrito"
          body="Esta área está reservada a administradores. Entra com uma conta com papel de administrador."
          action={<Button label="Entrar" onPress={() => router.replace('/login')} />}
        />
      </View>
    );
  }

  if (state === 'error') {
    return (
      <View style={styles.wrap}>
        <StatePanel
          variant="error"
          title="Não foi possível validar o acesso"
          body={error ?? 'Tenta novamente dentro de instantes.'}
          action={<Button label="Tentar novamente" onPress={retry} />}
        />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: dimensions.screenGutter, paddingTop: spacing.md },
});
