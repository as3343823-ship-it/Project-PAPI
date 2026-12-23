/**
 * Ecrã Início — ponto de entrada do caderno de campo.
 *
 * Preserva a lógica de catálogo (useCatalogBirds) e favoritos, e usa os tokens
 * semânticos do tema activo. Não apresenta dados inventados: a ave em destaque
 * é escolhida de forma determinística a partir do catálogo e a data é a do dia.
 */
import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { useCatalogBirds } from '../hooks/useCatalogBirds';
import { useAppState } from '../state/AppContext';
import { useTextScale } from '../hooks/useTextScale';
import type { Bird } from '../services/birdCatalog';
import { dimensions, radii, spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasSpeciesCard,
  AtlasFilterChip,
  AtlasSearchbar,
  AtlasIconButton,
  AtlasInfoBanner,
} from '../components/atlas';

const BIOMES: { id: string; label: string; terms: RegExp }[] = [
  { id: 'escarpa', label: 'Escarpa', terms: /escarpa|montanh|rochos|penhasco/i },
  { id: 'planalto', label: 'Planalto', terms: /planalto|planalto\s+central/i },
  { id: 'miombo', label: 'Miombo', terms: /miombo|matagal|floresta\s+aberta|bosque/i },
  { id: 'litoral', label: 'Litoral', terms: /litoral|costa|costeir|marinh|praia|estuário|estuario|mangal/i },
];

function birdHabitatText(bird: Bird): string {
  return [bird.habitat, bird.habitatNotes, bird.distribution].filter(Boolean).join(' ');
}

function matchesBiome(bird: Bird, terms: RegExp): boolean {
  return terms.test(birdHabitatText(bird));
}

const MONTHS_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function todayLabel(date = new Date()): string {
  return `${date.getDate()} ${MONTHS_PT[date.getMonth()]}`;
}

