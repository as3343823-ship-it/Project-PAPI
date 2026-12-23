/**
 * Ecrã de definição de nova palavra-passe a partir de uma ligação de recuperação.
 */
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

import { useAppAuth } from '../providers/AppAuthProvider';
import { AuthServiceError, isAuthCallbackUrl } from '../services/auth';
import { radii, spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import { useTextScale } from '../hooks/useTextScale';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasAuthCard,
  AtlasButton,
  AtlasTextField,
  AtlasIconButton,
  AtlasInfoBanner,
  AtlasLoading,
} from '../components/atlas';

export function ResetPasswordScreen() {
  const { isPasswordRecovery, handleAuthCallback, completePasswordReset } = useAppAuth();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const [callbackReady, setCallbackReady] = useState(false);
  const [callbackError, setCallbackError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const handled = useRef(new Set<string>());

  useEffect(() => {
    let active = true;
    const accept = async (url: string) => {
      if (handled.current.has(url)) return;
      if (!isAuthCallbackUrl(url)) {
        if (active) {
          setCallbackError(
            'A ligação de recuperação é inválida ou expirou. Pede uma nova ligação.',
          );
        }
        return;
      }
      handled.current.add(url);
      try {
        await handleAuthCallback(url, true);
        if (active) {
          setCallbackReady(true);
          setCallbackError(null);
        }
      } catch (callbackError) {
        if (active) {
          setCallbackError(
            callbackError instanceof AuthServiceError
              ? callbackError.message
              : 'A ligação de recuperação é inválida ou expirou. Pede uma nova ligação.',
          );
        }
      }
    };
    const subscription = Linking.addEventListener('url', ({ url }) => void accept(url));
    void Linking.getInitialURL().then((url) => {
      if (url) void accept(url);
      else if (active && isPasswordRecovery) {
        setCallbackReady(true);
        setCallbackError(null);
      } else if (active) {
        setCallbackError('Abre a ligação de recuperação enviada para o teu e-mail.');
      }
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, [handleAuthCallback, isPasswordRecovery]);

  const submit = async () => {
    if (submitting) return;
    setError(null);
    if (password.length < 8) {
      setError('A palavra-passe deve ter, pelo menos, 8 caracteres.');
      return;
    }
    if (password !== confirmation) {
      setError('As palavras-passe não coincidem.');
      return;
    }
    setSubmitting(true);
    try {
      await completePasswordReset(password);
      router.replace('/');
    } catch (resetError) {
      setError(
        resetError instanceof AuthServiceError
          ? resetError.message
          : 'Não foi possível actualizar a palavra-passe. Pede uma nova ligação.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/login');
  };

  return (
    <AtlasScreen>
      <AtlasHeader
        overline="Segurança"
        title="Nova palavra-passe"
        left={
          <AtlasIconButton
            icon="arrow-back"
            accessibilityLabel="Voltar"
            onPress={goBack}
            tone="ghost"
          />
        }
        subtitle="Escolhe uma palavra-passe nova para a tua conta."
      />

      <View style={styles.body}>
        <AtlasAuthCard>
          <View style={styles.form}>
            {callbackError ? (
              <AtlasInfoBanner tone="danger" style={styles.inlineBanner}>
                <View style={styles.errorRow}>
                  <Ionicons name="alert-circle-outline" size={20} color={c.danger} />
                  <Text style={[styles.errorText, scaled(14, 20)]}>{callbackError}</Text>
                </View>
                <AtlasButton
                  label="Pedir nova ligação"
                  variant="secondary"
                  onPress={() => router.push('/recuperar')}
                  style={styles.fullButton}
                />
              </AtlasInfoBanner>
            ) : callbackReady ? (
              <>
                <AtlasTextField
                  label="Nova palavra-passe"
                  placeholder="Mínimo 8 caracteres"
                  secureTextEntry
                  autoFocus
                  value={password}
                  onChangeText={setPassword}
                  leading={
                    <Ionicons name="lock-closed-outline" size={18} color={c.textSecondary} />
                  }
                />
                <AtlasTextField
                  label="Confirmar palavra-passe"
                  placeholder="Repete a palavra-passe"
                  secureTextEntry
                  value={confirmation}
                  onChangeText={setConfirmation}
                  error={error}
                  leading={
                    <Ionicons name="lock-closed-outline" size={18} color={c.textSecondary} />
                  }
                />
                <AtlasButton
                  label={submitting ? 'A actualizar…' : 'Actualizar palavra-passe'}
                  onPress={submit}
                  disabled={submitting}
                  variant="primary"
                  leading={
                    <Ionicons name="checkmark-circle-outline" size={18} color={c.onPrimary} />
                  }
                  style={styles.fullButton}
                />
              </>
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
    inlineBanner: {
      marginHorizontal: 0,
      marginBottom: 0,
      padding: spacing.md,
      borderRadius: radii.md,
      gap: spacing.sm,
    },
    errorRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.sm,
    },
    errorText: {
      flex: 1,
      color: c.danger,
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
    },
    loading: { minHeight: 120 },
    fullButton: { width: '100%' },
  });
