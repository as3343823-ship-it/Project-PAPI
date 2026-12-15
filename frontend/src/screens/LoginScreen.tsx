/**
 * Tela de Login — reconstruída com base em `page-reference/entrar_olondjila_atlas.html`.
 *
 * Preserva a lógica de autenticação existente (email/password + Google via Supabase)
 * e aplica o design visual de referência (paleta cerulean-sky / vermilion-action,
 * Material Symbols, EB Garamond/Lato equivalentes nativos).
 */
import React, { useEffect, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../providers/AppAuthProvider';
import { AuthServiceError } from '../services/auth';
import { validateLoginInput } from '../services/authFlow.mjs';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasAuthCard,
  AtlasButton,
  AtlasTextField,
} from '../components/atlas';

export function LoginScreen() {
  const { status, signIn, signInWithGoogle } = useAppAuth();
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
        error instanceof AuthServiceError ? error.message : 'Não foi possível iniciar sessão com Google. Tenta novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AtlasScreen style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <AtlasHeader
          overline="Caderno de Campo"
          title="Iniciar Sessão"
          left={
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar" style={styles.backWrap}>
              <Ionicons name="arrow-back" size={20} color={atlasColors.ceruleanSky} />
            </TouchableOpacity>
          }
          right={
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Abrir mapa de distribuição" style={styles.iconWrap}>
              <Ionicons name="map" size={20} color={atlasColors.ceruleanSky} />
            </TouchableOpacity>
          }
          subtitle="Sincronize os seus avistamentos e espécies favoritas entre dispositivos."
        />

        <AtlasAuthCard style={styles.card}>
          <View style={styles.form}>
            <AtlasTextField
              label="E-mail"
              placeholder="nome@atlas.ao"
              keyboardType="email-address"
              autoFocus
              value={email}
              onChangeText={setEmail}
              error={emailError}
              leading={<Ionicons name="mail-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />}
            />
            <View style={styles.passwordField}>
              <AtlasTextField
                label="Palavra-passe"
                placeholder="••••••••"
                secureTextEntry={!passwordVisible}
                value={password}
                onChangeText={setPassword}
                error={passwordError}
                leading={<Ionicons name="lock-closed-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />}
                trailing={
                  <TouchableOpacity
                    accessibilityLabel={passwordVisible ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                    onPress={() => setPasswordVisible((current) => !current)}
                    hitSlop={10}
                    style={styles.toggleWrap}
                  >
                    <Ionicons
                      name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={atlasColors.lightOnSurfaceVariant}
                    />
                  </TouchableOpacity>
                }
              />
            </View>
            <View style={styles.formBetween}>
              <Text style={styles.mutedSmall}>A sessão persiste no dispositivo.</Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Esqueceu a palavra-passe"
                onPress={() => router.push('/recuperar')}
                style={styles.linkWrap}
              >
                <Text style={styles.linkText}>Esqueceu a palavra-passe?</Text>
              </TouchableOpacity>
            </View>
            <AtlasButton
              label={submitting ? 'A entrar…' : 'Entrar no Atlas'}
              onPress={submit}
              disabled={submitting}
              variant="primary"
              trailing={<Ionicons name="arrow-forward" size={18} color={atlasColors.white} />}
              style={styles.fullButton}
            />
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OU CONTINUAR COM</Text>
              <View style={styles.dividerLine} />
            </View>
            <View style={styles.socialRow}>
              <AtlasButton
                label={submitting ? 'A ligar…' : 'Google'}
                onPress={submitGoogle}
                disabled={submitting}
                variant="secondary"
                style={styles.socialButton}
              />
            </View>
            {socialError ? <Text style={styles.errorText}>{socialError}</Text> : null}
            {status === 'unavailable' ? (
              <Text style={styles.errorText}>
                A autenticação não está configurada no app. A configurar pelo proprietário.
              </Text>
            ) : null}
            <Text style={styles.authFoot}>
              Ainda não tem conta?{' '}
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Criar conta"
                onPress={() => router.push('/registo')}
                style={styles.linkWrap}
              >
                <Text style={styles.linkBold}>Criar conta</Text>
              </TouchableOpacity>
            </Text>
          </View>
        </AtlasAuthCard>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Guia Ornitológico de Angola · Uso livre em campo</Text>
        </View>
      </ScrollView>
    </AtlasScreen>
  );
}

const atlasColors = {
  ceruleanSky: '#1B6CA8',
  lightOnSurface: '#141C24',
  lightOnSurfaceVariant: '#414750',
  lightError: '#BA1A1A',
  white: '#ffffff',
  lightSurfaceContainerLowest: '#FFFFFF',
  ochreTracked: '#F6ECD1',
} as const;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF9F5' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28, alignItems: 'center' },
  backWrap: { padding: 6 },
  iconWrap: { padding: 6 },
  card: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
  },
  form: { gap: 10 },
  passwordField: { flexDirection: 'row', gap: 6 },
  toggleWrap: { padding: 4 },
  formBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  mutedSmall: {
    fontSize: 12,
    color: '#414750',
  },
  linkWrap: { paddingVertical: 2, paddingHorizontal: 2 },
  linkText: {
    fontSize: 12,
    color: '#1B6CA8',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  fullButton: { width: '100%', marginTop: 6 },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 10,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#C0C7D1' },
  dividerText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#414750',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  socialRow: { gap: 10 },
  socialButton: { flex: 1 },
  errorText: { marginTop: 6, fontSize: 12, color: '#BA1A1A' },
  authFoot: {
    marginTop: 10,
    fontSize: 12,
    color: '#414750',
    textAlign: 'center',
  },
  linkBold: {
    fontSize: 12,
    color: '#1B6CA8',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  footer: { marginTop: 20, paddingBottom: 12 },
  footerText: {
    fontSize: 12,
    color: '#414750',
    textAlign: 'center',
  },
});