function dayOfYear(date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

export function HomeScreen() {
  const {
    birds: catalog,
    loading: catalogLoading,
    source,
    apiStatus,
    offlineMessage,
    refresh,
  } = useCatalogBirds();
  const { favorites } = useAppState();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  const [activeBiome, setActiveBiome] = useState('escarpa');
  const [query, setQuery] = useState('');

  const featured = useMemo(() => {
    if (catalog.length === 0) return null;
    const endemic = catalog.filter((bird) => bird.endemic);
    const pool = endemic.length > 0 ? endemic : catalog;
    return pool[dayOfYear() % pool.length] ?? null;
  }, [catalog]);

  const activeBiomeDef = BIOMES.find((biome) => biome.id === activeBiome) ?? BIOMES[0];

  const visibleBirds = useMemo(() => {
    return catalog.filter((bird) => matchesBiome(bird, activeBiomeDef.terms));
  }, [catalog, activeBiomeDef]);

  const endemicCount = catalog.filter((bird) => bird.endemic).length;
  const habitatCount = new Set(
    catalog.map((bird) => bird.habitat?.trim().toLowerCase()).filter(Boolean),
  ).size;

  const submitSearch = () => {
    const term = query.trim();
    if (!term) {
      router.push('/explorar');
      return;
    }
    router.push({ pathname: '/explorar', params: { q: term } });
  };

  return (
    <AtlasScreen>
      <AtlasHeader
        overline="Atlas Ornitológico · Angola"
        title="Olondjila"
        right={
          <AtlasIconButton
            icon="map-outline"
            accessibilityLabel="Abrir mapa de exploração"
            onPress={() => router.push('/explorar')}
            tone="accent"
          />
        }
      />

      <View style={styles.content}>
        <AtlasSearchbar
          value={query}
          onChangeText={setQuery}
          onSubmit={submitSearch}
          placeholder="Pesquisar espécie, nome científico ou habitat…"
          accessibilityLabel="Pesquisar espécie, nome científico ou habitat"
        />

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, scaled(20, 26)]}>Ave do Dia</Text>
            <Text style={[styles.sectionDate, scaled(12, 16)]}>{todayLabel()}</Text>
          </View>
          {featured ? (
            featured.image ? (
              <Pressable
                onPress={() => router.push(`/ficha-ave/${featured.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Abrir ficha de ${featured.name}`}
                style={({ pressed }) => [styles.hero, pressed && styles.pressed]}
              >
                <Image source={featured.image} style={styles.heroImage} resizeMode="cover" />
                <View style={[styles.heroScrim, { backgroundColor: c.scrim }]} />
                <View style={styles.heroCopy}>
                  <Text style={[styles.heroBadge, { color: c.onImage }, scaled(11, 15)]}>
                    {featured.endemic ? 'Destaque · Endémica' : 'Destaque'}
                  </Text>
                  <Text style={[styles.heroName, { color: c.onImage }, scaled(30, 35)]} numberOfLines={2}>
                    {featured.name}
                  </Text>
                  <Text
                    style={[styles.heroScientific, { color: c.onImage }, scaled(13, 18)]}
                    numberOfLines={1}
                  >
                    {featured.scientific}
                  </Text>
                  {featured.habitat ? (
                    <Text
                      style={[styles.heroHabitat, { color: c.onImage }, scaled(13, 18)]}
                      numberOfLines={2}
                    >
                      {featured.habitat}
                    </Text>
                  ) : null}
                </View>
                {featured.imageCredit ? (
                  <View style={[styles.heroCredit, { backgroundColor: c.overlayStrong }]}>
                    <Text style={[styles.heroCreditText, { color: c.onImage }]} numberOfLines={2}>
                      {featured.imageCredit}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            ) : (
              <AtlasSpeciesCard
                imageSource={featured.image}
                imageCredit={featured.imageCredit}
                badge="Destaque"
                name={featured.name}
                scientific={featured.scientific}
                description={featured.habitatNotes ?? featured.habitat}
                status={featured.endemic ? 'Endémica' : undefined}
                onPress={() => router.push(`/ficha-ave/${featured.id}`)}
              />
            )
          ) : (
            <Text style={[styles.muted, scaled(14, 20)]}>Sem espécies disponíveis no catálogo.</Text>
          )}
        </View>

        <View style={styles.statsRow}>
          <StatBox value={catalog.length} label="No catálogo" />
          <StatBox value={endemicCount} label="Endémicas" />
          <StatBox value={habitatCount} label="Habitats" />
          <StatBox value={favorites.length} label="Guardadas" />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, scaled(20, 26)]}>Biomas de Angola</Text>
            <Pressable
              onPress={() => router.push('/explorar')}
              accessibilityRole="button"
              accessibilityLabel="Explorar catálogo completo"
              style={styles.linkTarget}
            >
              <Text style={[styles.sectionLink, scaled(14, 20)]}>Explorar</Text>
            </Pressable>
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
          <Text style={[styles.biomeHint, scaled(13, 19)]}>
            Filtro por palavras registadas no habitat, notas e distribuição de cada espécie.
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, scaled(20, 26)]}>Observações Recentes</Text>
            <Pressable
              onPress={() => router.push('/explorar')}
              accessibilityRole="button"
              accessibilityLabel="Ver catálogo completo"
              style={styles.linkTarget}
            >
              <Text style={[styles.sectionLink, scaled(14, 20)]}>Ver catálogo</Text>
            </Pressable>
          </View>
          {catalogLoading ? (
            <View style={styles.skeleton}>
              <View style={[styles.skeletonLine, { backgroundColor: c.surfaceSubtle }]} />
              <View style={[styles.skeletonLine, { backgroundColor: c.surfaceSubtle }]} />
            </View>
          ) : visibleBirds.length === 0 ? (
            <Text style={[styles.muted, scaled(14, 20)]}>
              Nenhuma espécie do catálogo actual tem registo de habitat compatível com{' '}
              {activeBiomeDef.label.toLowerCase()}.
            </Text>
          ) : (
            <>
              {visibleBirds.slice(0, 2).map((bird) => (
                <AtlasSpeciesCard
                  key={bird.id}
                  imageSource={bird.image}
                  imageCredit={bird.imageCredit}
                  badge={bird.endemic ? 'Endémica' : bird.conservationStatus ?? undefined}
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

        {source === 'local' && apiStatus === 'ok' ? (
          <Text style={[styles.sourceNote, scaled(12, 17)]}>
            Catálogo local de demonstração · dados de fallback de desenvolvimento.
          </Text>
        ) : null}

        {apiStatus === 'failed' && offlineMessage ? (
          <AtlasInfoBanner tone="warm" style={styles.offlineBanner}>
            <Text style={[styles.offlineText, scaled(13, 19)]}>{offlineMessage}</Text>
            <AtlasButton
              label="Tentar novamente"
              onPress={refresh}
              variant="secondary"
              style={styles.offlineButton}
            />
          </AtlasInfoBanner>
        ) : null}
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
    pressed: { opacity: 0.9 },
    section: { marginBottom: spacing.base },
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
      color: c.ink,
      flexShrink: 1,
    },
    sectionDate: {
      fontFamily: typography.family.ui,
      color: c.accentText,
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
      color: c.accentText,
      textDecorationLine: 'underline',
    },
    statsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      marginBottom: spacing.base,
    },
    statBox: {
      flexGrow: 1,
      flexBasis: '22%',
      minWidth: 72,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xs,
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
    chipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    biomeHint: {
      marginTop: spacing.sm,
      color: c.textSecondary,
      fontFamily: typography.family.ui,
    },
    muted: {
      color: c.textSecondary,
      fontFamily: typography.family.ui,
    },
    fullButton: { width: '100%', marginTop: spacing.sm },
    hero: {
      height: 300,
      borderRadius: radii.lg,
      overflow: 'hidden',
      backgroundColor: c.surfaceSubtle,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
    },
    heroImage: { width: '100%', height: '100%' },
    heroScrim: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
    heroCopy: {
      position: 'absolute',
      left: spacing.base,
      right: spacing.base,
      bottom: spacing.base,
    },
    heroBadge: {
      alignSelf: 'flex-start',
      fontWeight: typography.weight.bold,
      letterSpacing: 1,
      textTransform: 'uppercase',
      marginBottom: spacing.xs,
      textShadowColor: 'rgba(0,0,0,0.55)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
    },
    heroName: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.snug,
      textShadowColor: 'rgba(0,0,0,0.55)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 4,
    },
    heroScientific: {
      marginTop: spacing.xs,
      fontFamily: typography.family.display,
      fontStyle: 'italic',
      textShadowColor: 'rgba(0,0,0,0.55)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
    },
    heroHabitat: {
      marginTop: spacing.xs,
      fontFamily: typography.family.ui,
      textShadowColor: 'rgba(0,0,0,0.55)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
    },
    heroCredit: {
      position: 'absolute',
      top: spacing.sm,
      left: spacing.sm,
      right: spacing.sm,
      alignSelf: 'flex-start',
      maxWidth: '80%',
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.xs,
    },
    heroCreditText: {
      fontSize: 11,
      lineHeight: 14,
      fontFamily: typography.family.ui,
    },
    skeleton: { gap: spacing.sm },
    skeletonLine: {
      height: 10,
      borderRadius: 4,
      width: '60%',
    },
    sourceNote: {
      color: c.textSecondary,
      fontFamily: typography.family.ui,
      textAlign: 'center',
      marginBottom: spacing.md,
    },
    offlineBanner: {
      marginHorizontal: 0,
      marginBottom: spacing.base,
      gap: spacing.sm,
    },
    offlineText: {
      color: c.ink,
      fontFamily: typography.family.ui,
    },
    offlineButton: { alignSelf: 'flex-start' },
  });
