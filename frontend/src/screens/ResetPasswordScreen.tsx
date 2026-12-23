/**
 * Tela Redefinir palavra-passe — reconstruída com base no design de referência.
 *
 * Preserva a lógica de atualização de palavra-passe via ligação de recuperação
 * e aplica o visual de referência.
 */
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

import { useAppAuth } from '../screens';
import { AuthServiceError, isAuthCallbackUrl } from '../services/auth';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasAuthCard,
  AtlasButton,
  AtlasTextField,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

export function ResetPasswordScreen() {
  const { isPasswordRecovery, handleAuthCallback, completePasswordReset } = useAppAuth();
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
        if (active) setCallbackError('A ligação de recuperação é inválida ou expirou. Pede uma nova ligação.');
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

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="Segurança"
        title="Nova palavra-passe"
        left={
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar" style={styles.backWrap}>
            <Ionicons name="arrow-back" size={20} color={atlasColors.ceruleanSky} />
          </TouchableOpacity>
        }
        subtitle="Escolhe uma palavra-passe nova para a tua conta."
      />

      <AtlasAuthCard style={styles.card}>
        <View style={styles.form}>
          {callbackError ? (
            <View style={styles.errorCard}>
              <Ionicons name="alert-circle-outline" size={18} color={atlasColors.lightError} />
              <Text style={styles.errorText}>{callbackError}</Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Pedir nova ligação"
                onPress={() => router.push('/recuperar')}
                style={styles.linkWrap}
              >
                <Text style={styles.linkBold}>Pedir nova ligação</Text>
              </TouchableOpacity>
            </View>
          ) : callbackReady ? (
            <>
              <AtlasTextField
                label="Nova palavra-passe"
                placeholder="Mínimo 8 caracteres"
                secureTextEntry
                autoFocus
                value={password}
                onChangeText={setPassword}
                leading={<Ionicons name="lock-closed-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />}
              />
              <AtlasTextField
                label="Confirmar palavra-passe"
                placeholder="Repete a palavra-passe"
                secureTextEntry
                value={confirmation}
                onChangeText={setConfirmation}
                error={error}
                leading={<Ionicons name="lock-closed-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />}
              />
              <AtlasButton
                label={submitting ? 'A actualizar…' : 'Actualizar palavra-passe'}
                onPress={submit}
                disabled={submitting}
                variant="primary"
                leading={<Ionicons name="checkmark-circle-outline" size={18} color={atlasColors.white} />}
                style={styles.fullButton}
              />
            </>
          ) : (
            <View style={styles.loading}>
              <Text style={styles.loadingText}>A validar a ligação…</Text>
            </View>
          )}
        </View>
      </AtlasAuthCard>
    </AtlasScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: atlasColors.galleryIvory },
  card: { width: '100%', maxWidth: 340, alignSelf: 'center' },
  form: { gap: 10 },
  backWrap: { padding: 6 },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.dangerSurface,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: atlasColors.lightError,
    lineHeight: 16,
    fontWeight: '600',
  },
  loading: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: { fontSize: 12, color: atlasColors.lightOnSurfaceVariant },
  fullButton: { width: '100%', marginTop: 8 },
  linkWrap: { paddingVertical: 2, paddingHorizontal: 2, marginTop: 8 },
  linkBold: {
    fontSize: 12,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
