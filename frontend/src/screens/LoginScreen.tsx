/**
 * Ecrã de início de sessão.
 *
 * Preserva a autenticação existente (email/password + Google via Supabase) e
 * usa exclusivamente os tokens semânticos do tema activo (claro/escuro).
 */
import React, { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../providers/AppAuthProvider';
import { AuthServiceError } from '../services/auth';
import { validateLoginInput } from '../services/authFlow.mjs';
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

export function LoginScreen() {
  const { status, signIn, signInWithGoogle } = useAppAuth();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [socialError, setSocialError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Se já houver sessão, leva para o início (evita telas internas sem auth).
  useEffect(() => {
    if (status === 'signed_in') router.replace('/');
  }, [status]);

  // Botão voltar do Android: no Login não sai nem contorna a autenticação.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => subscription.remove();
  }, []);

  const submit = async () => {
    if (submitting) return;
    const validation = validateLoginInput(email, password);
    setEmailError(validation.email);
    setPasswordError(validation.password);
    if (validation.email || validation.password) return;
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
    } catch (error) {
      setPasswordError(
        error instanceof AuthServiceError ? error.message : 'Não foi possível entrar. Tenta de novo.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const submitGoogle = async () => {
    if (submitting) return;
    setSocialError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      setSocialError(
        error instanceof AuthServiceError
          ? error.message
          : 'Não foi possível iniciar sessão com Google. Tenta novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
  };

  return (
    <AtlasScreen>
      <AtlasHeader
        overline="Caderno de Campo"
        title="Iniciar Sessão"
        left={
          <AtlasIconButton
            icon="arrow-back"
            accessibilityLabel="Voltar"
            onPress={goBack}
            tone="ghost"
          />
        }
        right={
          <AtlasIconButton
            icon="person-add-outline"
            accessibilityLabel="Criar conta"
            onPress={() => router.push('/registo')}
          />
        }
        subtitle="Sincronize os seus avistamentos e espécies favoritas entre dispositivos."
      />

      <View style={styles.body}>
        <AtlasAuthCard>
          <View style={styles.form}>
            <AtlasTextField
              label="E-mail"
              placeholder="nome@atlas.ao"
              keyboardType="email-address"
              autoFocus
              value={email}
              onChangeText={setEmail}
              error={emailError}
              leading={
                <Ionicons name="mail-outline" size={18} color={c.textSecondary} />
              }
            />
            <AtlasTextField
              label="Palavra-passe"
              placeholder="••••••••"
              secureTextEntry={!passwordVisible}
              value={password}
              onChangeText={setPassword}
              error={passwordError}
              leading={
                <Ionicons name="lock-closed-outline" size={18} color={c.textSecondary} />
              }
              trailing={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    passwordVisible ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'
                  }
                  onPress={() => setPasswordVisible((current) => !current)}
                  hitSlop={4}
                  style={styles.toggleTarget}
                >
                  <Ionicons
                    name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={c.textSecondary}
                  />
                </Pressable>
              }
            />

            <View style={styles.formBetween}>
              <Text style={[styles.mutedSmall, scaled(13, 18)]}>
                Sessão guardada neste dispositivo.
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Esqueceu a palavra-passe"
                onPress={() => router.push('/recuperar')}
                style={styles.linkTarget}
              >
                <Text style={[styles.linkText, scaled(14, 20)]}>Esqueceu a palavra-passe?</Text>
              </Pressable>
            </View>

            <AtlasButton
              label={submitting ? 'A entrar…' : 'Entrar no Atlas'}
              onPress={submit}
              disabled={submitting}
              variant="primary"
              trailing={<Ionicons name="arrow-forward" size={18} color={c.onPrimary} />}
              style={styles.fullButton}
            />

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={[styles.dividerText, scaled(12, 16)]}>OU CONTINUAR COM</Text>
              <View style={styles.dividerLine} />
            </View>

            <AtlasButton
              label={submitting ? 'A ligar…' : 'Google'}
              onPress={submitGoogle}
              disabled={submitting}
              variant="secondary"
              style={styles.fullButton}
            />

            {socialError ? (
              <AtlasInfoBanner tone="danger" style={styles.inlineBanner}>
                <Text style={[styles.errorText, scaled(13, 19)]}>{socialError}</Text>
              </AtlasInfoBanner>
            ) : null}
            {status === 'unavailable' ? (
              <AtlasInfoBanner tone="warm" style={styles.inlineBanner}>
                <Text style={[styles.mutedSmall, scaled(13, 19)]}>
                  A autenticação não está configurada no app. A configurar pelo proprietário.
                </Text>
              </AtlasInfoBanner>
            ) : null}

            <View style={styles.footRow}>
              <Text style={[styles.authFoot, scaled(14, 20)]}>Ainda não tem conta?</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Criar conta"
                onPress={() => router.push('/registo')}
                style={styles.linkTarget}
              >
                <Text style={[styles.linkBold, scaled(14, 20)]}>Criar conta</Text>
              </Pressable>
            </View>
          </View>
        </AtlasAuthCard>

        <Text style={[styles.footerText, scaled(13, 19)]}>
          Guia Ornitológico de Angola · Uso livre em campo
        </Text>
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
      gap: spacing.base,
    },
    toggleTarget: {
      minWidth: 44,
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    form: { gap: spacing.md },
    formBetween: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.xs,
    },
    mutedSmall: {
      color: c.textSecondary,
      fontFamily: typography.family.ui,
      flexShrink: 1,
    },
    linkTarget: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.xs,
    },
    linkText: {
      color: c.accentText,
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textDecorationLine: 'underline',
    },
    fullButton: { width: '100%' },
    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginVertical: spacing.xs,
    },
    dividerLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: c.borderStrong },
    dividerText: {
      color: c.textSecondary,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    inlineBanner: {
      marginHorizontal: 0,
      marginBottom: 0,
      padding: spacing.md,
      borderRadius: radii.md,
    },
    errorText: {
      color: c.danger,
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
    },
    footRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: spacing.xs,
      columnGap: spacing.xs,
    },
    authFoot: {
      color: c.textSecondary,
      textAlign: 'center',
    },
    linkBold: {
      color: c.accentText,
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textDecorationLine: 'underline',
    },
    footerText: {
      color: c.textSecondary,
      textAlign: 'center',
    },
  });
