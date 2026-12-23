import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AdminGate } from './AdminGate';
import { AdminScaffold } from './AdminScaffold';
import { useAdminAccess } from './useAdminAccess';
import { AdminServiceError, AdminStats, fetchAdminStats } from '../services/admin';
import {
  Button,
  InfoCard,
  StatePanel,
  dimensions,
  radii,
  shadows,
  spacing,
  typography,
  useThemePalette,
  useThemedStyles,
  type ThemePalette,
} from '../design-system';
import { useTextScale } from '../hooks/useTextScale';

const STAT_ITEMS: { key: keyof AdminStats; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'total', label: 'Espécies', icon: 'leaf-outline' },
  { key: 'active', label: 'Ativas', icon: 'checkmark-circle-outline' },
  { key: 'inactive', label: 'Inativas', icon: 'eye-off-outline' },
  { key: 'with_image', label: 'Com imagem', icon: 'image-outline' },
  { key: 'verified', label: 'Verificadas', icon: 'shield-checkmark-outline' },
  { key: 'media', label: 'Recursos', icon: 'albums-outline' },
];

export function AdminDashboard() {
  const { state, error, retry } = useAdminAccess();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  const load = useCallback(async () => {
    setStatsError(null);
    try {
      setStats(await fetchAdminStats());
    } catch (cause) {
      setStatsError(
        cause instanceof AdminServiceError ? cause.message : 'Não foi possível carregar as estatísticas.',
      );
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (state === 'allowed') void load();
    }, [load, state]),
  );

  return (
    <AdminScaffold
      title="Painel do catálogo"
      subtitle="Gestão de espécies, fotografias e áudios"
      backTo="/perfil"
      action={
        <Button
          label="Nova"
          variant="accent"
          onPress={() => router.push('/admin/nova' as never)}
          accessibilityLabel="Criar nova espécie"
        />
      }
    >
      <AdminGate state={state} error={error} retry={retry}>
        {statsError ? (
          <StatePanel
            variant="error"
            title="Estatísticas indisponíveis"
            body={statsError}
            action={<Button label="Tentar novamente" variant="secondary" onPress={load} />}
          />
        ) : stats ? (
          <View style={styles.statsGrid}>
            {STAT_ITEMS.map((item) => (
              <View key={item.key} style={styles.statCard}>
                <Ionicons name={item.icon} size={18} color={c.accentText} />
                <Text style={[styles.statValue, { color: c.ink }, scaled(26, 32)]}>
                  {stats[item.key]}
                </Text>
                <Text style={[styles.statLabel, { color: c.textSecondary }, scaled(12, 17)]}>
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <StatePanel variant="loading" title="A carregar o catálogo…" />
        )}

        <View style={styles.section}>
          <Text
            accessibilityRole="header"
            style={[styles.sectionTitle, { color: c.ink }, scaled(23, 29)]}
          >
            Ações rápidas
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/admin/aves' as never)}
            style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
          >
            <View style={[styles.actionIcon, { backgroundColor: c.surfaceSubtle }]}>
              <Ionicons name="list-outline" size={20} color={c.accentText} />
            </View>
            <View style={styles.actionText}>
              <Text style={[styles.actionTitle, { color: c.ink }, scaled(14, 20)]}>
                Gerir catálogo
              </Text>
              <Text style={[styles.actionCaption, { color: c.textSecondary }, scaled(12, 17)]}>
                Pesquisar, editar e desativar espécies.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.textSecondary} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/admin/nova' as never)}
            style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
          >
            <View style={[styles.actionIcon, { backgroundColor: c.surfaceSubtle }]}>
              <Ionicons name="add-circle-outline" size={20} color={c.accentText} />
            </View>
            <View style={styles.actionText}>
              <Text style={[styles.actionTitle, { color: c.ink }, scaled(14, 20)]}>
                Cadastrar espécie
              </Text>
              <Text style={[styles.actionCaption, { color: c.textSecondary }, scaled(12, 17)]}>
                Criar uma ficha científica com fonte e validação.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.textSecondary} />
          </Pressable>
        </View>

        {stats && stats.total > 0 ? (
          <InfoCard tone="warm" style={styles.noteCard}>
            <Text style={[styles.noteTitle, { color: c.ink }, scaled(14, 20)]}>
              Conteúdo por completar
            </Text>
            <Text style={[styles.noteBody, { color: c.textSecondary }, scaled(12, 17)]}>
              {stats.total - stats.with_image} espécies sem imagem principal e{' '}
              {stats.total - stats.verified} sem data de verificação científica. Estas lacunas
              aparecem no catálogo público e devem ser resolvidas com fontes e licenças válidas.
            </Text>
          </InfoCard>
        ) : null}
      </AdminGate>
    </AdminScaffold>
  );
}

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      paddingHorizontal: dimensions.screenGutter,
    },
    statCard: {
      flexGrow: 1,
      flexBasis: '30%',
      minWidth: 100,
      padding: spacing.base,
      gap: 4,
      borderRadius: radii.card,
      backgroundColor: c.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
      ...shadows.sm,
    },
    statValue: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
    },
    statLabel: {
      fontSize: typography.size.caption,
      lineHeight: typography.lineHeight.caption,
    },
    section: {
      gap: spacing.sm,
      paddingHorizontal: dimensions.screenGutter,
      marginTop: spacing.xl,
    },
    sectionTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
    },
    actionCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.base,
      borderRadius: radii.card,
      backgroundColor: c.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
      ...shadows.sm,
    },
    pressed: { opacity: 0.82 },
    actionIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionText: { flex: 1, gap: 2 },
    actionTitle: {
      fontSize: typography.size.bodySmall,
      lineHeight: typography.lineHeight.bodySmall,
      fontWeight: typography.weight.bold,
    },
    actionCaption: {
      fontSize: typography.size.caption,
      lineHeight: typography.lineHeight.caption,
    },
    noteCard: {
      marginHorizontal: dimensions.screenGutter,
      marginTop: spacing.xl,
      gap: spacing.xs,
    },
    noteTitle: {
      fontSize: typography.size.bodySmall,
      fontWeight: typography.weight.bold,
    },
    noteBody: {
      fontSize: typography.size.caption,
      lineHeight: typography.lineHeight.caption,
    },
  });
