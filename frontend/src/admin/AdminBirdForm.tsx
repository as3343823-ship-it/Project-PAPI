import React, { useCallback, useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AdminGate } from './AdminGate';
import { AdminScaffold } from './AdminScaffold';
import { AdminMediaModal } from './AdminMediaModal';
import { useAdminAccess } from './useAdminAccess';
import {
  AdminBird,
  AdminMedia,
  AdminServiceError,
  BirdInput,
  createAdminBird,
  deactivateAdminBird,
  deleteAdminMedia,
  fetchAdminBird,
  updateAdminBird,
  updateAdminMedia,
} from '../services/admin';
import {
  Button,
  InfoCard,
  StatePanel,
  StatusTag,
  TextField,
  dimensions,
  radii,
  spacing,
  typography,
  useThemePalette,
  useThemedStyles,
} from '../design-system';
import { useTextScale } from '../hooks/useTextScale';

type FormState = {
  name: string;
  scientific_name: string;
  order_name: string;
  family_name: string;
  common_names: string;
  conservation_status: string;
  endemic: boolean;
  is_active: boolean;
  habitat: string;
  description: string;
  distribution: string;
  physical_traits: string;
  diet: string;
  behavior: string;
  reproduction: string;
  vocalization: string;
  sexual_dimorphism: string;
  curiosities: string;
  scientific_source: string;
  verified: boolean;
  image_url: string;
  image_credit: string;
  image_license: string;
  image_source_url: string;
};

const EMPTY: FormState = {
  name: '',
  scientific_name: '',
  order_name: '',
  family_name: '',
  common_names: '',
  conservation_status: '',
  endemic: false,
  is_active: true,
  habitat: '',
  description: '',
  distribution: '',
  physical_traits: '',
  diet: '',
  behavior: '',
  reproduction: '',
  vocalization: '',
  sexual_dimorphism: '',
  curiosities: '',
  scientific_source: '',
  verified: false,
  image_url: '',
  image_credit: '',
  image_license: '',
  image_source_url: '',
};

function toForm(bird: AdminBird): FormState {
  return {
    name: bird.name ?? '',
    scientific_name: bird.scientific_name ?? '',
    order_name: bird.order_name ?? '',
    family_name: bird.family_name ?? '',
    common_names: (bird.common_names ?? []).join(', '),
    conservation_status: bird.conservation_status ?? '',
    endemic: Boolean(bird.endemic),
    is_active: bird.is_active !== false,
    habitat: bird.habitat ?? '',
    description: bird.description ?? '',
    distribution: bird.distribution ?? '',
    physical_traits: bird.physical_traits ?? '',
    diet: bird.diet ?? '',
    behavior: bird.behavior ?? '',
    reproduction: bird.reproduction ?? '',
    vocalization: bird.vocalization ?? '',
    sexual_dimorphism: bird.sexual_dimorphism ?? '',
    curiosities: bird.curiosities ?? '',
    scientific_source: bird.scientific_source ?? '',
    verified: Boolean(bird.verified_at),
    image_url: bird.image_url ?? '',
    image_credit: bird.image_credit ?? '',
    image_license: bird.image_license ?? '',
    image_source_url: bird.image_source_url ?? '',
  };
}

function trimmed(value: string): string | null {
  const clean = value.trim();
  return clean || null;
}

function toInput(form: FormState): BirdInput {
  return {
    name: form.name.trim(),
    scientific_name: form.scientific_name.trim(),
    order_name: trimmed(form.order_name),
    family_name: trimmed(form.family_name),
    common_names: form.common_names
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean),
    conservation_status: trimmed(form.conservation_status),
    endemic: form.endemic,
    is_active: form.is_active,
    habitat: trimmed(form.habitat),
    description: trimmed(form.description),
    distribution: trimmed(form.distribution),
    physical_traits: trimmed(form.physical_traits),
    diet: trimmed(form.diet),
    behavior: trimmed(form.behavior),
    reproduction: trimmed(form.reproduction),
    vocalization: trimmed(form.vocalization),
    sexual_dimorphism: trimmed(form.sexual_dimorphism),
    curiosities: trimmed(form.curiosities),
    scientific_source: trimmed(form.scientific_source),
    image_url: trimmed(form.image_url),
    image_credit: trimmed(form.image_credit),
    image_license: trimmed(form.image_license),
    image_source_url: trimmed(form.image_source_url),
  };
}

