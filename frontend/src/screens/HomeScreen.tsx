/**
 * Tela Início — reconstruída com base em `page-reference/in_cio_olondjila_atlas.html`.
 *
 * Preserva a lógica de catálogo de aves (useCatalogBirds, favoritos) e aplica o
 * design visual de referência (paleta cerulean-sky / vermilion-action, cards
 * 40% imagem / 60% metadados, estatísticas, chips de bioma).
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

const BIOMES = [
  { id: 'escarpa', label: 'Escarpa' },
  { id: 'planalto', label: 'Planalto' },
  { id: 'miombo', label: 'Miombo' },
  { id: 'litoral', label: 'Litoral' },
];

export function HomeScreen() {
  const {
    birds: catalog,
    loading: catalogLoading,
    apiStatus,
    offlineMessage,
    refresh,
  } = useCatalogBirds();
  const { favorites } = useAppState();

  const [activeBiome, setActiveBiome] = useState('escarpa');

  const featured = useMemo(
    () =>
      catalog.find((bird: Bird) => bird.endemic) ?? catalog[0] ?? null,
    [catalog],
  );

  const visibleBirds = useMemo(() => {
    if (activeBiome === 'escarpa') {
      return catalog.filter((bird: Bird) => bird.endemic);
    }
    return catalog;
  }, [catalog, activeBiome]);

  const endemicCount = catalog.filter((bird: Bird) => bird.endemic).length;
  const habitatCount = new Set(catalog.map((bird: Bird) => bird.habitat)).size;

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="Atlas Ornitológico · Angola"
        title="Olondjila"
        right={
          <Ionicons name="map" size={20} color={atlasColors.ceruleanSky} />
        }
      />

      {/* Searchbar */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />
        <Text style={[styles.searchPlaceholder, { color: atlasColors.lightOnSurface }]}>
          Pesquisar espécie, canto ou província…
        </Text>
      </View>

      {/* Ave do Dia */}
      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Ave do Dia</Text>
          <Text style={styles.sectionDate}>14 Dez · Huambo</Text>
        </View>
        {featured ? (
          <AtlasSpeciesCard
            imageSource={featured.image as any}
            imageCredit={featured.imageCredit}
            badge="Destaque"
            name={featured.name}
            scientific={featured.scientific}
            description={featured.habitatNotes ?? ''}
            status={featured.endemic ? 'Endémica' : undefined}
            onPress={() => router.push(`/ficha-ave/${featured.id}`)}
          />
        ) : null}
      </View>

      {/* Estatísticas do caderno */}
      <View style={styles.statsRow}>
        <StatBox value={catalog.length.toString()} label="Avistadas" color={atlasColors.ceruleanSky} />
        <StatBox value={endemicCount.toString()} label="Endémicas" color={atlasColors.vermilionAction} bg={atlasColors.ochreTracked} />
        <StatBox value={habitatCount.toString()} label="Províncias" color={atlasColors.lightOnSurface} />
      </View>

      {/* Biomas */}
      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Biomas de Angola</Text>
          <Text style={styles.sectionLink}>Explorar</Text>
        </View>
        <View style={styles.chipsRow}>
          {BIOMES.map((biome) => {
            const selected = activeBiome === biome.id;
            return (
              <AtlasFilterChip
                key={biome.id}
                label={biome.label}
                selected={selected}
                variant={selected ? 'primary' : 'action'}
                onPress={() => setActiveBiome(biome.id)}
              />
            );
          })}
        </View>
      </View>

      {/* Observações recentes */}
      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Observações Recentes</Text>
          <Text style={styles.sectionLink}>Ver catálogo</Text>
        </View>
        {catalogLoading ? (
          <View style={styles.skeleton}>
            <View style={styles.skeletonLine} />
            <View style={styles.skeletonLine} />
            <View style={styles.skeletonLine} />
          </View>
        ) : (
          <>
            {visibleBirds.slice(0, 2).map((bird: Bird) => (
              <AtlasSpeciesCard
                key={bird.id}
                imageSource={bird.image as any}
                imageCredit={bird.imageCredit}
                badge={bird.endemic ? 'Endémica' : (bird.conservationStatus ?? undefined)}
                name={bird.name}
                scientific={bird.scientific}
                description={bird.habitat}
                status={favorites.includes(bird.id) ? 'Guardada' : undefined}
                onPress={() => router.push(`/ficha-ave/${bird.id}`)}
              />
            ))}
            <AtlasButton
              label={`Ver as ${catalog.length} espécies`}
              onPress={() => router.push('/explorar')}
              variant="secondary"
              style={styles.fullButton}
            />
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
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(27,108,168,0.14)',
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    minHeight: 46,
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 13,
  },
  searchPlaceholder: {
    fontSize: 13,
    fontWeight: '500',
  },
  section: { marginHorizontal: 20, marginBottom: 16 },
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
  sectionDate: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
  },
  sectionLink: {
    fontSize: 12,
    fontWeight: '700',
    color: atlasColors.ceruleanSky,
    textDecorationLine: 'underline',
  },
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
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  fullButton: { width: '100%', marginTop: 8 },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#F7E9D2',
    borderWidth: 1,
    borderColor: 'rgba(143,47,35,0.1)',
    marginHorizontal: 20,
    marginTop: 12,
  },
  offlineText: {
    fontSize: 12,
    color: '#414750',
    flex: 1,
  },
  offlineButton: { paddingHorizontal: 10, paddingVertical: 6 },
  skeleton: { gap: 8 },
  skeletonLine: { height: 10, backgroundColor: '#EDECE9', borderRadius: 4, width: '60%' },
});
