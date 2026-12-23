/**
 * Tela Favoritas — reconstruída com base no design de referência Olondjila Atlas.
 *
 * Preserva a lógica de favoritos (catálogo + sincronização com Supabase) e
 * aplica o visual de referência (cards 40% imagem / 60% metadados, chips de
 * filtro).
 */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth, useAppState, useCatalogBirds, Bird } from '../screens';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasSpeciesCard,
  AtlasFilterChip,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

const FILTERS: { id: string; label: string }[] = [
  { id: 'Todas', label: 'Todas' },
  { id: 'Endémicas', label: 'Endémicas' },
  { id: 'Outras', label: 'Outras' },
];

export function FavoritesScreen() {
  const { favorites } = useAppState();
  const { status } = useAppAuth();
  const { birds: catalog } = useCatalogBirds();
  const [filter, setFilter] = useState('Todas');

  useEffect(() => {
    if (status === 'signed_out') router.replace('/login');
  }, [status]);

  if (status === 'loading') {
    return (
      <AtlasScreen style={styles.screen}>
        <AtlasHeader overline="Sessão" title="Favoritas" />
        <View style={styles.center}>
          <Text style={styles.loadingText}>A carregar sessão…</Text>
        </View>
      </AtlasScreen>
    );
  }
  if (status !== 'signed_in') {
    return (
      <AtlasScreen style={styles.screen}>
        <AtlasHeader overline="Acesso" title="Favoritas" />
        <View style={styles.emptyAuth}>
          <Text style={styles.emptyTitle}>Início de sessão necessário</Text>
          <Text style={styles.emptyBody}>Inicia sessão para ver os teus favoritos.</Text>
          <AtlasButton label="Entrar" onPress={() => router.push('/login')} variant="primary" style={styles.fullButton} />
        </View>
      </AtlasScreen>
    );
  }

  const savedBirds = catalog.filter((bird: Bird) => favorites.includes(bird.id));
  const visible = filter === 'Todas'
    ? savedBirds
    : savedBirds.filter((bird: Bird) => (filter === 'Endémicas' ? bird.endemic : !bird.endemic));

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="As minhas listas"
        title="Favoritas"
        left={
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar" style={styles.backWrap}>
            <Ionicons name="arrow-back" size={20} color={atlasColors.ceruleanSky} />
          </TouchableOpacity>
        }
        right={
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Adicionar favorito" style={styles.iconWrap}>
            <Ionicons name="add" size={20} color={atlasColors.ceruleanSky} />
          </TouchableOpacity>
        }
        subtitle={`${savedBirds.length} espécie${savedBirds.length === 1 ? '' : 's'} guardada${savedBirds.length === 1 ? '' : 's'} para consultar em campo.`}
      />

      <View style={styles.section}>
        <View style={styles.chipsRow}>
          {FILTERS.map((item) => {
            const selected = filter === item.id;
            return (
              <AtlasFilterChip
                key={item.id}
                label={item.label}
                selected={selected}
                variant="action"
                onPress={() => setFilter(item.id)}
              />
            );
          })}
        </View>
      </View>

      <View style={styles.listSection}>
        {visible.map((bird: Bird) => (
          <AtlasSpeciesCard
            key={bird.id}
            imageSource={(bird as any).image ?? require('../../assets/turaco.jpg')}
            imageCredit={bird.imageCredit}
            badge={bird.endemic ? 'Endémica' : undefined}
            name={bird.name}
            scientific={bird.scientific}
            description={bird.habitat}
            status={favorites.includes(bird.id) ? 'Guardada' : undefined}
            onPress={() => router.push(`/ficha-ave/${bird.id}`)}
          />
        ))}
        {visible.length === 0 ? (
          <View style={styles.emptyFavorites}>
            <Ionicons name="bookmark-outline" size={32} color={atlasColors.lightOnSurfaceVariant} />
            <Text style={styles.emptyFavoritesTitle}>Ainda sem espécies nesta lista</Text>
            <Text style={styles.emptyFavoritesBody}>
              Explora o catálogo e toca no coração para guardar as aves que queres consultar.
            </Text>
            <AtlasButton
              label="Explorar o catálogo"
              onPress={() => router.push('/explorar')}
              variant="primary"
              style={styles.fullButton}
            />
          </View>
        ) : null}
      </View>

      <View style={styles.tipCard}>
        <View style={styles.tipHeader}>
          <Ionicons name="list-outline" size={18} color={atlasColors.ceruleanSky} />
          <Text style={styles.tipTitle}>Listas de campo</Text>
        </View>
        <Text style={styles.tipBody}>
          Guarda as espécies de cada saída e usa o catálogo para confirmar nomes, habitat e estatuto antes de partir.
        </Text>
      </View>
    </AtlasScreen>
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
  backWrap: { padding: 6 },
  iconWrap: { padding: 6 },
  section: { marginHorizontal: 20, marginBottom: 12 },
  chipsRow: { flexDirection: 'row', gap: 8 },
  listSection: { marginHorizontal: 20 },
  emptyFavorites: {
    alignItems: 'center',
    paddingVertical: 40,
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
  tipCard: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.ochreTracked,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  tipTitle: {
    fontFamily: 'serif',
    fontSize: 14,
    fontWeight: '600',
    color: atlasColors.ceruleanSky,
  },
  tipBody: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    lineHeight: 16,
  },
});
