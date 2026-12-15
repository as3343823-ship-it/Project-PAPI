/**
 * Tela Perfil — reconstruída com base em `page-reference/perfil_olondjila_atlas.html`.
 *
 * Preserva a lógica de perfil/favoritos/progresso (Supabase + FastAPI) e aplica o
 * design visual de referência (cartão do observador, estatísticas, aves favoritas).
 */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import {
  useAppAuth,
  useAppState,
  UserProfile,
  LearningProgressRecord,
  fetchProfile,
  fetchProgress,
  useCatalogBirds,
  Bird,
} from '../screens';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

export function ProfileScreen() {
  const { status, user } = useAppAuth();
  const { favorites } = useAppState();
  const { birds: catalog } = useCatalogBirds();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<LearningProgressRecord[]>([]);

  useEffect(() => {
    if (status === 'signed_out') router.replace('/login');
  }, [status]);

  useEffect(() => {
    if (status !== 'signed_in') return;
    let cancelled = false;
    fetchProfile()
      .then((data: UserProfile) => { if (!cancelled) setProfile(data); })
      .catch(() => { if (!cancelled) setProfile(null); });
    fetchProgress()
      .then((data: LearningProgressRecord[]) => { if (!cancelled) setProgress(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [status]);

  if (status === 'loading') {
    return (
      <AtlasScreen style={styles.screen}>
        <AtlasHeader overline="Caderno Pessoal" title="Perfil" />
        <View style={styles.center}>
          <ActivityIndicator color={atlasColors.ceruleanSky} />
          <Text style={styles.loadingText}>A carregar sessão…</Text>
        </View>
      </AtlasScreen>
    );
  }
  if (status !== 'signed_in') {
    return (
      <AtlasScreen style={styles.screen}>
        <AtlasHeader overline="Caderno Pessoal" title="Perfil" />
        <View style={styles.emptyAuth}>
          <Text style={styles.emptyTitle}>Início de sessão necessário</Text>
          <Text style={styles.emptyBody}>Inicia sessão para consultar o teu perfil.</Text>
          <AtlasButton label="Entrar" onPress={() => router.push('/login')} variant="primary" style={styles.fullButton} />
        </View>
      </AtlasScreen>
    );
  }

  const completedLessons = progress.filter((record) => record.completed).length;
  const endemicCount = catalog.filter((bird: Bird) => bird.endemic).length;
  const displayName = profile?.display_name || user?.user_metadata?.full_name || user?.user_metadata?.name || 'Conta conectada';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'A';

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="Caderno Pessoal"
        title="Perfil"
        right={
          <Ionicons name="settings" size={20} color={atlasColors.ceruleanSky} />
        }
      />

      {/* Cartão do observador */}
      <View style={styles.identityCard}>
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={styles.identityCopy}>
            <Text style={styles.identityName}>{displayName}</Text>
            <Text style={styles.identityCaption}>
              Observador · {profile?.username ? `@${profile.username}` : user?.email ?? 'Sessão iniciada'}
            </Text>
          </View>
        </View>
        <View style={styles.identityAction}>
          <AtlasButton label="Conta" variant="outline" onPress={() => router.push('/configuracoes')} style={styles.accountButton} />
        </View>
      </View>

      {/* Estatísticas */}
      <View style={styles.statsRow}>
        <StatBox value={favorites.length.toString()} label="Avistadas" color={atlasColors.ceruleanSky} />
        <StatBox value={endemicCount.toString()} label="Endémicas" color={atlasColors.vermilionAction} bg={atlasColors.ochreTracked} />
        <StatBox value={completedLessons.toString()} label="Trilhas" color={atlasColors.lightOnSurface} />
      </View>

      {/* Aves favoritas */}
      <View style={styles.favoritesSection}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Favoritas</Text>
          <Text style={styles.sectionLink}>Ver todas</Text>
        </View>
        {favorites.length > 0 ? (
          <View style={styles.favoritesList}>
            {/* Detalhe das aves guardadas está em /favoritos */}
          </View>
        ) : (
          <View style={styles.emptyFavorites}>
            <Text style={styles.emptyFavoritesTitle}>Ainda não guardaste nenhuma ave</Text>
            <Text style={styles.emptyFavoritesBody}>
              Toca no coração de uma ficha para a manter por perto no teu caderno.
            </Text>
          </View>
        )}
      </View>
    </AtlasScreen>
  );
}

function StatBox({ value, label, color, bg }: { value: string; label: string; color: string; bg?: string }) {
  return (
    <View style={[styles.statBox, bg ? { backgroundColor: bg } : {}]}>
      <Text style={[styles.statValue, { color }]}>
        {value.padStart(2, '0')}
      </Text>
      <Text style={[styles.statLabel, { color: atlasColors.lightOnSurfaceVariant }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: atlasColors.galleryIvory },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 8, fontSize: 12, color: atlasColors.lightOnSurfaceVariant },
  emptyAuth: { alignItems: 'center', paddingHorizontal: 20, marginTop: 40 },
  emptyTitle: { fontFamily: 'serif', fontSize: 20, fontWeight: '600', color: atlasColors.lightOnSurface },
  emptyBody: { fontSize: 12, color: atlasColors.lightOnSurfaceVariant, marginTop: 4, textAlign: 'center', lineHeight: 16 },
  fullButton: { width: '100%', marginTop: 10 },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 16,
  },
  avatarWrap: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: atlasColors.ceruleanSky,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: atlasColors.white, fontWeight: '800', fontSize: 16, fontFamily: 'serif' },
  identityCopy: { minWidth: 0 },
  identityName: {
    fontFamily: 'serif',
    fontSize: 18,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
  },
  identityCaption: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 2,
    lineHeight: 16,
  },
  identityAction: { minWidth: 0 },
  accountButton: { paddingHorizontal: 10, paddingVertical: 6 },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: 'serif',
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  favoritesSection: { marginHorizontal: 20 },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
  },
  sectionLink: {
    fontSize: 12,
    fontWeight: '700',
    color: atlasColors.ceruleanSky,
    textDecorationLine: 'underline',
  },
  favoritesList: { gap: 8 },
  emptyFavorites: {
    alignItems: 'center',
    paddingVertical: 30,
    marginHorizontal: 20,
  },
  emptyFavoritesTitle: {
    fontFamily: 'serif',
    fontSize: 18,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
    marginTop: 8,
  },
  emptyFavoritesBody: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 16,
  },
});
