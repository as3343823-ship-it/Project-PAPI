/**
 * Ecrã de criação de conta.
 *
 * Preserva a lógica de criação de conta (Supabase Auth + metadados) e usa os
 * tokens semânticos do tema activo.
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../providers/AppAuthProvider';
import { validateRegistrationInput } from '../services/authFlow.mjs';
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

export function RegisterScreen() {
  const { status, signUp } = useAppAuth();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [province, setProvince] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pending, setPending] = useState(false);
  const [terms, setTerms] = useState(false);

  useEffect(() => {
    if (status === 'signed_in') router.replace('/');
  }, [status]);

  const submit = async () => {
    if (submitting) return;
    const validationError = validateRegistrationInput({ name, email, province, password });
    if (validationError) {
      setError(validationError);
      return;
    }
    if (!terms) {
      setError('Primeiro aceita os Termos e a Política de Privacidade.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const result = await signUp(email.trim(), password, name.trim(), province.trim());
      if (result.pending) setPending(true);
      else router.replace('/');
    } catch (error) {
      setError(
        error instanceof AuthServiceError
          ? error.message
          : 'Não foi possível criar a conta. Tenta de novo.',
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
        overline="Nova Conta"
        title="Junte-se à Olondjila"
        left={
          <AtlasIconButton
            icon="arrow-back"
            accessibilityLabel="Voltar"
            onPress={goBack}
            tone="ghost"
          />
        }
        subtitle="Registe espécies, acompanhe o progresso e descubra a biodiversidade angolana."
      />

      <View style={styles.body}>
        <AtlasAuthCard>
          <View style={styles.form}>
            <AtlasTextField
              label="Nome completo"
              placeholder="O seu nome"
              autoFocus
              value={name}
              onChangeText={setName}
              leading={<Ionicons name="person-outline" size={18} color={c.textSecondary} />}
            />
            <AtlasTextField
              label="E-mail"
              placeholder="nome@exemplo.com"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              leading={<Ionicons name="mail-outline" size={18} color={c.textSecondary} />}
            />
            <AtlasTextField
              label="Província"
              placeholder="Selecione a sua província"
              value={province}
              onChangeText={setProvince}
              leading={<Ionicons name="location-outline" size={18} color={c.textSecondary} />}
            />
            <AtlasTextField
              label="Palavra-passe"
              placeholder="Mínimo 8 caracteres"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              leading={<Ionicons name="lock-closed-outline" size={18} color={c.textSecondary} />}
            />

            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: terms }}
              accessibilityLabel="Concordo com os Termos e a Política de Privacidade"
              onPress={() => setTerms((current) => !current)}
              style={styles.termsRow}
            >
              <Ionicons
                name={terms ? 'checkbox' : 'square-outline'}
                size={22}
                color={terms ? c.accentText : c.textSecondary}
              />
              <Text style={[styles.termsText, scaled(14, 20)]}>
                Concordo com os Termos e a Política de Privacidade.
              </Text>
            </Pressable>

            {error ? (
              <AtlasInfoBanner tone="danger" style={styles.inlineBanner}>
                <Text style={[styles.errorText, scaled(13, 19)]}>{error}</Text>
              </AtlasInfoBanner>
            ) : null}
            {pending ? (
              <AtlasInfoBanner tone="warm" style={styles.inlineBanner}>
                <Text style={[styles.pendingText, scaled(13, 19)]}>
                  Se o registo puder ser concluído, receberás uma mensagem para confirmar o endereço.
                </Text>
              </AtlasInfoBanner>
            ) : null}

            <AtlasButton
              label={submitting ? 'A criar conta…' : 'Criar conta'}
              onPress={submit}
              disabled={submitting}
              variant="primary"
              leading={<Ionicons name="person-add-outline" size={18} color={c.onPrimary} />}
              style={styles.fullButton}
            />

            <View style={styles.footRow}>
              <Text style={[styles.authFoot, scaled(14, 20)]}>Já tem conta?</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Entrar"
                onPress={() => router.push('/login')}
                style={styles.linkTarget}
              >
                <Text style={[styles.linkBold, scaled(14, 20)]}>Entrar</Text>
              </Pressable>
            </View>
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
    termsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      minHeight: 44,
      paddingVertical: spacing.xs,
    },
    termsText: {
      flex: 1,
      color: c.textSecondary,
      fontFamily: typography.family.ui,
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
    pendingText: {
      color: c.ink,
      fontFamily: typography.family.ui,
    },
    fullButton: { width: '100%' },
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
    linkTarget: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.xs,
    },
    linkBold: {
      color: c.accentText,
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textDecorationLine: 'underline',
    },
  });
