/**
 * Tela Registo — reconstruída com base no design de referência Olondjila Atlas.
 *
 * Preserva a lógica de criação de conta (Supabase Auth + metadados) e aplica o
 * visual de referência (paleta cerulean-sky / vermilion-action, campos com
 * label, toggle de termos).
 */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../screens';
import { validateRegistrationInput } from '../services/authFlow.mjs';
import { AuthServiceError } from '../services/auth';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasAuthCard,
  AtlasButton,
  AtlasTextField,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

export function RegisterScreen() {
  const { status, signUp } = useAppAuth();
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
        error instanceof AuthServiceError ? error.message : 'Não foi possível criar a conta. Tenta de novo.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="Nova Conta"
        title="Junte-se à Olondjila"
        left={
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar" style={styles.backWrap}>
            <Ionicons name="arrow-back" size={20} color={atlasColors.ceruleanSky} />
          </TouchableOpacity>
        }
        subtitle="Registe espécies, acompanhe o progresso e descubra a biodiversidade angolana."
      />

      <AtlasAuthCard style={styles.card}>
        <View style={styles.form}>
          <AtlasTextField
            label="Nome completo"
            placeholder="O seu nome"
            autoFocus
            value={name}
            onChangeText={setName}
            leading={<Ionicons name="person-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />}
          />
          <AtlasTextField
            label="E-mail"
            placeholder="nome@exemplo.com"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            leading={<Ionicons name="mail-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />}
          />
          <AtlasTextField
            label="Província"
            placeholder="Selecione a sua província"
            value={province}
            onChangeText={setProvince}
            leading={<Ionicons name="location-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />}
          />
          <AtlasTextField
            label="Palavra-passe"
            placeholder="Mínimo 8 caracteres"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            leading={<Ionicons name="lock-closed-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />}
          />

          <TouchableOpacity
            accessibilityRole="checkbox"
            accessibilityState={{ checked: terms }}
            onPress={() => setTerms((current) => !current)}
            style={styles.termsRow}
          >
            <Ionicons name={terms ? 'checkbox' : 'square-outline'} size={20} color={terms ? atlasColors.ceruleanSky : atlasColors.lightOnSurfaceVariant} />
            <Text style={styles.termsText}>Concordo com os Termos e a Política de Privacidade.</Text>
          </TouchableOpacity>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {pending ? (
            <Text style={styles.pendingText}>Se o registo puder ser concluído, receberás uma mensagem para confirmar o endereço.</Text>
          ) : null}

          <AtlasButton
            label={submitting ? 'A criar conta…' : 'Criar conta'}
            onPress={submit}
            disabled={submitting}
            variant="primary"
            leading={<Ionicons name="person-add-outline" size={18} color={atlasColors.white} />}
            style={styles.fullButton}
          />
          <Text style={styles.authFoot}>
            Já tem conta?{' '}
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Entrar" onPress={() => router.push('/login')} style={styles.linkWrap}>
              <Text style={styles.linkBold}>Entrar</Text>
            </TouchableOpacity>
          </Text>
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
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 6,
  },
  termsText: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    lineHeight: 16,
  },
  errorText: { marginTop: 6, fontSize: 12, color: atlasColors.lightError },
  pendingText: {
    marginTop: 6,
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
  },
  fullButton: { width: '100%', marginTop: 8 },
  authFoot: {
    marginTop: 10,
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    textAlign: 'center',
  },
  linkWrap: { paddingVertical: 2, paddingHorizontal: 2 },
  linkBold: {
    fontSize: 12,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