function urlError(value: string, label: string): string | null {
  const clean = value.trim();
  if (!clean) return null;
  if (!/^https?:\/\//i.test(clean)) return `${label} deve começar por http:// ou https://.`;
  return null;
}

function validate(form: FormState): string | null {
  if (form.name.trim().length < 2) return 'Indica o nome comum (pelo menos 2 caracteres).';
  if (form.scientific_name.trim().length < 2) return 'Indica o nome científico (pelo menos 2 caracteres).';
  return (
    urlError(form.image_url, 'O endereço da imagem') ??
    urlError(form.image_source_url, 'A página original da imagem')
  );
}

function Toggle({
  label,
  helper,
  value,
  onChange,
}: {
  label: string;
  helper?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleText}>
        <Text style={[styles.toggleLabel, { color: c.ink }, scaled(14, 20)]}>{label}</Text>
        {helper ? (
          <Text style={[styles.helper, { color: c.textSecondary }, scaled(12, 17)]}>{helper}</Text>
        ) : null}
      </View>
      <Button
        label={value ? 'Sim' : 'Não'}
        variant={value ? 'accent' : 'secondary'}
        onPress={() => onChange(!value)}
        accessibilityLabel={`${label}: ${value ? 'sim' : 'não'}`}
      />
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  return (
    <View style={styles.section}>
      <Text
        accessibilityRole="header"
        style={[styles.sectionTitle, { color: c.ink }, scaled(23, 29)]}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

export function AdminBirdForm({ birdId }: { birdId?: string }) {
  const { state, error: accessError, retry } = useAdminAccess();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const editing = Boolean(birdId);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [bird, setBird] = useState<AdminBird | null>(null);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [mediaVisible, setMediaVisible] = useState(false);
  const [busyMedia, setBusyMedia] = useState<string | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const load = useCallback(async () => {
    if (!birdId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchAdminBird(birdId);
      setBird(data);
      setForm(toForm(data));
    } catch (cause) {
      setLoadError(
        cause instanceof AdminServiceError ? cause.message : 'Não foi possível carregar a espécie.',
      );
    } finally {
      setLoading(false);
    }
  }, [birdId]);

  useFocusEffect(
    useCallback(() => {
      if (state === 'allowed') void load();
    }, [load, state]),
  );

  const save = async () => {
    if (saving) return;
    const problem = validate(form);
    if (problem) {
      setFormError(problem);
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      const input = toInput(form);
      if (editing && birdId) {
        const updated = await updateAdminBird(birdId, input);
        setBird(updated);
        setForm(toForm(updated));
      } else {
        const created = await createAdminBird(input);
        router.replace(`/admin/${created.id}` as never);
        return;
      }
    } catch (cause) {
      setFormError(
        cause instanceof AdminServiceError ? cause.message : 'Não foi possível guardar a espécie.',
      );
    } finally {
      setSaving(false);
    }
  };

  const removeMedia = (media: AdminMedia) => {
    Alert.alert('Remover recurso', `Remover «${media.title || media.url}» da ficha?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          setBusyMedia(media.id);
          try {
            await deleteAdminMedia(media.id);
            await load();
          } catch (cause) {
            setFormError(
              cause instanceof AdminServiceError
                ? cause.message
                : 'Não foi possível remover o recurso.',
            );
          } finally {
            setBusyMedia(null);
          }
        },
      },
    ]);
  };

  const makePrimary = async (media: AdminMedia) => {
    if (busyMedia) return;
    setBusyMedia(media.id);
    try {
      await updateAdminMedia(media.id, { is_primary: true });
      await load();
    } catch (cause) {
      setFormError(
        cause instanceof AdminServiceError
          ? cause.message
          : 'Não foi possível definir o recurso principal.',
      );
    } finally {
      setBusyMedia(null);
    }
  };

  const confirmDeactivate = () => {
    if (!bird || deactivating) return;
    Alert.alert(
      'Desativar espécie',
      `A espécie «${bird.name}» deixará de aparecer no catálogo público. As observações e recursos são preservados.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desativar',
          style: 'destructive',
          onPress: async () => {
            setDeactivating(true);
            try {
              await deactivateAdminBird(bird.id);
              router.replace('/admin/aves' as never);
            } catch (cause) {
              setFormError(
                cause instanceof AdminServiceError
                  ? cause.message
                  : 'Não foi possível desativar a espécie.',
              );
            } finally {
              setDeactivating(false);
            }
          },
        },
      ],
    );
  };

  const media = bird?.media ?? [];

  return (
    <AdminScaffold
      title={editing ? 'Editar espécie' : 'Nova espécie'}
      subtitle={editing ? bird?.scientific_name : 'Ficha do catálogo'}
      backTo="/admin/aves"
    >
      <AdminGate state={state} error={accessError} retry={retry}>
        {loading ? (
          <View style={styles.padded}>
            <StatePanel variant="loading" title="A carregar a ficha…" />
          </View>
        ) : loadError ? (
          <View style={styles.padded}>
            <StatePanel
              variant="error"
              title="Ficha indisponível"
              body={loadError}
              action={<Button label="Tentar novamente" variant="secondary" onPress={load} />}
            />
          </View>
        ) : (
          <View style={styles.form}>
            <Section title="Identificação">
              <TextField
                label="Nome comum"
                value={form.name}
                onChangeText={(value) => set('name', value)}
                placeholder="Ex.: Turaco-de-poupa"
                autoCapitalize="sentences"
              />
              <TextField
                label="Nome científico"
                value={form.scientific_name}
                onChangeText={(value) => set('scientific_name', value)}
                placeholder="Ex.: Tauraco schuettii"
                autoCapitalize="words"
              />
              <TextField
                label="Ordem"
                value={form.order_name}
                onChangeText={(value) => set('order_name', value)}
                placeholder="Ex.: Musophagiformes"
              />
              <TextField
                label="Família"
                value={form.family_name}
                onChangeText={(value) => set('family_name', value)}
                placeholder="Ex.: Musophagidae"
              />
              <TextField
                label="Outros nomes (separados por vírgulas)"
                value={form.common_names}
                onChangeText={(value) => set('common_names', value)}
                placeholder="Ex.: Turaco-de-faces-brancas, Turaco-verde"
              />
              <TextField
                label="Estado de conservação"
                value={form.conservation_status}
                onChangeText={(value) => set('conservation_status', value)}
                placeholder="Ex.: Pouco preocupante (LC)"
              />
              <Toggle
                label="Espécie endémica de Angola"
                value={form.endemic}
                onChange={(value) => set('endemic', value)}
              />
              <Toggle
                label="Visível no catálogo público"
                helper="Desativar mantém os dados e as observações."
                value={form.is_active}
                onChange={(value) => set('is_active', value)}
              />
            </Section>

            <Section title="Descrição">
              <TextField
                label="Aparência"
                value={form.physical_traits}
                onChangeText={(value) => set('physical_traits', value)}
                placeholder="Plumagem, dimensões, marcas distintivas…"
                multiline
              />
              <TextField
                label="Habitat"
                value={form.habitat}
                onChangeText={(value) => set('habitat', value)}
                placeholder="Floresta de miombo, galerias ribeirinhas…"
                multiline
              />
              <TextField
                label="Distribuição"
                value={form.distribution}
                onChangeText={(value) => set('distribution', value)}
                placeholder="Área de ocorrência em Angola e na região."
                multiline
              />
              <TextField
                label="Alimentação"
                value={form.diet}
                onChangeText={(value) => set('diet', value)}
                placeholder="Frutos, insetos, sementes…"
                multiline
              />
              <TextField
                label="Comportamento"
                value={form.behavior}
                onChangeText={(value) => set('behavior', value)}
                placeholder="Hábitos, movimentos, gregarismo…"
                multiline
              />
              <TextField
                label="Reprodução"
                value={form.reproduction}
                onChangeText={(value) => set('reproduction', value)}
                placeholder="Nidificação, postura, cuidados parentais…"
                multiline
              />
              <TextField
                label="Vocalização"
                value={form.vocalization}
                onChangeText={(value) => set('vocalization', value)}
                placeholder="Descrição do canto e das chamadas."
                multiline
              />
              <TextField
                label="Dimorfismo sexual"
                value={form.sexual_dimorphism}
                onChangeText={(value) => set('sexual_dimorphism', value)}
                placeholder="Diferenças entre macho e fêmea."
                multiline
              />
              <TextField
                label="Curiosidades"
                value={form.curiosities}
                onChangeText={(value) => set('curiosities', value)}
                placeholder="Notas culturais ou ecológicas."
                multiline
              />
              <TextField
                label="Descrição geral"
                value={form.description}
                onChangeText={(value) => set('description', value)}
                placeholder="Resumo apresentado na ficha pública."
                multiline
              />
            </Section>

            <Section title="Proveniência científica">
              <TextField
                label="Fonte científica"
                value={form.scientific_source}
                onChangeText={(value) => set('scientific_source', value)}
                placeholder="Ex.: Mills, M. S. L. (2018). The Birds of Angola."
              />
              <Toggle
                label="Informação verificada"
                helper="Marca apenas depois de confirmar a fonte."
                value={form.verified}
                onChange={(value) => set('verified', value)}
              />
            </Section>

            <Section title="Imagem de capa">
              <TextField
                label="Endereço da imagem"
                value={form.image_url}
                onChangeText={(value) => set('image_url', value)}
                placeholder="https://…"
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TextField
                label="Autor / crédito"
                value={form.image_credit}
                onChangeText={(value) => set('image_credit', value)}
                placeholder="Nome do fotógrafo ou instituição"
              />
              <TextField
                label="Licença"
                value={form.image_license}
                onChangeText={(value) => set('image_license', value)}
                placeholder="Ex.: CC0 1.0 ou CC BY 4.0"
                helperText="Apenas CC0 ou CC BY."
              />
              <TextField
                label="Página original"
                value={form.image_source_url}
                onChangeText={(value) => set('image_source_url', value)}
                placeholder="https://…"
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </Section>

            {editing && birdId ? (
              <Section title="Recursos da ficha">
                <Button
                  label="Adicionar fotografia ou áudio"
                  variant="secondary"
                  onPress={() => setMediaVisible(true)}
                />
                {media.length === 0 ? (
                  <Text style={[styles.helper, { color: c.textSecondary }, scaled(12, 17)]}>
                    Ainda não existem recursos com licença registada para esta espécie.
                  </Text>
                ) : (
                  media.map((item) => (
                    <InfoCard key={item.id} style={styles.mediaCard}>
                      {item.kind === 'image' ? (
                        <Image
                          source={{ uri: item.url }}
                          style={[styles.mediaThumb, { backgroundColor: c.surfaceSubtle }]}
                          accessibilityLabel={item.title ?? 'Imagem da espécie'}
                        />
                      ) : (
                        <View style={[styles.audioIcon, { backgroundColor: c.surfaceSubtle }]}>
                          <Ionicons name="musical-notes-outline" size={22} color={c.accentText} />
                        </View>
                      )}
                      <View style={styles.mediaBody}>
                        <Text style={[styles.mediaTitle, { color: c.ink }, scaled(14, 20)]}>
                          {item.title || item.url}
                        </Text>
                        <Text
                          style={[styles.mediaMeta, { color: c.textSecondary }, scaled(12, 17)]}
                          numberOfLines={2}
                        >
                          {item.credit} · {item.license}
                        </Text>
                        <View style={styles.tagRow}>
                          <StatusTag
                            label={item.kind === 'image' ? 'Imagem' : 'Áudio'}
                            variant="info"
                          />
                          {item.is_primary ? (
                            <StatusTag label="Principal" variant="success" />
                          ) : null}
                        </View>
                        <View style={styles.mediaActions}>
                          {!item.is_primary ? (
                            <Button
                              label="Tornar principal"
                              variant="quiet"
                              onPress={() => makePrimary(item)}
                              disabled={busyMedia !== null}
                              style={styles.flex1}
                            />
                          ) : null}
                          <Button
                            label="Remover"
                            variant="quiet"
                            onPress={() => removeMedia(item)}
                            disabled={busyMedia !== null}
                            style={styles.flex1}
                          />
                        </View>
                      </View>
                    </InfoCard>
                  ))
                )}
              </Section>
            ) : (
              <Text style={[styles.helper, { color: c.textSecondary }, scaled(12, 17)]}>
                Guarda a espécie primeiro para adicionar fotografias e áudio.
              </Text>
            )}

            {formError ? (
              <Text style={[styles.error, { color: c.danger }, scaled(12, 17)]}>{formError}</Text>
            ) : null}

            <Button
              label={saving ? 'A guardar…' : editing ? 'Guardar alterações' : 'Criar espécie'}
              onPress={save}
              disabled={saving}
            />

            {editing && bird?.is_active ? (
              <Button
                label={deactivating ? 'A desativar…' : 'Desativar espécie'}
                variant="danger"
                onPress={confirmDeactivate}
                disabled={deactivating}
              />
            ) : null}
          </View>
        )}
      </AdminGate>

      {editing && birdId ? (
        <AdminMediaModal
          visible={mediaVisible}
          birdId={birdId}
          onClose={() => setMediaVisible(false)}
          onSaved={() => void load()}
        />
      ) : null}
    </AdminScaffold>
  );
}

const createStyles = () =>
  StyleSheet.create({
    form: {
      gap: spacing.lg,
      paddingHorizontal: dimensions.screenGutter,
      paddingBottom: spacing.xl,
    },
    padded: { paddingHorizontal: dimensions.screenGutter },
    section: { gap: spacing.md },
    sectionTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.snug,
    },
    toggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: spacing.xs,
    },
    toggleText: { flex: 1, gap: 2 },
    toggleLabel: {
      fontSize: typography.size.bodySmall,
      lineHeight: typography.lineHeight.bodySmall,
      fontWeight: typography.weight.bold,
    },
    helper: {
      fontSize: typography.size.caption,
      lineHeight: typography.lineHeight.caption,
    },
    error: {
      fontSize: typography.size.caption,
      lineHeight: typography.lineHeight.caption,
      fontWeight: typography.weight.bold,
    },
    mediaCard: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
    mediaThumb: { width: 84, height: 84, borderRadius: radii.md },
    audioIcon: {
      width: 84,
      height: 84,
      borderRadius: radii.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    mediaBody: { flex: 1, gap: 4 },
    mediaTitle: {
      fontSize: typography.size.bodySmall,
      lineHeight: typography.lineHeight.bodySmall,
      fontWeight: typography.weight.bold,
    },
    mediaMeta: {
      fontSize: typography.size.caption,
      lineHeight: typography.lineHeight.caption,
    },
    tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
    mediaActions: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xs },
    flex1: { flex: 1 },
  });
