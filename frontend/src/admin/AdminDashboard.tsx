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
  colors,
  radii,
  shadows,
  spacing,
  typography,
} from '../design-system';

const STAT_ITEMS: Array<{ key: keyof AdminStats; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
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
                <Ionicons name={item.icon} size={18} color={colors.moss} />
                <Text style={styles.statValue}>{stats[item.key]}</Text>
                <Text style={styles.statLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        ) : (
          <StatePanel variant="loading" title="A carregar o catálogo…" />
        )}

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Ações rápidas
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/admin/aves' as never)}
            style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="list-outline" size={20} color={colors.forest} />
            </View>
            <View style={styles.actionText}>
              <Text style={styles.actionTitle}>Gerir catálogo</Text>
              <Text style={styles.actionCaption}>Pesquisar, editar e desativar espécies.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/admin/nova' as never)}
            style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
          >
            <View style={styles.actionIcon}>
              <Ionicons name="add-circle-outline" size={20} color={colors.forest} />
            </View>
            <View style={styles.actionText}>
              <Text style={styles.actionTitle}>Cadastrar espécie</Text>
              <Text style={styles.actionCaption}>Criar uma ficha científica com fonte e validação.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>
        </View>

        {stats && stats.total > 0 ? (
          <InfoCard tone="warm" style={styles.noteCard}>
            <Text style={styles.noteTitle}>Conteúdo por completar</Text>
            <Text style={styles.noteBody}>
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

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: 20,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 100,
    padding: spacing.base,
    gap: 4,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...shadows.sm,
  },
  statValue: {
    color: colors.ink,
    fontFamily: typography.family.display,
    fontSize: typography.size.title,
    lineHeight: typography.lineHeight.title,
    fontWeight: typography.weight.bold,
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
  },
  section: { gap: spacing.sm, paddingHorizontal: 20, marginTop: spacing.xl },
  sectionTitle: {
    color: colors.ink,
    fontFamily: typography.family.display,
    fontSize: typography.size.heading,
    lineHeight: typography.lineHeight.heading,
    fontWeight: typography.weight.bold,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...shadows.sm,
  },
  pressed: { opacity: 0.82 },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sage,
  },
  actionText: { flex: 1, gap: 2 },
  actionTitle: {
    color: colors.ink,
    fontSize: typography.size.bodySmall,
    lineHeight: typography.lineHeight.bodySmall,
    fontWeight: typography.weight.bold,
  },
  actionCaption: {
    color: colors.textSecondary,
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
  },
  noteCard: { marginHorizontal: 20, marginTop: spacing.xl, gap: spacing.xs },
  noteTitle: {
    color: colors.forest,
    fontSize: typography.size.bodySmall,
    fontWeight: typography.weight.bold,
  },
  noteBody: {
    color: colors.textSecondary,
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
  },
});
