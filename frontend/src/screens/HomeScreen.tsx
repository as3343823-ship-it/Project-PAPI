/**
 * Tela Início — reconstruída com base em `page-reference/in_cio_olondjila_atlas.html`.
 *
 * Preserva a lógica de catálogo de aves (useCatalogBirds, favoritos) e aplica o
 * design visual de referência (paleta cerulean-sky / vermilion-action, cards
 * 40% imagem / 60% metadados, estatísticas, chips de bioma).
 */
import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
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

      {/* Ave do Dia — herói full-bleed: a fotografia é o cenário */}
      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Ave do Dia</Text>
          <Text style={styles.sectionDate}>14 Dez · Huambo</Text>
        </View>
        {featured ? (
          featured.image ? (
            <Pressable
              onPress={() => router.push(`/ficha-ave/${featured.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Abrir ficha de ${featured.name}`}
              style={styles.hero}
            >
              <Image source={featured.image as any} style={styles.heroImage} resizeMode="cover" />
              <View style={styles.heroScrim} />
              <View style={styles.heroSunHalo} />
              <View style={styles.heroSun} />
              <View style={styles.heroCopy}>
                <Text style={styles.heroBadge}>{featured.endemic ? 'Destaque · Endémica' : 'Destaque'}</Text>
                <Text style={styles.heroName} numberOfLines={2}>{featured.name}</Text>
                <Text style={styles.heroScientific} numberOfLines={1}>{featured.scientific}</Text>
                {featured.habitat ? (
                  <Text style={styles.heroHabitat} numberOfLines={2}>{featured.habitat}</Text>
                ) : null}
              </View>
              {featured.imageCredit ? (
                <Text style={styles.heroCredit} numberOfLines={1}>{featured.imageCredit}</Text>
              ) : null}
            </Pressable>
          ) : (
            <AtlasSpeciesCard
              imageSource={'' as any}
              imageCredit={featured.imageCredit}
              badge="Destaque"
              name={featured.name}
              scientific={featured.scientific}
              description={featured.habitatNotes ?? ''}
              status={featured.endemic ? 'Endémica' : undefined}
              onPress={() => router.push(`/ficha-ave/${featured.id}`)}
            />
          )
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
  skeleton: { gap: 8 },
  skeletonLine: { height: 10, backgroundColor: atlasColors.lightSurfaceContainerLow, borderRadius: 4, width: '60%' },
  hero: {
    height: 300,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
  },
  heroImage: { width: '100%', height: '100%' },
  heroScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(11,22,16,0.46)',
  },
  heroSunHalo: {
    position: 'absolute',
    top: 22,
    right: 24,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(240,206,142,0.16)',
  },
  heroSun: {
    position: 'absolute',
    top: 31,
    right: 33,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#f3dfae',
  },
  heroCopy: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 18,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#f0ce8e',
    marginBottom: 6,
  },
  heroName: {
    fontFamily: 'serif',
    fontSize: 32,
    lineHeight: 35,
    fontWeight: '700',
    color: '#fbf6ec',
  },
  heroScientific: {
    marginTop: 4,
    fontFamily: 'monospace',
    fontSize: 12,
    fontStyle: 'italic',
    color: 'rgba(251,246,236,0.82)',
  },
  heroHabitat: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 16,
    color: 'rgba(251,246,236,0.74)',
  },
  heroCredit: {
    position: 'absolute',
    top: 10,
    left: 12,
    maxWidth: '65%',
    fontSize: 8,
    color: 'rgba(251,246,236,0.72)',
  },
});
