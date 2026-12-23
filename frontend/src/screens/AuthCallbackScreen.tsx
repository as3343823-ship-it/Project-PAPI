/**
 * Tela Callback de autenticação — reconstruída com base no design de referência.
 *
 * Preserva a lógica de validação da ligação OAuth/Supabase e aplica o visual de
 * referência.
 */
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

import { useAppAuth } from '../screens';
import { isAuthCallbackUrl, AuthServiceError } from '../services/auth';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasAuthCard,
  AtlasButton,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

export function AuthCallbackScreen() {
  const { handleAuthCallback } = useAppAuth();
  const [message, setMessage] = useState('A concluir a autenticação…');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handled = useRef(new Set<string>());

  useEffect(() => {
    let active = true;
    const accept = async (url: string) => {
      if (handled.current.has(url)) return;
      if (!isAuthCallbackUrl(url)) {
        if (active) setError('A ligação de autenticação é inválida ou expirou. Pede uma nova ligação.');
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
      else if (active) setError('Não foi encontrada uma ligação de confirmação. Abre o link enviado por e-mail.');
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, [handleAuthCallback]);

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        title="Concluir autenticação"
        left={
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar" style={styles.backWrap}>
            <Ionicons name="arrow-back" size={20} color={atlasColors.ceruleanSky} />
          </TouchableOpacity>
        }
      />

      <AtlasAuthCard style={styles.card}>
        <View style={styles.form}>
          <View style={styles.infoCard}>
            <Ionicons
              name={error ? 'alert-circle-outline' : 'checkmark-circle-outline'}
              size={18}
              color={error ? atlasColors.lightError : atlasColors.ceruleanSky}
            />
            <Text style={[styles.infoText, error && styles.infoTextError]}>
              {error ?? message}
            </Text>
          </View>
          {error ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Ir para o login"
              onPress={() => router.push('/login')}
              style={styles.linkWrap}
            >
              <Text style={styles.linkBold}>Ir para o login</Text>
            </TouchableOpacity>
          ) : completed ? (
            <AtlasButton
              label="Continuar"
              onPress={() => router.replace('/')}
              variant="primary"
              leading={<Ionicons name="arrow-forward" size={18} color={atlasColors.white} />}
              style={styles.fullButton}
            />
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
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLow,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: atlasColors.lightOnSurface,
    lineHeight: 16,
  },
  infoTextError: { color: atlasColors.lightError },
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
