/**
 * Ecrã Explorar — pesquisa e filtros do catálogo de aves.
 *
 * Preserva a lógica de catálogo, pesquisa e filtros (useCatalogBirds) e usa os
 * tokens semânticos do tema activo. Sem dados inventados: o cartão de contexto
 * indica apenas a origem real do catálogo.
 */
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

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
  AtlasEmptyState,
  AtlasInfoBanner,
} from '../components/atlas';

type FilterVariant = 'primary' | 'action' | 'seen';

const FILTERS: { id: string; label: string; variant: FilterVariant }[] = [
  { id: 'all', label: 'Todas', variant: 'primary' },
  { id: 'endemic', label: 'Endémicas', variant: 'action' },
  { id: 'seen', label: 'Guardadas', variant: 'seen' },
  { id: 'planalto', label: 'Planalto', variant: 'action' },
];

function normalize(value: string | undefined | null): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function matchesQuery(bird: Bird, query: string): boolean {
  const needle = normalize(query);
  if (!needle) return true;
  const haystack = [
    bird.name,
    bird.scientific,
    bird.habitat,
    bird.habitatNotes,
    bird.distribution,
    bird.orderName,
    bird.familyName,
    bird.rarity,
    bird.conservationStatus,
  ]
    .filter(Boolean)
    .map((value) => normalize(String(value)))
    .join(' ');
  return haystack.includes(needle);
}

const PLANALTO = /planalto/i;

function matchesHabitatFilter(bird: Bird, pattern: RegExp): boolean {
  const text = [bird.habitat, bird.habitatNotes, bird.distribution].filter(Boolean).join(' ');
  return pattern.test(text);
}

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
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  const params = useLocalSearchParams<{ q?: string }>();
  const initialQuery = typeof params.q === 'string' ? params.q : '';
  const [query, setQuery] = useState(initialQuery);
  const [activeFilter, setActiveFilter] = useState('all');

  const hasMore = (total ?? 0) > catalog.length;

  const filtered = useMemo(() => {
    return catalog.filter((bird) => {
      if (!matchesQuery(bird, query)) return false;
      if (activeFilter === 'endemic') return Boolean(bird.endemic);
      if (activeFilter === 'seen') return favorites.includes(bird.id);
      if (activeFilter === 'planalto') return matchesHabitatFilter(bird, PLANALTO);
      return true;
    });
  }, [catalog, activeFilter, favorites, query]);

  return (
    <AtlasScreen>
      <AtlasHeader
        overline="Atlas Ornitológico · Angola"
        title="Explorar Aves"
        right={
          <AtlasIconButton
            icon="camera-outline"
            accessibilityLabel="Identificar ave por fotografia"
            onPress={() => router.push('/identificar')}
            tone="accent"
          />
        }
      />

      <View style={styles.content}>
        <AtlasSearchbar
          value={query}
          onChangeText={setQuery}
          placeholder="Pesquisar espécie, nome científico ou habitat…"
          accessibilityLabel="Pesquisar no catálogo de aves"
        />

        <View style={styles.filtersSection}>
          <View style={styles.filtersHead}>
            <Text style={[styles.filtersLabel, scaled(12, 16)]}>Colecção de Campo</Text>
            <Text style={[styles.filtersCount, scaled(13, 18)]}>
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

        <View style={[styles.sourceCard, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Text style={[styles.sourceTitle, scaled(14, 20)]}>
            {source === 'api' ? 'Catálogo online activo' : 'Catálogo local de demonstração'}
          </Text>
          <Text style={[styles.sourceBody, scaled(13, 19)]}>
            {source === 'api'
              ? `A mostrar registos da API pública${total ? ` (${total} no total)` : ''}.`
              : 'A API pública não respondeu; estão visíveis os registos de fallback de desenvolvimento.'}
          </Text>
        </View>

        <View style={styles.speciesSection}>
          {catalogLoading ? (
            <View style={styles.skeleton}>
              <View style={[styles.skeletonLine, { backgroundColor: c.surfaceSubtle }]} />
              <View style={[styles.skeletonLine, { backgroundColor: c.surfaceSubtle }]} />
              <View style={[styles.skeletonLine, { backgroundColor: c.surfaceSubtle }]} />
            </View>
          ) : filtered.length === 0 ? (
            <AtlasEmptyState
              icon="compass-outline"
              title="Nenhuma espécie encontrada"
              body="Limpa a pesquisa ou selecciona outro filtro de habitat."
              action={
                query || activeFilter !== 'all' ? (
                  <AtlasButton
                    label="Limpar filtros"
                    variant="secondary"
                    onPress={() => {
                      setQuery('');
                      setActiveFilter('all');
                    }}
                    style={styles.fullButton}
                  />
                ) : undefined
              }
            />
          ) : (
            <>
              {filtered.map((bird) => (
                <AtlasSpeciesCard
                  key={bird.id}
                  imageSource={bird.image}
                  imageCredit={bird.imageCredit}
                  badge={bird.endemic ? 'Endémica' : favorites.includes(bird.id) ? 'Guardada' : undefined}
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

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    content: {
      paddingHorizontal: dimensions.screenGutter,
      paddingTop: spacing.md,
    },
    filtersSection: { marginBottom: spacing.md },
    filtersHead: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
      gap: spacing.sm,
    },
    filtersLabel: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      color: c.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    filtersCount: {
      fontFamily: typography.family.ui,
      color: c.accentText,
      fontWeight: typography.weight.semibold,
    },
    chipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    sourceCard: {
      padding: spacing.md,
      borderRadius: radii.md,
      borderWidth: StyleSheet.hairlineWidth,
      marginBottom: spacing.base,
      gap: 2,
    },
    sourceTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      color: c.ink,
    },
    sourceBody: {
      fontFamily: typography.family.ui,
      color: c.textSecondary,
    },
    speciesSection: {},
    skeleton: { gap: spacing.sm },
    skeletonLine: {
      height: 10,
      borderRadius: 4,
      width: '60%',
    },
    fullButton: { width: '100%', marginTop: spacing.sm },
    offlineBanner: {
      marginHorizontal: 0,
      marginTop: spacing.base,
      marginBottom: spacing.base,
      gap: spacing.sm,
    },
    offlineText: {
      color: c.ink,
      fontFamily: typography.family.ui,
    },
    offlineButton: { alignSelf: 'flex-start' },
  });
