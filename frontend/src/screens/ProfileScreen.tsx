/**
 * Ecrã Perfil — caderno pessoal do observador.
 *
 * Preserva a lógica de perfil/favoritos/progresso (Supabase + FastAPI) e usa os
 * tokens semânticos do tema activo. As estatísticas reflectem dados reais da
 * sessão e do catálogo, sem valores inventados.
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../providers/AppAuthProvider';
import { useAppState } from '../state/AppContext';
import { useCatalogBirds } from '../hooks/useCatalogBirds';
import {
  fetchProfile,
  fetchProgress,
  type UserProfile,
  type LearningProgressRecord,
} from '../services/userData';
import { useTextScale } from '../hooks/useTextScale';
import { dimensions, radii, spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasIconButton,
  AtlasSpeciesCard,
  AtlasLoading,
  AtlasEmptyState,
} from '../components/atlas';

export function ProfileScreen() {
  const { status, user } = useAppAuth();
  const { favorites } = useAppState();
  const { birds: catalog } = useCatalogBirds();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<LearningProgressRecord[]>([]);

  useEffect(() => {
    if (status === 'signed_out') router.replace('/login');
  }, [status]);

  useEffect(() => {
    if (status !== 'signed_in') return;
    let cancelled = false;
    fetchProfile()
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch(() => {
        if (!cancelled) setProfile(null);
      });
    fetchProgress()
      .then((data) => {
        if (!cancelled) setProgress(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [status]);

  if (status === 'loading') {
    return (
      <AtlasScreen>
        <AtlasHeader overline="Caderno Pessoal" title="Perfil" />
        <AtlasLoading message="A carregar sessão…" />
      </AtlasScreen>
    );
  }
  if (status !== 'signed_in') {
    return (
      <AtlasScreen>
        <AtlasHeader overline="Caderno Pessoal" title="Perfil" />
        <AtlasEmptyState
          icon="person-outline"
          title="Início de sessão necessário"
          body="Inicia sessão para consultar o teu perfil."
          action={
            <AtlasButton
              label="Entrar"
              onPress={() => router.push('/login')}
              variant="primary"
              style={styles.fullButton}
            />
          }
        />
      </AtlasScreen>
    );
  }

  const savedBirds = catalog.filter((bird) => favorites.includes(bird.id));
  const completedLessons = progress.filter((record) => record.completed).length;
  const endemicSaved = savedBirds.filter((bird) => bird.endemic).length;
  const displayName =
    profile?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    'Conta conectada';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'A';
  const previewBirds = savedBirds.slice(0, 3);

  return (
    <AtlasScreen>
      <AtlasHeader
        overline="Caderno Pessoal"
        title="Perfil"
        right={
          <AtlasIconButton
            icon="settings-outline"
            accessibilityLabel="Abrir configurações"
            onPress={() => router.push('/configuracoes')}
            tone="accent"
          />
        }
      />

      <View style={styles.content}>
        <View style={[styles.identityCard, { backgroundColor: c.surface, borderColor: c.border }]}>
          <View style={styles.avatarWrap}>
            <View style={[styles.avatar, { backgroundColor: c.primary }]}>
              <Text style={[styles.avatarText, { color: c.onPrimary }, scaled(18, 24)]}>{initial}</Text>
            </View>
            <View style={styles.identityCopy}>
              <Text style={[styles.identityName, { color: c.ink }, scaled(18, 23)]}>{displayName}</Text>
              <Text style={[styles.identityCaption, { color: c.textSecondary }, scaled(13, 18)]}>
                Observador · {profile?.username ? `@${profile.username}` : user?.email ?? 'Sessão iniciada'}
              </Text>
            </View>
          </View>
          <AtlasButton
            label="Conta"
            variant="secondary"
            onPress={() => router.push('/configuracoes')}
            style={styles.accountButton}
          />
        </View>

        <View style={styles.statsRow}>
          <StatBox value={favorites.length} label="Guardadas" />
          <StatBox value={endemicSaved} label="Endémicas" />
          <StatBox value={completedLessons} label="Trilhas" />
        </View>

        <View style={styles.favoritesSection}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: c.ink }, scaled(20, 26)]}>Favoritas</Text>
            <Pressable
              onPress={() => router.push('/favoritos')}
              accessibilityRole="button"
              accessibilityLabel="Ver todas as favoritas"
              style={styles.linkTarget}
            >
              <Text style={[styles.sectionLink, { color: c.accentText }, scaled(14, 20)]}>
                Ver todas
              </Text>
            </Pressable>
          </View>
          {previewBirds.length > 0 ? (
            <View style={styles.favoritesList}>
              {previewBirds.map((bird) => (
                <AtlasSpeciesCard
                  key={bird.id}
                  imageSource={bird.image}
                  imageCredit={bird.imageCredit}
                  badge={bird.endemic ? 'Endémica' : undefined}
                  name={bird.name}
                  scientific={bird.scientific}
                  description={bird.habitat}
                  status="Guardada"
                  onPress={() => router.push(`/ficha-ave/${bird.id}`)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyFavorites}>
              <Ionicons name="heart-outline" size={28} color={c.textSecondary} />
              <Text style={[styles.emptyFavoritesTitle, { color: c.ink }, scaled(17, 23)]}>
                Ainda não guardaste nenhuma ave
              </Text>
              <Text style={[styles.emptyFavoritesBody, { color: c.textSecondary }, scaled(14, 20)]}>
                Toca no coração de uma ficha para a manter por perto no teu caderno.
              </Text>
              <AtlasButton
                label="Explorar o catálogo"
                variant="secondary"
                onPress={() => router.push('/explorar')}
                style={styles.fullButton}
              />
            </View>
          )}
        </View>
      </View>
    </AtlasScreen>
  );
}

function StatBox({ value, label }: { value: number; label: string }) {
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  return (
    <View style={[styles.statBox, { borderColor: c.border, backgroundColor: c.surface }]}>
      <Text style={[styles.statValue, { color: c.ink }, scaled(18, 24)]}>
        {String(value).padStart(2, '0')}
      </Text>
      <Text style={[styles.statLabel, { color: c.textSecondary }, scaled(12, 15)]}>{label}</Text>
    </View>
  );
}

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    content: {
      paddingHorizontal: dimensions.screenGutter,
      paddingTop: spacing.md,
    },
    fullButton: { width: '100%', marginTop: spacing.sm },
    identityCard: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: spacing.base,
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
      marginBottom: spacing.base,
      gap: spacing.md,
    },
    avatarWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      flex: 1,
      minWidth: 160,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontWeight: typography.weight.heavy,
      fontFamily: typography.family.display,
    },
    identityCopy: { flex: 1, minWidth: 0 },
    identityName: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
    },
    identityCaption: {
      fontFamily: typography.family.ui,
      marginTop: 2,
    },
    accountButton: { minHeight: dimensions.minTouchTarget, paddingHorizontal: spacing.md },
    statsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      marginBottom: spacing.base,
    },
    statBox: {
      flexGrow: 1,
      flexBasis: '28%',
      minWidth: 84,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.sm,
      borderRadius: radii.md,
      borderWidth: StyleSheet.hairlineWidth,
      alignItems: 'center',
    },
    statValue: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.heavy,
    },
    statLabel: {
      fontFamily: typography.family.ui,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginTop: 2,
      textAlign: 'center',
    },
    favoritesSection: {},
    sectionHead: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
      gap: spacing.sm,
    },
    sectionTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
    },
    linkTarget: {
      minHeight: dimensions.minTouchTarget,
      justifyContent: 'center',
      paddingHorizontal: spacing.xs,
    },
    sectionLink: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textDecorationLine: 'underline',
    },
    favoritesList: {},
    emptyFavorites: {
      alignItems: 'center',
      paddingVertical: spacing.xl,
      paddingHorizontal: spacing.base,
      gap: spacing.xs,
    },
    emptyFavoritesTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      marginTop: spacing.xs,
      textAlign: 'center',
    },
    emptyFavoritesBody: {
      fontFamily: typography.family.ui,
      textAlign: 'center',
    },
  });
