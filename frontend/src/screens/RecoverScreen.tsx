/**
 * Tela Recuperar — reconstruída com base no design de referência Olondjila Atlas.
 *
 * Preserva a lógica de recuperação de palavra-passe (Supabase Auth) e aplica o
 * visual de referência.
 */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../screens';
import { isValidEmail } from '../services/authFlow.mjs';
import { AuthServiceError } from '../services/auth';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasAuthCard,
  AtlasButton,
  AtlasTextField,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

export function RecoverScreen() {
  const { status, resetPassword } = useAppAuth();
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
        error instanceof AuthServiceError ? error.message : 'Não foi possível enviar a ligação. Tenta novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="Recuperação"
        title="Redefinir palavra-passe"
        left={
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar" style={styles.backWrap}>
            <Ionicons name="arrow-back" size={20} color={atlasColors.ceruleanSky} />
          </TouchableOpacity>
        }
        subtitle="Indica o e-mail associado à conta e enviamos uma ligação segura de recuperação."
      />

      <AtlasAuthCard style={styles.card}>
        <View style={styles.form}>
          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={18} color={atlasColors.ceruleanSky} />
            <View style={styles.infoCopy}>
              <Text style={styles.infoTitle}>A ligação pode expirar</Text>
              <Text style={styles.infoBody}>Verifica também a pasta de spam antes de pedires uma nova ligação.</Text>
            </View>
          </View>
          <AtlasTextField
            label="E-mail"
            placeholder="nome@exemplo.com"
            keyboardType="email-address"
            autoFocus
            value={email}
            onChangeText={setEmail}
            error={error}
            leading={<Ionicons name="mail-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />}
          />
          {sent ? (
            <Text style={styles.sentText}>Se existir uma conta para {email}, receberás uma ligação de recuperação.</Text>
          ) : null}
          <AtlasButton
            label={submitting ? 'A enviar…' : 'Enviar ligação'}
            onPress={submit}
            disabled={submitting}
            variant="primary"
            leading={<Ionicons name="send-outline" size={18} color={atlasColors.white} />}
            style={styles.fullButton}
          />
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Voltar ao login"
            onPress={() => router.push('/login')}
            style={styles.linkWrap}
          >
            <Text style={styles.linkBold}>Voltar ao login</Text>
          </TouchableOpacity>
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
  infoCopy: { flex: 1, minWidth: 0 },
  infoTitle: {
    fontFamily: 'serif',
    fontSize: 14,
    fontWeight: '600',
    color: atlasColors.ceruleanSky,
  },
  infoBody: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 2,
    lineHeight: 16,
  },
  sentText: {
    marginTop: 6,
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
  },
  fullButton: { width: '100%', marginTop: 8 },
  linkWrap: { paddingVertical: 2, paddingHorizontal: 2, marginTop: 8 },
  linkBold: {
    fontSize: 12,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
