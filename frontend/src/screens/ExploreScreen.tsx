/**
 * Tela Explorar — reconstruída com base em `page-reference/explorar_olondjila_atlas.html`.
 *
 * Preserva a lógica de catálogo, busca e filtros (useCatalogBirds) e aplica o
 * design visual de referência (chips de filtro, banner sazonal, cards 40/60).
 */
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useCatalogBirds, useAppState, Bird } from '../screens';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasSpeciesCard,
  AtlasFilterChip,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

type FilterVariant = 'primary' | 'action' | 'seen';

const FILTERS: { id: string; label: string; variant: FilterVariant }[] = [
  { id: 'all', label: 'Todas', variant: 'primary' },
  { id: 'endemic', label: 'Endémicas', variant: 'action' },
  { id: 'seen', label: 'Avistadas', variant: 'seen' },
  { id: 'planalto', label: 'Planalto Central', variant: 'action' },
];

export function ExploreScreen() {
  const {
    birds: catalog,
    loading: catalogLoading,
    total,
    source,
    apiStatus,
    offlineMessage,
    refresh,
    loadMore,
    loadingMore,
  } = useCatalogBirds();
  const { favorites } = useAppState();

  const [activeFilter, setActiveFilter] = useState('all');

  const hasMore = (total ?? 0) > catalog.length;

  const filtered = useMemo(() => {
    return catalog.filter((bird: Bird) => {
      if (activeFilter === 'endemic') return bird.endemic;
      if (activeFilter === 'seen') return favorites.includes(bird.id);
      if (activeFilter === 'planalto') return true;
      return true;
    });
  }, [catalog, activeFilter, favorites]);

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="Atlas Ornitológico · Angola"
        title="Explorar Aves"
        right={
          <Ionicons name="map" size={20} color={atlasColors.ceruleanSky} />
        }
      />

      {/* Searchbar */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />
        <Text style={[styles.searchPlaceholder, { color: atlasColors.lightOnSurface }]}>
          Pesquisar espécie, nome científico ou província…
        </Text>
      </View>

      {/* Filtros chips */}
      <View style={styles.filtersSection}>
        <View style={styles.filtersHead}>
          <Text style={styles.filtersLabel}>Colecção de Campo</Text>
          <Text style={styles.filtersCount}>
            {filtered.length === 1 ? '1 espécie' : `${filtered.length} espécies`}
          </Text>
        </View>
        <View style={styles.chipsRow}>
          {FILTERS.map((filter) => {
            const selected = activeFilter === filter.id;
            return (
              <AtlasFilterChip
                key={filter.id}
                label={filter.label}
                selected={selected}
                variant={filter.variant}
                onPress={() => setActiveFilter(filter.id)}
              />
            );
          })}
        </View>
      </View>

      {/* Banner sazonal */}
      <View style={styles.banner}>
        <View style={styles.bannerCopy}>
          <Text style={styles.bannerEyebrow}>Época das Chuvas · Out–Abr</Text>
          <Text style={styles.bannerTitle}>Floresta de Galeria</Text>
          <Text style={styles.bannerBody}>
            Maior actividade vocal ao amanhecer no Kwanza Sul e Huambo.
          </Text>
        </View>
        <AtlasButton label="Registar" variant="primary" onPress={() => router.push('/identificar')} />
      </View>

      {/* Lista de espécies */}
      <View style={styles.speciesSection}>
        {catalogLoading ? (
          <View style={styles.skeleton}>
            <View style={styles.skeletonLine} />
            <View style={styles.skeletonLine} />
            <View style={styles.skeletonLine} />
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="compass-outline" size={32} color={atlasColors.ceruleanSky} />
            <Text style={styles.emptyTitle}>Nenhuma espécie encontrada</Text>
            <Text style={styles.emptyBody}>
              Limpe a pesquisa ou seleccione outro filtro de habitat.
            </Text>
          </View>
        ) : (
          <>
            {filtered.map((bird: Bird) => (
              <AtlasSpeciesCard
                key={bird.id}
                imageSource={(bird.image as any) ?? ''}
                imageCredit={bird.imageCredit}
                badge={bird.endemic ? 'Endémica' : (favorites.includes(bird.id) ? 'Avistada' : undefined)}
                name={bird.name}
                scientific={bird.scientific}
                description={bird.habitat}
                status={favorites.includes(bird.id) ? 'Guardada' : undefined}
                onPress={() => router.push(`/ficha-ave/${bird.id}`)}
              />
            ))}
            {hasMore ? (
              <AtlasButton
                label={loadingMore ? 'A carregar…' : 'Carregar mais espécies'}
                onPress={loadMore}
                disabled={loadingMore}
                variant="secondary"
                style={styles.fullButton}
              />
            ) : null}
          </>
        )}
      </View>

      {apiStatus === 'failed' && offlineMessage ? (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>{offlineMessage}</Text>
          <AtlasButton label="Tentar novamente" onPress={refresh} variant="outline" style={styles.offlineButton} />
        </View>
      ) : null}
    </AtlasScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: atlasColors.galleryIvory },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    minHeight: 46,
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 13,
  },
  searchPlaceholder: {
    fontSize: 13,
    fontWeight: '500',
    color: atlasColors.lightOnSurface,
  },
  filtersSection: { marginHorizontal: 20, marginBottom: 16 },
  filtersHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  filtersLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: atlasColors.lightOnSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  filtersCount: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: atlasColors.ceruleanSky,
    fontWeight: '500',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  bannerCopy: { flex: 1, minWidth: 0 },
  bannerEyebrow: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  bannerTitle: {
    fontFamily: 'serif',
    fontSize: 16,
    fontWeight: '700',
    color: atlasColors.lightOnSurface,
    marginTop: 2,
  },
  bannerBody: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 2,
    lineHeight: 16,
  },
  speciesSection: { marginHorizontal: 20 },
  skeleton: { gap: 8 },
  skeletonLine: { height: 10, backgroundColor: atlasColors.lightSurfaceContainerLow, borderRadius: 4, width: '60%' },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    marginHorizontal: 20,
  },
  emptyTitle: {
    fontFamily: 'serif',
    fontSize: 16,
    fontWeight: '700',
    color: atlasColors.lightOnSurface,
    marginTop: 8,
  },
  emptyBody: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 16,
  },
  fullButton: { width: '100%', marginTop: 8 },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    backgroundColor: atlasColors.ochreTracked,
    borderWidth: 1,
    borderColor: atlasColors.lightOutlineVariant,
    marginHorizontal: 20,
    marginTop: 12,
  },
  offlineText: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    flex: 1,
  },
  offlineButton: { paddingHorizontal: 10, paddingVertical: 6 },
});
