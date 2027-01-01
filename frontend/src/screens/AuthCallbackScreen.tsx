/**
 * Ecrã de callback de autenticação (ligações OAuth/Supabase).
 */
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

import { useAppAuth } from '../providers/AppAuthProvider';
import { isAuthCallbackUrl, AuthServiceError } from '../services/auth';
import { radii, spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import { useTextScale } from '../hooks/useTextScale';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasAuthCard,
  AtlasButton,
  AtlasIconButton,
  AtlasLoading,
} from '../components/atlas';

export function AuthCallbackScreen() {
  const { handleAuthCallback } = useAppAuth();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const [message, setMessage] = useState('A concluir a autenticação…');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handled = useRef(new Set<string>());

  useEffect(() => {
    let active = true;
    const accept = async (url: string) => {
      if (handled.current.has(url)) return;
      if (!isAuthCallbackUrl(url)) {
        if (active) {
          setError('A ligação de autenticação é inválida ou expirou. Pede uma nova ligação.');
        }
        return;
      }
      handled.current.add(url);
      try {
        await handleAuthCallback(url);
        if (active) {
          setMessage('Autenticação concluída. Já podes continuar para a aplicação.');
          setCompleted(true);
        }
      } catch (callbackError) {
        if (active) {
          setError(
            callbackError instanceof AuthServiceError
              ? callbackError.message
              : 'A ligação de autenticação é inválida ou expirou. Pede uma nova ligação.',
          );
        }
      }
    };
    const subscription = Linking.addEventListener('url', ({ url }) => void accept(url));
    void Linking.getInitialURL().then((url) => {
      if (url) void accept(url);
      else if (active) {
        setError('Não foi encontrada uma ligação de confirmação. Abre o link enviado por e-mail.');
      }
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, [handleAuthCallback]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/login');
  };

  return (
    <AtlasScreen>
      <AtlasHeader
        title="Concluir autenticação"
        left={
          <AtlasIconButton
            icon="arrow-back"
            accessibilityLabel="Voltar"
            onPress={goBack}
            tone="ghost"
          />
        }
      />

      <View style={styles.body}>
        <AtlasAuthCard>
          <View style={styles.form}>
            <View
              style={[
                styles.infoCard,
                {
                  backgroundColor: error ? c.dangerSurface : c.surfaceSubtle,
                  borderColor: error ? c.danger : c.border,
                },
              ]}
            >
              <Ionicons
                name={error ? 'alert-circle-outline' : 'checkmark-circle-outline'}
                size={20}
                color={error ? c.danger : c.accentText}
              />
              <Text
                accessibilityLiveRegion="polite"
                style={[
                  styles.infoText,
                  { color: error ? c.danger : c.ink },
                  scaled(14, 20),
                ]}
              >
                {error ?? message}
              </Text>
            </View>

            {error ? (
              <AtlasButton
                label="Ir para o login"
                onPress={() => router.push('/login')}
                variant="primary"
                style={styles.fullButton}
              />
            ) : completed ? (
              <AtlasButton
                label="Continuar"
                onPress={() => router.replace('/')}
                variant="primary"
                leading={<Ionicons name="arrow-forward" size={18} color={c.onPrimary} />}
                style={styles.fullButton}
              />
            ) : (
              <AtlasLoading message="A validar a ligação…" style={styles.loading} />
            )}
          </View>
        </AtlasAuthCard>
      </View>
    </AtlasScreen>
  );
}

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    body: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.base,
      paddingBottom: spacing.xxl,
      alignItems: 'center',
    },
    form: { gap: spacing.md },
    infoCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radii.md,
      borderWidth: StyleSheet.hairlineWidth,
    },
    infoText: {
      flex: 1,
      fontFamily: typography.family.ui,
    },
    loading: { minHeight: 100 },
    fullButton: { width: '100%' },
  });
