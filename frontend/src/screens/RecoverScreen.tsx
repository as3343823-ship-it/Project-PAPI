/**
 * Ecrã de recuperação de palavra-passe.
 *
 * Preserva a lógica de recuperação (Supabase Auth) e usa os tokens semânticos
 * do tema activo.
 */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../providers/AppAuthProvider';
import { isValidEmail } from '../services/authFlow.mjs';
import { AuthServiceError } from '../services/auth';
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
} from '../components/atlas';

export function RecoverScreen() {
  const { status, resetPassword } = useAppAuth();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === 'signed_in') router.replace('/');
  }, [status]);

  const submit = async () => {
    if (submitting) return;
    setError(null);
    if (!isValidEmail(email)) {
      setError('Introduz o endereço de correio eletrónico válido.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (error) {
      setError(
        error instanceof AuthServiceError
          ? error.message
          : 'Não foi possível enviar a ligação. Tenta novamente.',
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
        overline="Recuperação"
        title="Redefinir palavra-passe"
        left={
          <AtlasIconButton
            icon="arrow-back"
            accessibilityLabel="Voltar"
            onPress={goBack}
            tone="ghost"
          />
        }
        subtitle="Indica o e-mail associado à conta e enviamos uma ligação segura de recuperação."
      />

      <View style={styles.body}>
        <AtlasAuthCard>
          <View style={styles.form}>
            <AtlasInfoBanner style={styles.infoBanner}>
              <View style={styles.infoRow}>
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color={c.accentText}
                />
                <View style={styles.infoCopy}>
                  <Text style={[styles.infoTitle, scaled(15, 21)]}>A ligação pode expirar</Text>
                  <Text style={[styles.infoBody, scaled(13, 19)]}>
                    Verifica também a pasta de spam antes de pedires uma nova ligação.
                  </Text>
                </View>
              </View>
            </AtlasInfoBanner>

            <AtlasTextField
              label="E-mail"
              placeholder="nome@exemplo.com"
              keyboardType="email-address"
              autoFocus
              value={email}
              onChangeText={setEmail}
              error={error}
              leading={<Ionicons name="mail-outline" size={18} color={c.textSecondary} />}
            />

            {sent ? (
              <AtlasInfoBanner tone="warm" style={styles.infoBanner}>
                <Text style={[styles.sentText, scaled(13, 19)]}>
                  Se existir uma conta para {email}, receberás uma ligação de recuperação.
                </Text>
              </AtlasInfoBanner>
            ) : null}

            <AtlasButton
              label={submitting ? 'A enviar…' : 'Enviar ligação'}
              onPress={submit}
              disabled={submitting}
              variant="primary"
              leading={<Ionicons name="send-outline" size={18} color={c.onPrimary} />}
              style={styles.fullButton}
            />
            <AtlasButton
              label="Voltar ao login"
              onPress={() => router.push('/login')}
              variant="ghost"
              style={styles.fullButton}
            />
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
    infoBanner: {
      marginHorizontal: 0,
      marginBottom: 0,
      padding: spacing.md,
      borderRadius: radii.md,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.sm,
    },
    infoCopy: { flex: 1, minWidth: 0 },
    infoTitle: {
      color: c.ink,
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
    },
    infoBody: {
      color: c.textSecondary,
      fontFamily: typography.family.ui,
      marginTop: 2,
    },
    sentText: {
      color: c.ink,
      fontFamily: typography.family.ui,
    },
    fullButton: { width: '100%' },
  });
